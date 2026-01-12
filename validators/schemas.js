/**
 * JSON Schema definitions for prompt validation
 */

/**
 * Schema for refined prompt output
 */
const refinedPromptSchema = {
    type: 'object',
    required: ['prompt_id', 'summary', 'intent', 'input_sources', 'functional_requirements', 'expected_output', 'confidence_score'],
    properties: {
        prompt_id: {
            type: 'string',
            minLength: 1
        },
        summary: {
            type: 'string',
            minLength: 10,
            maxLength: 200
        },
        intent: {
            type: 'string',
            minLength: 10
        },
        input_sources: {
            type: 'array',
            items: {
                type: 'string',
                enum: ['text', 'image', 'document']
            },
            minItems: 1
        },
        functional_requirements: {
            type: 'array',
            items: {
                type: 'string',
                minLength: 5
            },
            minItems: 1
        },
        technical_constraints: {
            type: 'object',
            additionalProperties: true
        },
        assumptions: {
            type: 'array',
            items: {
                type: 'string'
            }
        },
        expected_output: {
            type: 'object',
            required: ['type', 'format'],
            properties: {
                type: {
                    type: 'string',
                    minLength: 1
                },
                format: {
                    type: 'string',
                    minLength: 1
                }
            }
        },
        confidence_score: {
            type: 'number',
            minimum: 0,
            maximum: 1
        },
        category: {
            type: 'string',
            enum: ['product_design', 'feature_request', 'technical_specification', 'invalid']
        }
    },
    additionalProperties: false
};

module.exports = {
    refinedPromptSchema
};
