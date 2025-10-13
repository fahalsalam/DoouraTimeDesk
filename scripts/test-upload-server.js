// Simple Node.js server for testing screenshot uploads
// Run with: node test-upload-server.js

const express = require('express');
const multer = require('multer');
const path = require('path');
const fs = require('fs');

const app = express();
const port = 3001;

// Create uploads directory
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Configure multer for file uploads
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const timestamp = new Date().toISOString().replace(/[:.]/g, '-');
    cb(null, `screenshot-${timestamp}.jpg`);
  }
});

const upload = multer({ 
  storage: storage,
  limits: {
    fileSize: 10 * 1024 * 1024 // 10MB limit
  }
});

// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// CORS middleware
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', '*');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
  
  if (req.method === 'OPTIONS') {
    res.sendStatus(200);
  } else {
    next();
  }
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({ 
    status: 'ok', 
    timestamp: new Date().toISOString(),
    uploads: fs.readdirSync(uploadsDir).length
  });
});

// Upload endpoint
app.post('/upload', upload.single('file'), (req, res) => {
  try {
    console.log('📸 Screenshot upload received:');
    console.log('  - File:', req.file?.originalname);
    console.log('  - Size:', req.file?.size, 'bytes');
    console.log('  - Employee ID:', req.body.employeeId);
    console.log('  - Device ID:', req.body.deviceId);
    console.log('  - Timestamp:', req.body.timestamp);
    
    // Log extra fields
    const extraFields = Object.keys(req.body).filter(key => 
      !['file', 'employeeId', 'deviceId', 'timestamp'].includes(key)
    );
    
    if (extraFields.length > 0) {
      console.log('  - Extra fields:', extraFields.reduce((acc, key) => {
        acc[key] = req.body[key];
        return acc;
      }, {}));
    }
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file uploaded' });
    }
    
    // Simulate processing time
    setTimeout(() => {
      res.json({
        success: true,
        message: 'Screenshot uploaded successfully',
        file: {
          originalName: req.file.originalname,
          filename: req.file.filename,
          size: req.file.size,
          path: req.file.path
        },
        metadata: {
          employeeId: req.body.employeeId,
          deviceId: req.body.deviceId,
          timestamp: req.body.timestamp,
          uploadedAt: new Date().toISOString()
        }
      });
    }, 1000);
    
  } catch (error) {
    console.error('❌ Upload error:', error);
    res.status(500).json({ error: 'Upload failed', message: error.message });
  }
});

// List uploaded files
app.get('/uploads', (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir).map(filename => {
      const filePath = path.join(uploadsDir, filename);
      const stats = fs.statSync(filePath);
      
      return {
        filename,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime
      };
    });
    
    res.json({
      count: files.length,
      files: files.sort((a, b) => b.created - a.created)
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to list uploads', message: error.message });
  }
});

// Download a specific file
app.get('/uploads/:filename', (req, res) => {
  const filename = req.params.filename;
  const filePath = path.join(uploadsDir, filename);
  
  if (!fs.existsSync(filePath)) {
    return res.status(404).json({ error: 'File not found' });
  }
  
  res.download(filePath);
});

// Clear all uploads
app.delete('/uploads', (req, res) => {
  try {
    const files = fs.readdirSync(uploadsDir);
    let deletedCount = 0;
    
    files.forEach(file => {
      const filePath = path.join(uploadsDir, file);
      fs.unlinkSync(filePath);
      deletedCount++;
    });
    
    res.json({
      message: `Deleted ${deletedCount} files`,
      deletedCount
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to clear uploads', message: error.message });
  }
});

// Error handling middleware
app.use((error, req, res, next) => {
  console.error('❌ Server error:', error);
  res.status(500).json({ error: 'Internal server error', message: error.message });
});

// Start server
app.listen(port, () => {
  console.log('🚀 Test Upload Server running on http://localhost:' + port);
  console.log('📁 Upload directory:', uploadsDir);
  console.log('📸 Upload endpoint: POST http://localhost:' + port + '/upload');
  console.log('📋 List uploads: GET http://localhost:' + port + '/uploads');
  console.log('🗑️  Clear uploads: DELETE http://localhost:' + port + '/uploads');
  console.log('');
  console.log('Example curl command:');
  console.log('curl -X POST "http://localhost:' + port + '/upload" \\');
  console.log('  -F "file=@screenshot.jpg" \\');
  console.log('  -F "employeeId=emp-123" \\');
  console.log('  -F "deviceId=device-456" \\');
  console.log('  -F "timestamp=2024-01-01T12:00:00Z"');
});
