const mongoose = require('mongoose');

const auditLogSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project'
  },
  action: {
    type: String,
    required: true
    // e.g. "FILE_UPLOADED", "VERSION_APPROVED", "COMMENT_ADDED"
  },
  performedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  details: {
    type: String
    // e.g. "Rohan approved version 2 of Logo_Final"
  },
  timestamp: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('AuditLog', auditLogSchema);
