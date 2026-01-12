/**
 * Validation utilities for prompt refinement
 */

const Ajv = require('ajv');
const { refinedPromptSchema } = require('./schemas');
const { AppError, ErrorCodes } = require('../utils/errorHandler');
const { isEmpty } = require('../utils/helpers');
const config = require('../config/config');

const ajv = new Ajv();
const validateSchema = ajv.compile(refinedPromptSchema);

/**
 * Validate input before processing
 * @param {string} text - Input text
 * @param {Array} files - Uploaded files
 * @throws {AppError} If validation fails
 */
function validateInput(text, files) {
    // Check if we have any input at all
    const hasText = text && !isEmpty(text);
    const hasFiles = files && files.length > 0;

    if (!hasText && !hasFiles) {
        throw new AppError(
            'No input provided. Please provide text, files, or both.',
            ErrorCodes.EMPTY_INPUT,
            400
        );
    }
}

/**
 * Validate file type
 * @param {Object} file - Multer file object
 * @throws {AppError} If file type is invalid
 */
function validateFileType(file) {
    const allowedTypes = [
        ...config.upload.allowedImageTypes,
        ...config.upload.allowedDocumentTypes
    ];

    if (!allowedTypes.includes(file.mimetype)) {
        throw new AppError(
            `Unsupported file type: ${file.mimetype}. Supported types: PNG, JPG, PDF, DOCX`,
            ErrorCodes.INVALID_FILE_TYPE,
            400,
            { mimetype: file.mimetype, filename: file.originalname }
        );
    }
}

/**
 * Validate refined prompt output against schema
 * @param {Object} prompt - Refined prompt object
 * @returns {Object} Validated prompt
 * @throws {AppError} If validation fails
 */
function validateRefinedPrompt(prompt) {
    const valid = validateSchema(prompt);

    if (!valid) {
        throw new AppError(
            'Refined prompt validation failed',
            ErrorCodes.VALIDATION_FAILED,
            500,
            { errors: validateSchema.errors }
        );
    }

    // Additional business logic validation
    if (!prompt.intent || isEmpty(prompt.intent)) {
        throw new AppError(
            'Intent is required and cannot be empty',
            ErrorCodes.MISSING_INTENT,
            400
        );
    }

    if (!prompt.functional_requirements || prompt.functional_requirements.length === 0) {
        throw new AppError(
            'At least one functional requirement must be identified',
            ErrorCodes.MISSING_REQUIREMENTS,
            400
        );
    }

    if (!prompt.expected_output || !prompt.expected_output.type || !prompt.expected_output.format) {
        throw new AppError(
            'Expected output type and format must be defined',
            ErrorCodes.VALIDATION_FAILED,
            400
        );
    }

    return prompt;
}

module.exports = {
    validateInput,
    validateFileType,
    validateRefinedPrompt
};
