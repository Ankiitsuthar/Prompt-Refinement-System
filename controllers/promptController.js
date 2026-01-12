/**
 * Prompt Controller
 * Handles HTTP requests and orchestrates the refinement process
 */

const { parseMultiModalInput } = require('../services/inputParser');
const { refinePrompt } = require('../services/refinementEngine');
const { validateInput, validateRefinedPrompt } = require('../validators/promptValidator');
const { AppError } = require('../utils/errorHandler');

/**
 * Health check endpoint
 */
async function healthCheck(req, res) {
    res.json({
        success: true,
        message: 'Multi-Modal Prompt Refinement System is running',
        timestamp: new Date().toISOString()
    });
}

/**
 * Main prompt refinement endpoint
 * POST /api/refine
 */
async function refinePromptHandler(req, res, next) {
    try {
        const { text } = req.body;
        const files = req.files || [];

        console.log(`\n=== New Refinement Request ===`);
        console.log(`Text input: ${text ? 'Yes' : 'No'}`);
        console.log(`Files: ${files.length}`);

        // Step 1: Validate input
        validateInput(text, files);

        // Step 2: Parse multi-modal inputs
        console.log('Parsing multi-modal inputs...');
        const { normalizedText, inputSources } = await parseMultiModalInput(text, files);

        console.log(`Normalized text length: ${normalizedText.length} characters`);
        console.log(`Input sources: ${inputSources.join(', ')}`);

        // Step 3: Refine the prompt
        console.log('Refining prompt...');
        const refinedPrompt = refinePrompt(normalizedText, inputSources);

        // Step 4: Validate the refined prompt
        console.log('Validating refined prompt...');
        const validatedPrompt = validateRefinedPrompt(refinedPrompt);

        console.log(`Refinement complete. Category: ${validatedPrompt.category}, Confidence: ${validatedPrompt.confidence_score.toFixed(2)}`);
        console.log(`=== Request Complete ===\n`);

        // Step 5: Return success response
        res.json({
            success: true,
            data: validatedPrompt
        });

    } catch (error) {
        next(error);
    }
}

module.exports = {
    healthCheck,
    refinePromptHandler
};
