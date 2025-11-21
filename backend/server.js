const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
const { spawn } = require('child_process');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 8000;

// Middleware
app.use(cors());
app.use(bodyParser.json({ limit: '10mb' }));

// Temporary directory for code execution
const TEMP_DIR = path.join(__dirname, 'temp');
if (!fs.existsSync(TEMP_DIR)) {
  fs.mkdirSync(TEMP_DIR, { recursive: true });
}

// Security: Blacklist of dangerous operations
const SECURITY_BLACKLIST = [
  'import os',
  'import subprocess',
  'import sys',
  '__import__',
  'eval(',
  'exec(',
  'compile(',
  'open(',
  'file(',
  'input(',
  'raw_input(',
];

function isCodeSafe(code) {
  const lowerCode = code.toLowerCase();
  for (const danger of SECURITY_BLACKLIST) {
    if (lowerCode.includes(danger.toLowerCase())) {
      return { safe: false, reason: `Dangerous operation detected: ${danger}` };
    }
  }
  return { safe: true };
}

// Execute Python code
app.post('/api/execute', async (req, res) => {
  const { code, timeout = 30 } = req.body;

  if (!code || typeof code !== 'string') {
    return res.status(400).json({
      success: false,
      error: 'Invalid code provided'
    });
  }

  // Security check
  const securityCheck = isCodeSafe(code);
  if (!securityCheck.safe) {
    return res.status(403).json({
      success: false,
      error: securityCheck.reason
    });
  }

  // Generate unique filename
  const filename = `code_${crypto.randomBytes(8).toString('hex')}.py`;
  const filepath = path.join(TEMP_DIR, filename);

  try {
    // Write code to file
    fs.writeFileSync(filepath, code);

    // Execute Python code
    const python = spawn('python3', [filepath]);

    let output = '';
    let error = '';
    let killed = false;

    // Set timeout
    const timer = setTimeout(() => {
      killed = true;
      python.kill();
    }, timeout * 1000);

    python.stdout.on('data', (data) => {
      output += data.toString();
    });

    python.stderr.on('data', (data) => {
      error += data.toString();
    });

    python.on('close', (code) => {
      clearTimeout(timer);

      // Clean up
      try {
        fs.unlinkSync(filepath);
      } catch (e) {
        console.error('Failed to delete temp file:', e);
      }

      if (killed) {
        return res.json({
          success: false,
          error: `Execution timeout (${timeout}s exceeded)`,
          output: output.trim()
        });
      }

      if (code === 0) {
        return res.json({
          success: true,
          output: output.trim() || 'Code executed successfully',
          error: null
        });
      } else {
        return res.json({
          success: false,
          output: output.trim(),
          error: error.trim() || 'Execution failed'
        });
      }
    });
  } catch (err) {
    // Clean up on error
    try {
      if (fs.existsSync(filepath)) {
        fs.unlinkSync(filepath);
      }
    } catch (e) {
      console.error('Failed to delete temp file:', e);
    }

    return res.status(500).json({
      success: false,
      error: err.message
    });
  }
});

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Cleanup temp directory on startup
app.listen(PORT, () => {
  console.log(`Backend server running on port ${PORT}`);
  console.log(`Temp directory: ${TEMP_DIR}`);

  // Clean old temp files
  const files = fs.readdirSync(TEMP_DIR);
  files.forEach(file => {
    try {
      fs.unlinkSync(path.join(TEMP_DIR, file));
    } catch (e) {
      console.error('Failed to delete file:', file);
    }
  });

  console.log('Cleaned up temp directory');
});

// Graceful shutdown
process.on('SIGTERM', () => {
  console.log('SIGTERM received, cleaning up...');

  // Clean up temp directory
  const files = fs.readdirSync(TEMP_DIR);
  files.forEach(file => {
    try {
      fs.unlinkSync(path.join(TEMP_DIR, file));
    } catch (e) {
      console.error('Failed to delete file:', file);
    }
  });

  process.exit(0);
});
