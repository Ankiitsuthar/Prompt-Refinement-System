/**
 * Prompt Refinement Engine
 * Core logic for extracting structured information from normalized text
 * 
 * HUMAN-DESIGNED LOGIC: Pattern-based extraction and structured parsing
 * AI-ASSISTED: Optional enhancement for complex intent extraction (clearly marked)
 */

const { generatePromptId, extractSentences, calculateTextQuality } = require('../utils/helpers');
const { classifyInput, getCategoryGuidance } = require('./classifier');
const { AppError, ErrorCodes } = require('../utils/errorHandler');
const config = require('../config/config');

/**
 * Extract intent from text using pattern matching
 * HUMAN-DESIGNED LOGIC
 * @param {string} text - Input text
 * @param {string} category - Classification category
 * @returns {string} Extracted intent
 */
function extractIntent(text, category) {
    const sentences = extractSentences(text);

    if (sentences.length === 0) {
        return 'Unable to determine clear intent from input';
    }

    // Look for intent indicators (human-designed patterns)
    const intentPatterns = [
        /(?:i want to|i need to|we need to|should|must|require)\s+(.+)/i,
        /(?:create|build|develop|design|implement)\s+(.+)/i,
        /(?:the goal is to|the purpose is to|this is for)\s+(.+)/i
    ];

    for (const sentence of sentences) {
        for (const pattern of intentPatterns) {
            const match = sentence.match(pattern);
            if (match && match[1]) {
                return match[1].trim();
            }
        }
    }

    // Fallback: use first meaningful sentence
    const meaningfulSentence = sentences.find(s => s.split(/\s+/).length > 5);
    if (meaningfulSentence) {
        return meaningfulSentence;
    }

    // Last resort: use category-based generic intent
    const categoryIntents = {
        product_design: 'Design a user interface or user experience',
        feature_request: 'Implement a new feature or functionality',
        technical_specification: 'Develop a technical solution or system'
    };

    return categoryIntents[category] || 'Process and refine the provided input';
}

/**
 * Extract functional requirements from text
 * HUMAN-DESIGNED LOGIC: Pattern matching for requirement indicators
 * @param {string} text - Input text
 * @returns {Array<string>} List of functional requirements
 */
function extractFunctionalRequirements(text) {
    const requirements = [];
    const sentences = extractSentences(text);

    // Requirement indicator patterns
    const requirementPatterns = [
        /(?:must|should|need to|required to|has to)\s+(.+)/i,
        /(?:user can|user should|allow user to|enable user to)\s+(.+)/i,
        /(?:feature|functionality|capability|ability)\s+(?:to|for)\s+(.+)/i,
        /(?:include|support|provide|offer)\s+(.+)/i
    ];

    for (const sentence of sentences) {
        for (const pattern of requirementPatterns) {
            const match = sentence.match(pattern);
            if (match && match[1] && match[1].length > 10) {
                requirements.push(match[1].trim());
            }
        }
    }

    // If no explicit requirements found, extract from key sentences
    if (requirements.length === 0) {
        const meaningfulSentences = sentences
            .filter(s => s.split(/\s+/).length > 7)
            .slice(0, 3);

        requirements.push(...meaningfulSentences);
    }

    // Ensure at least one requirement
    if (requirements.length === 0) {
        requirements.push('Process the input according to the stated intent');
    }

    return requirements;
}

/**
 * Extract technical constraints from text
 * HUMAN-DESIGNED LOGIC: Keyword-based extraction
 * @param {string} text - Input text
 * @returns {Object} Technical constraints
 */
function extractTechnicalConstraints(text) {
    const constraints = {};
    const lowerText = text.toLowerCase();

    // Technology mentions
    const techKeywords = ['react', 'vue', 'angular', 'node', 'python', 'java', 'api', 'rest', 'graphql'];
    const foundTech = techKeywords.filter(tech => lowerText.includes(tech));
    if (foundTech.length > 0) {
        constraints.technologies = foundTech;
    }

    // Performance constraints
    if (lowerText.includes('performance') || lowerText.includes('fast') || lowerText.includes('speed')) {
        constraints.performance = 'High performance required';
    }

    // Platform constraints
    const platforms = ['web', 'mobile', 'ios', 'android', 'desktop'];
    const foundPlatforms = platforms.filter(p => lowerText.includes(p));
    if (foundPlatforms.length > 0) {
        constraints.platforms = foundPlatforms;
    }

    // Scalability
    if (lowerText.includes('scalable') || lowerText.includes('scale')) {
        constraints.scalability = 'Must be scalable';
    }

    // Security
    if (lowerText.includes('secure') || lowerText.includes('security') || lowerText.includes('authentication')) {
        constraints.security = 'Security requirements specified';
    }

    return constraints;
}

/**
 * Generate assumptions for missing information
 * HUMAN-DESIGNED LOGIC
 * @param {string} text - Input text
 * @param {string} category - Classification category
 * @returns {Array<string>} List of assumptions
 */
function generateAssumptions(text, category) {
    const assumptions = [];
    const lowerText = text.toLowerCase();

    // Check for missing common elements
    if (!lowerText.includes('user') && !lowerText.includes('customer')) {
        assumptions.push('Target users/audience not specified');
    }

    if (!lowerText.includes('timeline') && !lowerText.includes('deadline')) {
        assumptions.push('No timeline or deadline specified');
    }

    if (!lowerText.includes('budget') && !lowerText.includes('cost')) {
        assumptions.push('Budget constraints not mentioned');
    }

    if (category === 'technical_specification') {
        if (!lowerText.includes('database') && !lowerText.includes('storage')) {
            assumptions.push('Data storage requirements not specified');
        }
    }

    if (category === 'product_design') {
        if (!lowerText.includes('color') && !lowerText.includes('style')) {
            assumptions.push('Visual style preferences not specified');
        }
    }

    return assumptions;
}

/**
 * Determine expected output based on category and text
 * HUMAN-DESIGNED LOGIC
 * @param {string} text - Input text
 * @param {string} category - Classification category
 * @returns {Object} Expected output specification
 */
function determineExpectedOutput(text, category) {
    const guidance = getCategoryGuidance(category);

    return {
        type: guidance.expectedOutputType,
        format: guidance.expectedOutputFormat
    };
}

/**
 * Calculate overall confidence score
 * HUMAN-DESIGNED LOGIC: Combines multiple factors
 * @param {string} text - Input text
 * @param {Object} classification - Classification result
 * @param {Array} requirements - Extracted requirements
 * @returns {number} Confidence score (0-1)
 */
function calculateConfidenceScore(text, classification, requirements) {
    let score = 0;

    // Text quality (0-0.3)
    const textQuality = calculateTextQuality(text);
    score += textQuality * 0.3;

    // Classification confidence (0-0.4)
    score += classification.confidence * 0.4;

    // Requirements quality (0-0.3)
    const reqScore = Math.min(requirements.length / 3, 1.0);
    score += reqScore * 0.3;

    return Math.min(Math.max(score, 0), 1.0);
}

/**
 * Generate a concise summary
 * HUMAN-DESIGNED LOGIC
 * @param {string} intent - Extracted intent
 * @param {string} category - Classification category
 * @returns {string} Summary (max 200 chars)
 */
function generateSummary(intent, category) {
    const categoryLabels = {
        product_design: 'Design request',
        feature_request: 'Feature request',
        technical_specification: 'Technical spec',
        invalid: 'Invalid input'
    };

    const label = categoryLabels[category] || 'Request';
    const truncatedIntent = intent.length > 150 ? intent.substring(0, 147) + '...' : intent;

    return `${label}: ${truncatedIntent}`;
}

/**
 * Main refinement function
 * Orchestrates all extraction and structuring logic
 * @param {string} normalizedText - Normalized input text
 * @param {Array<string>} inputSources - Types of input sources
 * @returns {Object} Refined prompt structure
 */
function refinePrompt(normalizedText, inputSources) {
    // Step 1: Classify the input
    const classification = classifyInput(normalizedText);

    // Step 2: Reject invalid inputs
    if (classification.category === config.categories.INVALID) {
        throw new AppError(
            'Input is invalid or irrelevant',
            ErrorCodes.INVALID_PROMPT,
            400,
            { reason: classification.reason }
        );
    }

    // Step 3: Extract structured information
    const intent = extractIntent(normalizedText, classification.category);
    const functionalRequirements = extractFunctionalRequirements(normalizedText);
    const technicalConstraints = extractTechnicalConstraints(normalizedText);
    const assumptions = generateAssumptions(normalizedText, classification.category);
    const expectedOutput = determineExpectedOutput(normalizedText, classification.category);

    // Step 4: Calculate confidence
    const confidenceScore = calculateConfidenceScore(
        normalizedText,
        classification,
        functionalRequirements
    );

    // Step 5: Generate summary
    const summary = generateSummary(intent, classification.category);

    // Step 6: Construct refined prompt
    const refinedPrompt = {
        prompt_id: generatePromptId(),
        summary,
        intent,
        input_sources: inputSources,
        functional_requirements: functionalRequirements,
        technical_constraints: technicalConstraints,
        assumptions,
        expected_output: expectedOutput,
        confidence_score: confidenceScore,
        category: classification.category
    };

    return refinedPrompt;
}

module.exports = {
    refinePrompt,
    extractIntent,
    extractFunctionalRequirements,
    extractTechnicalConstraints,
    generateAssumptions,
    determineExpectedOutput,
    calculateConfidenceScore
};
