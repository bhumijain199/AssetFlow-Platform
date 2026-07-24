const mongoose = require('mongoose');

// Each version of a file/asset
const versionSchema = new mongoose.Schema({
  versionNumber: {
    type: Number,
    required: true
  },
  s3Url: {
    type: String,
    required: true
  },
  originalName: {
    type: String
  },
  fileSize: {
    type: Number
  },
  fileType: {
    type: String
  },
  uploadedBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  status: {
    type: String,
    enum: ['Pending', 'Approved'],
    default: 'Pending'
  },
  uploadedAt: {
    type: Date,
    default: Date.now
  }
});

// Main file/asset schema - groups all versions together
const fileSchema = new mongoose.Schema({
  projectId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Project',
    required: true
  },
  assetName: {
    type: String,
    required: true,
    trim: true
  },
  versions: [versionSchema],
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('File', fileSchema);
