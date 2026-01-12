/**
 * Configuration settings for the Multi-Modal Prompt Refinement System
 */

module.exports = {
  // Server configuration
  port: process.env.PORT || 3000,
  
  // File upload configuration
  upload: {
    maxFileSize: 10 * 1024 * 1024, // 10MB
    allowedImageTypes: ['image/png', 'image/jpeg', 'image/jpg'],
    allowedDocumentTypes: ['application/pdf', 'application/vnd.openxmlformats-officedocument.wordprocessingml.document'],
    uploadDir: './uploads'
  },
  
  // Input classification categories
  categories: {
    PRODUCT_DESIGN: 'product_design',
    FEATURE_REQUEST: 'feature_request',
    TECHNICAL_SPEC: 'technical_specification',
    INVALID: 'invalid'
  },
  
  // Validation rules
  validation: {
    minIntentLength: 10,
    minRequirements: 1,
    confidenceThreshold: 0.3
  }
};
