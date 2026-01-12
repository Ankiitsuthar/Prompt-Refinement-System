/**
 * Input Classification Service
 * Classifies input into categories: Product Design, Feature Request, Technical Spec, or Invalid
 * 
 * HUMAN-DESIGNED LOGIC: Rule-based pattern matching and keyword detection
 */

const config = require('../config/config');
const { isEmpty } = require('../utils/helpers');

// Keywords for each category (human-designed)
const KEYWORDS = {
    product_design: [
        'design', 'ui', 'ux', 'interface', 'user experience', 'mockup', 'prototype',
        'wireframe', 'layout', 'visual', 'branding', 'color scheme', 'typography',
        'user flow', 'interaction', 'aesthetic', 'look and feel', 'style guide'
    ],
    feature_request: [
        'feature', 'functionality', 'capability', 'add', 'implement', 'create',
        'build', 'develop', 'enhancement', 'improvement', 'new', 'ability to',
        'should be able to', 'want to', 'need to', 'allow users', 'enable'
    ],
    technical_specification: [
        'api', 'database', 'architecture', 'backend', 'frontend', 'server',
        'endpoint', 'authentication', 'authorization', 'performance', 'scalability',
        'security', 'integration', 'framework', 'library', 'technology stack',
        'infrastructure', 'deployment', 'technical requirement', 'system',
        'protocol', 'algorithm', 'data structure', 'schema'
    ]
};

// Invalid/irrelevant patterns
const INVALID_PATTERNS = [
    /^(hello|hi|hey|test|testing)$/i,
    /^.{1,10}$/,  // Too short
    /^[^a-zA-Z]*$/  // No letters
];

/**
 * Count keyword matches in text
 * @param {string} text - Input text
 * @param {Array<string>} keywords - Keywords to match
 * @returns {number} Number of matches
 */
function countKeywordMatches(text, keywords) {
    const lowerText = text.toLowerCase();
    let count = 0;

    for (const keyword of keywords) {
        if (lowerText.includes(keyword.toLowerCase())) {
            count++;
        }
    }

    return count;
}

/**
 * Check if text matches invalid patterns
 * @param {string} text - Input text
 * @returns {boolean} True if invalid
 */
function isInvalidInput(text) {
    if (isEmpty(text)) return true;

    for (const pattern of INVALID_PATTERNS) {
        if (pattern.test(text.trim())) {
            return true;
        }
    }

    return false;
}

/**
 * Classify input text into a category
 * @param {string} text - Normalized input text
 * @returns {Object} Classification result
 */
function classifyInput(text) {
    // Check for invalid input first
    if (isInvalidInput(text)) {
        return {
            category: config.categories.INVALID,
            confidence: 0.9,
            reason: 'Input is too short, empty, or irrelevant',
            scores: {}
        };
    }

    // Count matches for each category
    const scores = {
        product_design: countKeywordMatches(text, KEYWORDS.product_design),
        feature_request: countKeywordMatches(text, KEYWORDS.feature_request),
        technical_specification: countKeywordMatches(text, KEYWORDS.technical_specification)
    };

    // Find category with highest score
    let maxScore = 0;
    let category = config.categories.INVALID;

    for (const [cat, score] of Object.entries(scores)) {
        if (score > maxScore) {
            maxScore = score;
            category = cat;
        }
    }

    // If no clear category, mark as invalid
    if (maxScore === 0) {
        return {
            category: config.categories.INVALID,
            confidence: 0.7,
            reason: 'Could not determine a clear category from the input',
            scores
        };
    }

    // Calculate confidence based on score strength
    const totalScore = Object.values(scores).reduce((a, b) => a + b, 0);
    const confidence = totalScore > 0 ? maxScore / totalScore : 0;

    return {
        category,
        confidence: Math.min(confidence + 0.2, 0.95), // Boost confidence slightly
        reason: `Classified based on keyword matching (${maxScore} matches)`,
        scores
    };
}

/**
 * Get category-specific guidance for refinement
 * @param {string} category - Category name
 * @returns {Object} Guidance for refinement
 */
function getCategoryGuidance(category) {
    const guidance = {
        product_design: {
            expectedOutputType: 'design deliverable',
            expectedOutputFormat: 'mockup, wireframe, or design specification',
            commonRequirements: ['visual design', 'user interface', 'user experience']
        },
        feature_request: {
            expectedOutputType: 'feature implementation',
            expectedOutputFormat: 'working feature or functionality',
            commonRequirements: ['functionality', 'user interaction', 'behavior']
        },
        technical_specification: {
            expectedOutputType: 'technical implementation',
            expectedOutputFormat: 'code, API, or system architecture',
            commonRequirements: ['technical architecture', 'implementation details', 'system design']
        },
        invalid: {
            expectedOutputType: 'unknown',
            expectedOutputFormat: 'unknown',
            commonRequirements: []
        }
    };

    return guidance[category] || guidance.invalid;
}

module.exports = {
    classifyInput,
    getCategoryGuidance,
    isInvalidInput,
    countKeywordMatches
};
