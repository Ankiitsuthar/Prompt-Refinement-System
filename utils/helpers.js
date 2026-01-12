/**
 * Utility helper functions
 */

const { v4: uuidv4 } = require('uuid');

/**
 * Generate a unique prompt ID
 * @returns {string} UUID v4
 */
function generatePromptId() {
    return uuidv4();
}

/**
 * Normalize text by removing extra whitespace and standardizing format
 * @param {string} text - Input text
 * @returns {string} Normalized text
 */
function normalizeText(text) {
    if (!text) return '';

    return text
        .trim()
        .replace(/\s+/g, ' ')  // Replace multiple spaces with single space
        .replace(/\n\s*\n/g, '\n')  // Remove empty lines
        .replace(/[^\S\n]+/g, ' ');  // Normalize whitespace except newlines
}

/**
 * Check if text is empty or only whitespace
 * @param {string} text - Input text
 * @returns {boolean} True if empty
 */
function isEmpty(text) {
    return !text || text.trim().length === 0;
}

/**
 * Extract sentences from text
 * @param {string} text - Input text
 * @returns {Array<string>} Array of sentences
 */
function extractSentences(text) {
    if (!text) return [];

    // Simple sentence splitting (can be enhanced)
    return text
        .split(/[.!?]+/)
        .map(s => s.trim())
        .filter(s => s.length > 0);
}

/**
 * Calculate basic confidence score based on text quality
 * @param {string} text - Input text
 * @returns {number} Confidence score between 0 and 1
 */
function calculateTextQuality(text) {
    if (!text) return 0;

    const length = text.length;
    const sentences = extractSentences(text);
    const words = text.split(/\s+/).length;

    let score = 0;

    // Length factor (0-0.3)
    if (length > 500) score += 0.3;
    else if (length > 200) score += 0.2;
    else if (length > 50) score += 0.1;

    // Sentence structure (0-0.3)
    if (sentences.length > 5) score += 0.3;
    else if (sentences.length > 2) score += 0.2;
    else if (sentences.length > 0) score += 0.1;

    // Word count (0-0.2)
    if (words > 100) score += 0.2;
    else if (words > 30) score += 0.1;

    // Has proper punctuation (0-0.2)
    if (/[.!?]/.test(text)) score += 0.2;

    return Math.min(score, 1.0);
}

module.exports = {
    generatePromptId,
    normalizeText,
    isEmpty,
    extractSentences,
    calculateTextQuality
};
