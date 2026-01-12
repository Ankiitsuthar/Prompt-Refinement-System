/**
 * API Routes for Prompt Refinement System
 */

const express = require('express');
const multer = require('multer');
const path = require('path');
const { healthCheck, refinePromptHandler } = require('../controllers/promptController');
const { validateFileType } = require('../validators/promptValidator');
const config = require('../config/config');

const router = express.Router();

// Configure multer for file uploads
const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, config.upload.uploadDir);
    },
    filename: (req, file, cb) => {
        const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
        cb(null, file.fieldname + '-' + uniqueSuffix + path.extname(file.originalname));
    }
});

const upload = multer({
    storage: storage,
    limits: {
        fileSize: config.upload.maxFileSize
    },
    fileFilter: (req, file, cb) => {
        try {
            validateFileType(file);
            cb(null, true);
        } catch (error) {
            cb(error, false);
        }
    }
});

// Routes
router.get('/health', healthCheck);
router.post('/refine', upload.array('files', 5), refinePromptHandler);

module.exports = router;
