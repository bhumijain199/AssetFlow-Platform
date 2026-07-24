const nodemailer = require('nodemailer');

// Check if email configuration exists in .env
const isEmailConfigured = Boolean(
  process.env.EMAIL_HOST &&
  process.env.EMAIL_USER &&
  process.env.EMAIL_PASS
);

let transporter = null;

if (isEmailConfigured) {
  transporter = nodemailer.createTransport({
    host: process.env.EMAIL_HOST,
    port: parseInt(process.env.EMAIL_PORT || '587'),
    auth: {
      user: process.env.EMAIL_USER,
      pass: process.env.EMAIL_PASS
    }
  });
}

// Send email to client when freelancer uploads a file
const sendFileUploadEmail = async (clientEmail, clientName, projectName, assetName) => {
  try {
    if (!isEmailConfigured || !transporter) {
      console.log(`[Email Simulation] File Upload notification for ${clientEmail} (${clientName}): New version of "${assetName}" in "${projectName}"`);
      return;
    }
    await transporter.sendMail({
      from: `"ContentFlow" <${process.env.EMAIL_USER}>`,
      to: clientEmail,
      subject: `New file uploaded in ${projectName}`,
      html: `
        <h2>Hi ${clientName},</h2>
        <p>A new version of <strong>${assetName}</strong> has been uploaded in project <strong>${projectName}</strong>.</p>
        <p>Please login to ContentFlow to review and leave your feedback.</p>
        <br/>
        <p>Thanks!</p>
      `
    });
    console.log('File upload email sent to client');
  } catch (error) {
    console.error('Error sending file upload email:', error.message);
  }
};

// Send email to freelancer when client comments
const sendCommentEmail = async (freelancerEmail, clientName, projectName, assetName) => {
  try {
    if (!isEmailConfigured || !transporter) {
      console.log(`[Email Simulation] Comment notification for ${freelancerEmail}: ${clientName} commented on "${assetName}" in "${projectName}"`);
      return;
    }
    await transporter.sendMail({
      from: `"ContentFlow" <${process.env.EMAIL_USER}>`,
      to: freelancerEmail,
      subject: `New comment on ${projectName}`,
      html: `
        <h2>New Feedback Received!</h2>
        <p><strong>${clientName}</strong> left a comment on <strong>${assetName}</strong> in project <strong>${projectName}</strong>.</p>
        <p>Login to ContentFlow to view the comment.</p>
      `
    });
    console.log('Comment email sent to freelancer');
  } catch (error) {
    console.error('Error sending comment email:', error.message);
  }
};

// Send email to freelancer when client approves
const sendApprovalEmail = async (freelancerEmail, clientName, projectName, assetName, versionNumber) => {
  try {
    if (!isEmailConfigured || !transporter) {
      console.log(`[Email Simulation] Approval notification for ${freelancerEmail}: ${clientName} approved Version ${versionNumber} of "${assetName}" in "${projectName}"`);
      return;
    }
    await transporter.sendMail({
      from: `"ContentFlow" <${process.env.EMAIL_USER}>`,
      to: freelancerEmail,
      subject: `✅ Version Approved - ${projectName}`,
      html: `
        <h2>Great news! A version was approved.</h2>
        <p><strong>${clientName}</strong> approved <strong>Version ${versionNumber}</strong> of <strong>${assetName}</strong> in project <strong>${projectName}</strong>.</p>
      `
    });
    console.log('Approval email sent to freelancer');
  } catch (error) {
    console.error('Error sending approval email:', error.message);
  }
};

module.exports = { sendFileUploadEmail, sendCommentEmail, sendApprovalEmail };
