/**
 * Multi-Modal Prompt Refinement System
 * Main Server Entry Point
 */

const express = require('express');
const cors = require('cors');
const path = require('path');
const fs = require('fs');
const config = require('./config/config');
const promptRoutes = require('./routes/promptRoutes');
const { errorHandler } = require('./utils/errorHandler');

const app = express();

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, config.upload.uploadDir);
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
    console.log(`Created uploads directory: ${uploadsDir}`);
}

// Request logging
app.use((req, res, next) => {
    console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
    next();
});

// API Routes
app.use('/api', promptRoutes);

// Root endpoint
app.get('/', (req, res) => {
    res.json({
        name: 'Multi-Modal Prompt Refinement System',
        version: '1.0.0',
        description: 'A production-ready backend for refining multi-modal inputs into structured prompts',
        endpoints: {
            health: 'GET /api/health',
            refine: 'POST /api/refine'
        },
        documentation: 'See README.md for detailed usage instructions'
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        error: {
            code: 'NOT_FOUND',
            message: `Route ${req.method} ${req.path} not found`
        }
    });
});

// Error handling middleware (must be last)
app.use(errorHandler);

// Start server
const PORT = config.port;
// start the server and keep a reference so we can handle startup errors
const server = app.listen(PORT, () => {
    console.log('\n' + '='.repeat(60));
    console.log('  Multi-Modal Prompt Refinement System');
    console.log('='.repeat(60));
    console.log(`  Server running on port ${PORT}`);
    console.log(`  API Base URL: http://localhost:${PORT}/api`);
    console.log(`  Health Check: http://localhost:${PORT}/api/health`);
    console.log('='.repeat(60) + '\n');
});

// Better error handling for common startup errors (EADDRINUSE etc.)
server.on('error', (err) => {
    if (err && err.code === 'EADDRINUSE') {
        console.error(`\n${'!'.repeat(60)}`);
        console.error(`ERROR: Port ${PORT} is already in use.`);
        console.error('Possible fixes:');
        console.error(`  - Stop the process using the port. On Windows: run ` +
            '`netstat -ano | findstr :' + `${PORT}` + '` to find the PID, then `taskkill /PID <pid> /F`.');
        console.error(`  - Start the server on a different port: ` +
            'Windows (cmd): `set PORT=3001 && node server.js`');
        console.error(`  - Or ` + 'Linux/macOS/bash: `PORT=3001 node server.js`');
        console.error(`${'!'.repeat(60)}\n`);
        process.exit(1);
    }
    // unexpected error: log and exit
    console.error('Server error during startup:');
    console.error(err);
    process.exit(1);
});

module.exports = app;
