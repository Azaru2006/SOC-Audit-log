const { parse } = require('csv-parse/sync');

const REQUIRED_FIELDS = [
  'actor',
  'role',
  'action',
  'resource',
  'resourceType',
  'ipAddress',
  'region',
  'severity',
  'status',
  'timestamp',
];

/**
 * Normalizes a raw record's keys/values (trims strings, uppercases severity)
 * before it hits Mongoose validation.
 */
const normalizeRecord = (raw) => {
  const record = {};
  REQUIRED_FIELDS.forEach((field) => {
    let value = raw[field];
    if (typeof value === 'string') value = value.trim();
    record[field] = value;
  });
  if (record.severity) record.severity = String(record.severity).toUpperCase();
  if (record.timestamp) {
    const d = new Date(record.timestamp);
    record.timestamp = Number.isNaN(d.getTime()) ? record.timestamp : d;
  }
  return record;
};

/**
 * Parses a CSV buffer into an array of plain record objects.
 */
const parseCsvBuffer = (buffer) => {
  const rows = parse(buffer, {
    columns: true,
    skip_empty_lines: true,
    trim: true,
  });
  return rows.map(normalizeRecord);
};

/**
 * Parses a JSON buffer (array of records) into normalized objects.
 */
const parseJsonBuffer = (buffer) => {
  const text = buffer.toString('utf-8');
  const data = JSON.parse(text);
  if (!Array.isArray(data)) {
    throw new Error('JSON payload must be an array of log records');
  }
  return data.map(normalizeRecord);
};

/**
 * Parses an already-in-memory array (e.g. from a JSON request body / "paste JSON").
 */
const parseJsonArray = (arr) => {
  if (!Array.isArray(arr)) {
    throw new Error('Payload must be an array of log records');
  }
  return arr.map(normalizeRecord);
};

module.exports = {
  REQUIRED_FIELDS,
  normalizeRecord,
  parseCsvBuffer,
  parseJsonBuffer,
  parseJsonArray,
};
