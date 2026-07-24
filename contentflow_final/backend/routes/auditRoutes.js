const express = require('express');
const router = express.Router();
const { getAuditLogs, getAllAuditLogs } = require('../controllers/auditController');
const { protect, freelancerOnly } = require('../middleware/authMiddleware');

router.get('/', protect, freelancerOnly, getAllAuditLogs);
router.get('/:projectId', protect, freelancerOnly, getAuditLogs);

module.exports = router;
