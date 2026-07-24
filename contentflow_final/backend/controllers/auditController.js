const AuditLog = require('../models/AuditLog');

// 1. @route  GET /api/audit/:projectId
// @desc   Get append-only audit logs for a specific project
// @access Private (Freelancer only)
const getAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find({ projectId: req.params.projectId })
      .populate('performedBy', 'name role email')
      .sort({ timestamp: -1 });

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. @route  GET /api/audit
// @desc   Get all global audit logs across all projects (Freelancer master log)
// @access Private (Freelancer only)
const getAllAuditLogs = async (req, res) => {
  try {
    const logs = await AuditLog.find()
      .populate('performedBy', 'name role email')
      .populate('projectId', 'projectName')
      .sort({ timestamp: -1 })
      .limit(100);

    res.status(200).json(logs);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { getAuditLogs, getAllAuditLogs };
