/**
 * Centralized error handling utilities
 */

/**
 * Custom error class for application errors
 */
class AppError extends Error {
    constructor(message, code, statusCode = 500, details = {}) {
        super(message);
        this.code = code;
        this.statusCode = statusCode;
        this.details = details;
        this.name = 'AppError';
    }
}

/**
 * Error codes
 */
const ErrorCodes = {
    EMPTY_INPUT: 'EMPTY_INPUT',
    INVALID_FILE_TYPE: 'INVALID_FILE_TYPE',
    FILE_TOO_LARGE: 'FILE_TOO_LARGE',
    OCR_FAILED: 'OCR_FAILED',
    PDF_EXTRACTION_FAILED: 'PDF_EXTRACTION_FAILED',
    DOCX_EXTRACTION_FAILED: 'DOCX_EXTRACTION_FAILED',
    INVALID_PROMPT: 'INVALID_PROMPT',
    VALIDATION_FAILED: 'VALIDATION_FAILED',
    MISSING_INTENT: 'MISSING_INTENT',
    MISSING_REQUIREMENTS: 'MISSING_REQUIREMENTS',
    INTERNAL_ERROR: 'INTERNAL_ERROR'
};

/**
 * Format error response
 * @param {Error} error - Error object
 * @returns {Object} Formatted error response
 */
function formatErrorResponse(error) {
    if (error instanceof AppError) {
        return {
            success: false,
            error: {
                code: error.code,
                message: error.message,
                details: error.details
            }
        };
    }

    // Generic error
    return {
        success: false,
        error: {
            code: ErrorCodes.INTERNAL_ERROR,
            message: 'An unexpected error occurred',
            details: { originalMessage: error.message }
        }
    };
}

/**
 * Express error handling middleware
 */
function errorHandler(err, req, res, next) {
    console.error('Error:', err);

    const errorResponse = formatErrorResponse(err);
    const statusCode = err.statusCode || 500;

    res.status(statusCode).json(errorResponse);
}

module.exports = {
    AppError,
    ErrorCodes,
    formatErrorResponse,
    errorHandler
};
