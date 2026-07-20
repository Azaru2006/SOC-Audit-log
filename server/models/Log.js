const mongoose = require('mongoose');

const SEVERITY_VALUES = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
const STATUS_VALUES = ['Resolved', 'Unresolved'];

const LogSchema = new mongoose.Schema(
  {
    actor: {
      type: String,
      required: [true, 'actor is required'],
      trim: true,
      maxlength: 200,
    },
    role: {
      type: String,
      required: [true, 'role is required'],
      trim: true,
      maxlength: 100,
    },
    action: {
      type: String,
      required: [true, 'action is required'],
      trim: true,
      maxlength: 200,
    },
    resource: {
      type: String,
      required: [true, 'resource is required'],
      trim: true,
      maxlength: 300,
    },
    resourceType: {
      type: String,
      required: [true, 'resourceType is required'],
      trim: true,
      maxlength: 100,
    },
    ipAddress: {
      type: String,
      required: [true, 'ipAddress is required'],
      trim: true,
      // Loose IPv4/IPv6 validation - keeps ingestion resilient to edge cases
      match: [
        /^(?:\d{1,3}\.){3}\d{1,3}$|^[0-9a-fA-F:]+$/,
        'ipAddress must be a valid IPv4 or IPv6 address',
      ],
    },
    region: {
      type: String,
      required: [true, 'region is required'],
      trim: true,
      maxlength: 100,
    },
    severity: {
      type: String,
      required: [true, 'severity is required'],
      enum: {
        values: SEVERITY_VALUES,
        message: `severity must be one of: ${SEVERITY_VALUES.join(', ')}`,
      },
      uppercase: true,
    },
    status: {
      type: String,
      required: [true, 'status is required'],
      enum: {
        values: STATUS_VALUES,
        message: `status must be one of: ${STATUS_VALUES.join(', ')}`,
      },
    },
    timestamp: {
      type: Date,
      required: [true, 'timestamp is required'],
      default: Date.now,
    },
  },
  {
    timestamps: true, // createdAt / updatedAt for record bookkeeping
  }
);

// Single-field indexes for common filter operations
LogSchema.index({ actor: 1 });
LogSchema.index({ action: 1 });
LogSchema.index({ severity: 1 });
LogSchema.index({ status: 1 });
LogSchema.index({ timestamp: -1 });
LogSchema.index({ resourceType: 1 });

// Compound index tuned for the dashboard's default query pattern:
// filter by severity/status, sorted by newest first
LogSchema.index({ severity: 1, status: 1, timestamp: -1 });

// Text index enables efficient global search across key fields
LogSchema.index(
  { actor: 'text', resource: 'text', ipAddress: 'text', action: 'text' },
  { name: 'GlobalSearchIndex', weights: { actor: 3, resource: 2, action: 2, ipAddress: 1 } }
);

LogSchema.statics.SEVERITY_VALUES = SEVERITY_VALUES;
LogSchema.statics.STATUS_VALUES = STATUS_VALUES;

module.exports = mongoose.model('Log', LogSchema);
