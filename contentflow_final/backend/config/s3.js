const { S3Client } = require('@aws-sdk/client-s3');

// Check if AWS S3 credentials are set in environment
const isS3Configured = Boolean(
  process.env.AWS_ACCESS_KEY_ID &&
  process.env.AWS_SECRET_ACCESS_KEY &&
  process.env.AWS_BUCKET_NAME
);

let s3 = null;

if (isS3Configured) {
  s3 = new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: process.env.AWS_ACCESS_KEY_ID,
      secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY,
    },
  });
  console.log('AWS S3 Client initialized successfully');
} else {
  console.log('AWS S3 credentials missing in .env - falling back to local file storage mode for demonstration');
}

module.exports = {
  s3,
  isS3Configured
};
