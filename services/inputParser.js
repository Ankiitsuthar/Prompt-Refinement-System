/**
 * Multi-Modal Input Parser Service
 * Handles text, image (OCR), and document (PDF/DOCX) extraction
 * 
 * HUMAN-DESIGNED LOGIC: All extraction and normalization logic
 */

const Tesseract = require('tesseract.js');
const pdfParse = require('pdf-parse');
const mammoth = require('mammoth');
const fs = require('fs').promises;
const { AppError, ErrorCodes } = require('../utils/errorHandler');
const { normalizeText } = require('../utils/helpers');
const config = require('../config/config');

/**
 * Parse text input
 * @param {string} text - Raw text input
 * @returns {Object} Parsed result
 */
async function parseTextInput(text) {
    return {
        source: 'text',
        content: normalizeText(text),
        success: true
    };
}

/**
 * Parse image input using OCR
 * @param {Object} file - Multer file object
 * @returns {Object} Parsed result with extracted text
 */
async function parseImageInput(file) {
    try {
        console.log(`Processing image: ${file.originalname}`);

        // Perform OCR using Tesseract.js
        const { data: { text } } = await Tesseract.recognize(
            file.path,
            'eng',
            {
                logger: info => console.log(`OCR Progress: ${info.status}`)
            }
        );

        // Clean up the uploaded file
        await fs.unlink(file.path).catch(err => console.error('File cleanup error:', err));

        if (!text || text.trim().length === 0) {
            throw new AppError(
                'No text could be extracted from the image',
                ErrorCodes.OCR_FAILED,
                400,
                { filename: file.originalname }
            );
        }

        return {
            source: 'image',
            content: normalizeText(text),
            success: true,
            metadata: {
                filename: file.originalname,
                size: file.size
            }
        };
    } catch (error) {
        // Clean up file on error
        await fs.unlink(file.path).catch(() => { });

        if (error instanceof AppError) throw error;

        throw new AppError(
            'Failed to process image with OCR',
            ErrorCodes.OCR_FAILED,
            500,
            { originalError: error.message, filename: file.originalname }
        );
    }
}

/**
 * Parse PDF document
 * @param {Object} file - Multer file object
 * @returns {Object} Parsed result with extracted text
 */
async function parsePDFInput(file) {
    try {
        console.log(`Processing PDF: ${file.originalname}`);

        const dataBuffer = await fs.readFile(file.path);
        const data = await pdfParse(dataBuffer);

        // Clean up the uploaded file
        await fs.unlink(file.path).catch(err => console.error('File cleanup error:', err));

        if (!data.text || data.text.trim().length === 0) {
            throw new AppError(
                'No text could be extracted from the PDF',
                ErrorCodes.PDF_EXTRACTION_FAILED,
                400,
                { filename: file.originalname }
            );
        }

        return {
            source: 'document',
            content: normalizeText(data.text),
            success: true,
            metadata: {
                filename: file.originalname,
                pages: data.numpages,
                size: file.size
            }
        };
    } catch (error) {
        // Clean up file on error
        await fs.unlink(file.path).catch(() => { });

        if (error instanceof AppError) throw error;

        throw new AppError(
            'Failed to extract text from PDF',
            ErrorCodes.PDF_EXTRACTION_FAILED,
            500,
            { originalError: error.message, filename: file.originalname }
        );
    }
}

/**
 * Parse DOCX document
 * @param {Object} file - Multer file object
 * @returns {Object} Parsed result with extracted text
 */
async function parseDOCXInput(file) {
    try {
        console.log(`Processing DOCX: ${file.originalname}`);

        const result = await mammoth.extractRawText({ path: file.path });

        // Clean up the uploaded file
        await fs.unlink(file.path).catch(err => console.error('File cleanup error:', err));

        if (!result.value || result.value.trim().length === 0) {
            throw new AppError(
                'No text could be extracted from the DOCX file',
                ErrorCodes.DOCX_EXTRACTION_FAILED,
                400,
                { filename: file.originalname }
            );
        }

        return {
            source: 'document',
            content: normalizeText(result.value),
            success: true,
            metadata: {
                filename: file.originalname,
                size: file.size
            }
        };
    } catch (error) {
        // Clean up file on error
        await fs.unlink(file.path).catch(() => { });

        if (error instanceof AppError) throw error;

        throw new AppError(
            'Failed to extract text from DOCX',
            ErrorCodes.DOCX_EXTRACTION_FAILED,
            500,
            { originalError: error.message, filename: file.originalname }
        );
    }
}

/**
 * Parse file based on its type
 * @param {Object} file - Multer file object
 * @returns {Object} Parsed result
 */
async function parseFile(file) {
    const { mimetype } = file;

    if (config.upload.allowedImageTypes.includes(mimetype)) {
        return await parseImageInput(file);
    } else if (mimetype === 'application/pdf') {
        return await parsePDFInput(file);
    } else if (mimetype === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document') {
        return await parseDOCXInput(file);
    } else {
        throw new AppError(
            `Unsupported file type: ${mimetype}`,
            ErrorCodes.INVALID_FILE_TYPE,
            400
        );
    }
}

/**
 * Parse all inputs (text + files) and combine into normalized text
 * @param {string} text - Text input
 * @param {Array} files - Array of uploaded files
 * @returns {Object} Combined parsed result
 */
async function parseMultiModalInput(text, files) {
    const results = [];
    const inputSources = new Set();

    // Parse text input if provided
    if (text && text.trim().length > 0) {
        const textResult = await parseTextInput(text);
        results.push(textResult);
        inputSources.add('text');
    }

    // Parse all files
    if (files && files.length > 0) {
        for (const file of files) {
            const fileResult = await parseFile(file);
            results.push(fileResult);
            inputSources.add(fileResult.source);
        }
    }

    // Combine all extracted text
    const combinedText = results
        .map(r => r.content)
        .filter(c => c && c.length > 0)
        .join('\n\n');

    return {
        normalizedText: combinedText,
        inputSources: Array.from(inputSources),
        results: results
    };
}

module.exports = {
    parseTextInput,
    parseImageInput,
    parsePDFInput,
    parseDOCXInput,
    parseFile,
    parseMultiModalInput
};
