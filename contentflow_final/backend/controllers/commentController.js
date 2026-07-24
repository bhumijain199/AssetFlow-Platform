const Comment = require('../models/Comment');
const File = require('../models/File');
const Project = require('../models/Project');
const AuditLog = require('../models/AuditLog');
const { sendCommentEmail } = require('../config/email');

// 1. @route  POST /api/comments
// @desc   Add a comment to a specific file version
// @access Private
const addComment = async (req, res) => {
  try {
    const { fileId, versionNumber, text } = req.body;

    if (!fileId || !versionNumber || !text) {
      return res.status(400).json({ message: 'Please provide fileId, versionNumber, and text' });
    }

    const fileDoc = await File.findById(fileId);
    if (!fileDoc) {
      return res.status(404).json({ message: 'File not found' });
    }

    const project = await Project.findById(fileDoc.projectId).populate('client');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // IDOR Protection: Client can only comment on their own project assets
    if (req.user.role === 'Client' && project.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. You do not own this project.' });
    }

    // Comment locking rule: Do not allow comments on approved versions
    const version = fileDoc.versions.find(v => v.versionNumber === parseInt(versionNumber));
    if (version && version.status === 'Approved') {
      return res.status(400).json({ message: 'This version has been approved and comments are locked.' });
    }

    const comment = await Comment.create({
      fileId,
      versionNumber: parseInt(versionNumber),
      user: req.user._id,
      text: text.trim()
    });

    await comment.populate('user', 'name role email');

    // Append-only audit log entry
    await AuditLog.create({
      projectId: fileDoc.projectId,
      action: 'COMMENT_ADDED',
      performedBy: req.user._id,
      details: `${req.user.name} (${req.user.role}) commented on version ${versionNumber} of "${fileDoc.assetName}"`
    });

    // If Client left feedback, send automated email notification to Freelancer
    if (req.user.role === 'Client') {
      const freelancerEmail = process.env.FREELANCER_EMAIL || 'freelancer@example.com';
      await sendCommentEmail(
        freelancerEmail,
        req.user.name,
        project.projectName,
        fileDoc.assetName
      );
    }

    res.status(201).json(comment);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 2. @route  GET /api/comments/:fileId/:versionNumber
// @desc   Get all threaded comments for a file version
// @access Private
const getComments = async (req, res) => {
  try {
    const { fileId, versionNumber } = req.params;

    const fileDoc = await File.findById(fileId);
    if (!fileDoc) {
      return res.status(404).json({ message: 'File not found' });
    }

    const project = await Project.findById(fileDoc.projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    // IDOR check
    if (req.user.role === 'Client' && project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const comments = await Comment.find({
      fileId,
      versionNumber: parseInt(versionNumber)
    })
      .populate('user', 'name role email')
      .sort({ createdAt: 1 });

    res.status(200).json(comments);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// 3. @route  DELETE /api/comments/:id
// @desc   Delete a comment (Comment author or Freelancer)
// @access Private
const deleteComment = async (req, res) => {
  try {
    const comment = await Comment.findById(req.params.id);
    if (!comment) {
      return res.status(404).json({ message: 'Comment not found' });
    }

    // Only comment author or Freelancer can delete a comment
    if (req.user.role !== 'Freelancer' && comment.user.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied. Cannot delete another user comment.' });
    }

    await Comment.findByIdAndDelete(req.params.id);

    res.status(200).json({ message: 'Comment deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addComment, getComments, deleteComment };
