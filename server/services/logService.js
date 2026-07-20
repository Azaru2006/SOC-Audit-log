const Log = require('../models/Log');
const ApiError = require('../utils/ApiError');
const { REQUIRED_FIELDS } = require('../utils/parseUpload');

const ALLOWED_SORT_FIELDS = new Set([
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
  'createdAt',
]);

/**
 * Builds a MongoDB filter object from validated/sanitized query params.
 * Every filter is applied at the database level — no in-memory filtering.
 */
const buildFilter = (query) => {
  const filter = {};

  if (query.severity) filter.severity = query.severity;
  if (query.status) filter.status = query.status;
  if (query.role) filter.role = query.role;
  if (query.action) filter.action = query.action;
  if (query.resourceType) filter.resourceType = query.resourceType;
  if (query.region) filter.region = query.region;

  if (query.startDate || query.endDate) {
    filter.timestamp = {};
    if (query.startDate) filter.timestamp.$gte = new Date(query.startDate);
    if (query.endDate) filter.timestamp.$lte = new Date(query.endDate);
  }

  if (query.search) {
    const escaped = query.search.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp(escaped, 'i');
    filter.$or = [
      { actor: regex },
      { resource: regex },
      { ipAddress: regex },
      { action: regex },
    ];
  }

  return filter;
};

/**
 * Fetches a paginated, filtered, sorted list of logs.
 * Runs the find + count in parallel for lower latency.
 */
const getLogs = async (query) => {
  const page = Math.max(parseInt(query.page, 10) || 1, 1);
  const limit = Math.min(Math.max(parseInt(query.limit, 10) || 20, 1), 200);
  const skip = (page - 1) * limit;

  const sortField = ALLOWED_SORT_FIELDS.has(query.sort) ? query.sort : 'timestamp';
  const sortOrder = query.order === 'asc' ? 1 : -1;

  const filter = buildFilter(query);

  const [data, total] = await Promise.all([
    Log.find(filter)
      .sort({ [sortField]: sortOrder })
      .skip(skip)
      .limit(limit)
      .lean(),
    Log.countDocuments(filter),
  ]);

  return {
    data,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.max(Math.ceil(total / limit), 1),
      hasNextPage: page * limit < total,
      hasPrevPage: page > 1,
    },
  };
};

const getLogById = async (id) => {
  const log = await Log.findById(id).lean();
  if (!log) throw new ApiError(404, 'Log not found');
  return log;
};

const deleteLogById = async (id) => {
  const log = await Log.findByIdAndDelete(id);
  if (!log) throw new ApiError(404, 'Log not found');
  return log;
};

const deleteAllLogs = async () => {
  const result = await Log.deleteMany({});
  return result.deletedCount;
};

/**
 * Validates and inserts records in bulk using insertMany with ordered:false,
 * so a handful of bad rows don't abort the whole batch. Returns a summary
 * of inserted vs rejected counts plus reasons for the first N rejections.
 */
const bulkInsertLogs = async (records) => {
  if (!Array.isArray(records) || records.length === 0) {
    throw new ApiError(400, 'No records provided for upload');
  }

  const MAX_BATCH = 20000;
  if (records.length > MAX_BATCH) {
    throw new ApiError(400, `Cannot upload more than ${MAX_BATCH} records in a single request`);
  }

  const valid = [];
  const rejected = [];

  records.forEach((raw, index) => {
    const missing = REQUIRED_FIELDS.filter((f) => raw[f] === undefined || raw[f] === '' || raw[f] === null);
    if (missing.length > 0) {
      rejected.push({ index, reason: `Missing fields: ${missing.join(', ')}` });
      return;
    }

    const doc = new Log(raw);
    const validationError = doc.validateSync();
    if (validationError) {
      rejected.push({
        index,
        reason: Object.values(validationError.errors)
          .map((e) => e.message)
          .join('; '),
      });
      return;
    }

    valid.push(doc.toObject());
  });

  let inserted = 0;
  if (valid.length > 0) {
    const result = await Log.insertMany(valid, { ordered: false, lean: true });
    inserted = result.length;
  }

  return {
    inserted,
    rejectedCount: rejected.length,
    rejected: rejected.slice(0, 50), // cap payload size for very large batches
    total: records.length,
  };
};

/**
 * Aggregation pipeline for dashboard stats. A single pass over the
 * collection using $facet keeps this efficient even at large scale.
 */
const getStats = async () => {
  const [result] = await Log.aggregate([
    {
      $facet: {
        totals: [{ $count: 'count' }],
        bySeverity: [{ $group: { _id: '$severity', count: { $sum: 1 } } }],
        byStatus: [{ $group: { _id: '$status', count: { $sum: 1 } } }],
        recentActivity: [
          { $sort: { timestamp: -1 } },
          { $limit: 10 },
          {
            $project: {
              actor: 1,
              action: 1,
              resource: 1,
              severity: 1,
              status: 1,
              timestamp: 1,
            },
          },
        ],
      },
    },
  ]);

  const severityMap = { LOW: 0, MEDIUM: 0, HIGH: 0, CRITICAL: 0 };
  result.bySeverity.forEach((s) => {
    if (s._id in severityMap) severityMap[s._id] = s.count;
  });

  const statusMap = { Resolved: 0, Unresolved: 0 };
  result.byStatus.forEach((s) => {
    if (s._id in statusMap) statusMap[s._id] = s.count;
  });

  return {
    totalLogs: result.totals[0]?.count || 0,
    critical: severityMap.CRITICAL,
    high: severityMap.HIGH,
    medium: severityMap.MEDIUM,
    low: severityMap.LOW,
    resolved: statusMap.Resolved,
    unresolved: statusMap.Unresolved,
    recentActivity: result.recentActivity,
  };
};

module.exports = {
  getLogs,
  getLogById,
  deleteLogById,
  deleteAllLogs,
  bulkInsertLogs,
  getStats,
};
