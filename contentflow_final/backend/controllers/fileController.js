const File = require('../models/File');
const Project = require('../models/Project');
const AuditLog = require('../models/AuditLog');
const { getSignedUrl } = require('@aws-sdk/s3-request-presigner');
const { GetObjectCommand } = require('@aws-sdk/client-s3');
const { s3, isS3Configured } = require('../config/s3');
const { sendFileUploadEmail, sendApprovalEmail } = require('../config/email');

// Upload file or push new version
const uploadFile = async (req, res) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'No file uploaded' });
    }

    const { projectId, assetName } = req.body;

    if (!projectId || !assetName) {
      return res.status(400).json({ message: 'Please provide projectId and assetName' });
    }

    const project = await Project.findById(projectId).populate('client');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    let fileLocation = req.file.location;
    if (!fileLocation) {
      fileLocation = `/uploads/${req.file.filename}`;
    }

    let fileDoc = await File.findOne({ projectId, assetName: assetName.trim() });

    if (fileDoc) {
      const newVersionNumber = fileDoc.versions.length + 1;

      fileDoc.versions.push({
        versionNumber: newVersionNumber,
        s3Url: fileLocation,
        originalName: req.file.originalname,
        fileSize: req.file.size,
        fileType: req.file.mimetype,
        uploadedBy: req.user._id,
        status: 'Pending'
      });

      await fileDoc.save();

      await AuditLog.create({
        projectId,
        action: 'FILE_UPLOADED',
        performedBy: req.user._id,
        details: `Uploaded version ${newVersionNumber} of asset "${assetName}"`
      });

    } else {
      fileDoc = await File.create({
        projectId,
        assetName: assetName.trim(),
        versions: [{
          versionNumber: 1,
          s3Url: fileLocation,
          originalName: req.file.originalname,
          fileSize: req.file.size,
          fileType: req.file.mimetype,
          uploadedBy: req.user._id,
          status: 'Pending'
        }]
      });

      await AuditLog.create({
        projectId,
        action: 'FILE_UPLOADED',
        performedBy: req.user._id,
        details: `Uploaded version 1 of new asset "${assetName}"`
      });
    }

    if (project.client && project.client.email) {
      await sendFileUploadEmail(
        project.client.email,
        project.client.name,
        project.projectName,
        assetName
      );
    }

    res.status(201).json({
      message: 'File version uploaded successfully',
      file: fileDoc
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get files for a project
const getFilesByProject = async (req, res) => {
  try {
    const { projectId } = req.params;

    const project = await Project.findById(projectId);
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (req.user.role === 'Client' && project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const files = await File.find({ projectId }).populate('versions.uploadedBy', 'name email');
    res.status(200).json(files);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Get signed URL for S3 or local file path
const getSignedFileUrl = async (req, res) => {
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

    if (req.user.role === 'Client' && project.client.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const version = fileDoc.versions.find(v => v.versionNumber === parseInt(versionNumber));
    if (!version) {
      return res.status(404).json({ message: 'Version not found' });
    }

    const s3Url = version.s3Url;

    if (isS3Configured && s3 && s3Url.includes('amazonaws.com')) {
      const key = s3Url.split('.amazonaws.com/')[1];
      const command = new GetObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key
      });
      const signedUrl = await getSignedUrl(s3, command, { expiresIn: 3600 });
      return res.status(200).json({ signedUrl });
    } else {
      const host = req.get('host');
      const protocol = req.protocol;
      const fullUrl = s3Url.startsWith('http') ? s3Url : `${protocol}://${host}${s3Url}`;
      return res.status(200).json({ signedUrl: fullUrl });
    }

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Client version approval
const approveVersion = async (req, res) => {
  try {
    const { fileId, versionNumber } = req.params;

    const fileDoc = await File.findById(fileId);
    if (!fileDoc) {
      return res.status(404).json({ message: 'File not found' });
    }

    const project = await Project.findById(fileDoc.projectId).populate('client');
    if (!project) {
      return res.status(404).json({ message: 'Project not found' });
    }

    if (project.client._id.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: 'Access denied' });
    }

    const versionIndex = fileDoc.versions.findIndex(v => v.versionNumber === parseInt(versionNumber));
    if (versionIndex === -1) {
      return res.status(404).json({ message: 'Version not found' });
    }

    fileDoc.versions[versionIndex].status = 'Approved';
    await fileDoc.save();

    await AuditLog.create({
      projectId: fileDoc.projectId,
      action: 'VERSION_APPROVED',
      performedBy: req.user._id,
      details: `${req.user.name} approved version ${versionNumber} of "${fileDoc.assetName}"`
    });

    const freelancerEmail = process.env.FREELANCER_EMAIL || 'freelancer@example.com';
    await sendApprovalEmail(
      freelancerEmail,
      req.user.name,
      project.projectName,
      fileDoc.assetName,
      versionNumber
    );

    res.status(200).json({
      message: 'Version approved successfully',
      file: fileDoc
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete entire asset
const deleteAsset = async (req, res) => {
  try {
    const fileDoc = await File.findByIdAndDelete(req.params.fileId);
    if (!fileDoc) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    await AuditLog.create({
      projectId: fileDoc.projectId,
      action: 'FILE_DELETED',
      performedBy: req.user._id,
      details: `Asset "${fileDoc.assetName}" was deleted`
    });

    res.status(200).json({ message: 'Asset deleted successfully' });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Delete specific version
const deleteVersion = async (req, res) => {
  try {
    const { fileId, versionNumber } = req.params;
    const fileDoc = await File.findById(fileId);

    if (!fileDoc) {
      return res.status(404).json({ message: 'Asset not found' });
    }

    const initialLength = fileDoc.versions.length;
    fileDoc.versions = fileDoc.versions.filter(v => v.versionNumber !== parseInt(versionNumber));

    if (fileDoc.versions.length === initialLength) {
      return res.status(404).json({ message: 'Version not found' });
    }

    if (fileDoc.versions.length === 0) {
      await File.findByIdAndDelete(fileId);
    } else {
      await fileDoc.save();
    }

    await AuditLog.create({
      projectId: fileDoc.projectId,
      action: 'VERSION_DELETED',
      performedBy: req.user._id,
      details: `Deleted version ${versionNumber} of asset "${fileDoc.assetName}"`
    });

    res.status(200).json({ message: 'Version deleted successfully', file: fileDoc });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = {
  uploadFile,
  getFilesByProject,
  getSignedFileUrl,
  approveVersion,
  deleteAsset,
  deleteVersion
};
