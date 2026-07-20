const asyncHandler = require('../utils/asyncHandler');
const ApiError = require('../utils/ApiError');
const logService = require('../services/logService');
const { parseCsvBuffer, parseJsonBuffer, parseJsonArray } = require('../utils/parseUpload');

/**
 * POST /api/logs/upload
 * Accepts either:
 *  - multipart/form-data with a "file" field (.csv or .json)
 *  - application/json body with { records: [...] } (paste JSON flow)
 */
const uploadLogs = asyncHandler(async (req, res) => {
  let records;

  if (req.file) {
    const ext = req.file.originalname.split('.').pop().toLowerCase();
    if (ext === 'csv') {
      records = parseCsvBuffer(req.file.buffer);
    } else if (ext === 'json') {
      records = parseJsonBuffer(req.file.buffer);
    } else {
      throw new ApiError(400, 'Unsupported file type. Use .csv or .json');
    }
  } else if (req.body && Array.isArray(req.body.records)) {
    records = parseJsonArray(req.body.records);
  } else {
    throw new ApiError(400, 'No file or JSON records provided');
  }

  const result = await logService.bulkInsertLogs(records);

  res.status(201).json({
    success: true,
    inserted: result.inserted,
    rejected: result.rejectedCount,
    total: result.total,
    rejectedDetails: result.rejected,
  });
});

// GET /api/logs
const getLogs = asyncHandler(async (req, res) => {
  const result = await logService.getLogs(req.query);
  res.status(200).json({ success: true, ...result });
});

// GET /api/logs/stats
const getStats = asyncHandler(async (req, res) => {
  const stats = await logService.getStats();
  res.status(200).json({ success: true, stats });
});

// GET /api/logs/:id
const getLogById = asyncHandler(async (req, res) => {
  const log = await logService.getLogById(req.params.id);
  res.status(200).json({ success: true, log });
});

// DELETE /api/logs/:id
const deleteLog = asyncHandler(async (req, res) => {
  await logService.deleteLogById(req.params.id);
  res.status(200).json({ success: true, message: 'Log deleted successfully' });
});

// DELETE /api/logs
const deleteAllLogs = asyncHandler(async (req, res) => {
  const deletedCount = await logService.deleteAllLogs();
  res.status(200).json({ success: true, deletedCount });
});

module.exports = {
  uploadLogs,
  getLogs,
  getStats,
  getLogById,
  deleteLog,
  deleteAllLogs,
};
