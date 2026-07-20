const express = require('express');
const { query, param } = require('express-validator');
const router = express.Router();

const logController = require('../controllers/logController');
const upload = require('../middleware/upload');
const validate = require('../middleware/validate');
const Log = require('../models/Log');

const getLogsValidation = [
  query('page').optional().isInt({ min: 1 }).toInt(),
  query('limit').optional().isInt({ min: 1, max: 200 }).toInt(),
  query('severity').optional().isIn(Log.SEVERITY_VALUES),
  query('status').optional().isIn(Log.STATUS_VALUES),
  query('sort').optional().isString().trim(),
  query('order').optional().isIn(['asc', 'desc']),
  query('startDate').optional().isISO8601(),
  query('endDate').optional().isISO8601(),
  query('search').optional().isString().trim().isLength({ max: 200 }),
];

const idValidation = [param('id').isMongoId().withMessage('Invalid log id')];

// IMPORTANT: /stats must be registered before /:id to avoid route collision
router.get('/stats', logController.getStats);

router.get('/', getLogsValidation, validate, logController.getLogs);

router.post('/upload', upload.single('file'), logController.uploadLogs);

router.get('/:id', idValidation, validate, logController.getLogById);

router.delete('/:id', idValidation, validate, logController.deleteLog);

router.delete('/', logController.deleteAllLogs);

module.exports = router;
