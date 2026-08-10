const path = require('path');

// Local folder that stores uploaded images (relative to project root)
const uploadDir = 'uploads';

const ensureUploadDir = () => {
  const fs = require('fs');
  const dir = path.join(__dirname, '..', '..', uploadDir);
  fs.mkdirSync(dir, { recursive: true });
};

module.exports = { uploadDir, ensureUploadDir };
