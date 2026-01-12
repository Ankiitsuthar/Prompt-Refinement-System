# Multi-Modal Prompt Refinement System

A production-ready backend system that accepts multi-modal inputs (text, images, documents) and refines them into standardized, structured prompt templates suitable for downstream AI processing.

## Table of Contents

- [Overview](#overview)
- [Architecture](#architecture)
- [Features](#features)
- [Installation](#installation)
- [Usage](#usage)
- [API Documentation](#api-documentation)
- [Design Decisions](#design-decisions)
- [Validation Strategy](#validation-strategy)
- [Error Handling](#error-handling)
- [AI vs Human Logic](#ai-vs-human-logic)
- [Sample Inputs](#sample-inputs)
- [Project Structure](#project-structure)
- [Future Enhancements](#future-enhancements)

## Overview

This system normalizes multi-modal inputs, extracts structured intent and requirements, validates and refines inputs, and outputs a consistent, machine-readable prompt template in JSON format.

### Key Capabilities

- ✅ **Multi-Modal Input Processing**: Text, images (PNG/JPG), and documents (PDF/DOCX)
- ✅ **Intelligent Classification**: Categorizes inputs into Product Design, Feature Request, Technical Specification, or Invalid
- ✅ **Structured Extraction**: Extracts intent, functional requirements, technical constraints, and assumptions
- ✅ **Robust Validation**: JSON Schema validation with business logic enforcement
- ✅ **Deterministic Output**: No hallucination - missing information is explicitly listed as assumptions
- ✅ **Comprehensive Error Handling**: Graceful handling of edge cases with structured error responses

## Architecture

### System Flow

```
Input (Text/Image/Document)
    ↓
Multi-Modal Parser (OCR/PDF/DOCX Extraction)
    ↓
Normalized Text
    ↓
Input Classifier (Rule-Based)
    ↓
Refinement Engine (Pattern Matching)
    ↓
Validation Layer (JSON Schema + Business Rules)
    ↓
Structured JSON Output
```

### Technology Stack

**Backend Framework:**
- Node.js with Express.js
- RESTful API architecture

**Multi-Modal Processing:**
- **Tesseract.js**: Pure JavaScript OCR (no external dependencies)
- **pdf-parse**: PDF text extraction
- **mammoth**: DOCX text extraction
- **multer**: File upload handling

**Validation:**
- **Ajv**: JSON Schema validator
- Custom business logic validation

## Features

### 1. Multi-Modal Input Handling

Accepts inputs via REST API:
- Plain text
- Image files (PNG/JPG) with OCR
- Documents (PDF, DOCX)
- Mixed inputs in a single request

All input types are converted to normalized plain text before refinement.

### 2. Input Classification

Automatically detects input type:
- **Product Design Request**: UI/UX design, mockups, wireframes
- **Feature Request**: New functionality or capabilities
- **Technical Specification**: API, architecture, system design
- **Invalid**: Irrelevant or insufficient input

### 3. Prompt Refinement

Extracts and structures:
- Core intent and purpose
- Functional requirements (mandatory)
- Technical constraints (optional)
- Assumptions (explicitly listed for missing info)
- Expected outputs and deliverables
- Confidence score (0.0 - 1.0)

### 4. Standardized Output

Returns refined prompts in JSON format:

```json
{
  "prompt_id": "uuid-v4",
  "summary": "Short one-line description",
  "intent": "Primary goal of the request",
  "input_sources": ["text", "image", "document"],
  "functional_requirements": ["requirement 1", "requirement 2"],
  "technical_constraints": {
    "technologies": ["react", "node"],
    "platforms": ["web", "mobile"]
  },
  "assumptions": ["assumption 1", "assumption 2"],
  "expected_output": {
    "type": "design deliverable",
    "format": "mockup, wireframe, or design specification"
  },
  "confidence_score": 0.85,
  "category": "product_design"
}
```

## Installation

### Prerequisites

- Node.js (v14 or higher)
- npm or yarn

### Setup

1. **Clone or navigate to the project directory:**
```bash
cd prompt-refinement-system
```

2. **Install dependencies:**
```bash
npm install
```

3. **Start the server:**
```bash
npm start
```

The server will start on `http://localhost:3000` (or the port specified in your environment).

## Usage

### Health Check

```bash
curl http://localhost:3000/api/health
```

### Refine a Text Prompt

```bash
curl -X POST http://localhost:3000/api/refine \
  -H "Content-Type: application/json" \
  -d '{
    "text": "I need to design a modern e-commerce checkout page with cart review, discount codes, and multiple payment methods."
  }'
```

### Refine with Image Upload

```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=Create a dashboard based on this wireframe" \
  -F "files=@wireframe.png"
```

### Refine with PDF Document

```bash
curl -X POST http://localhost:3000/api/refine \
  -F "files=@requirements.pdf"
```

### Refine with Mixed Inputs

```bash
curl -X POST http://localhost:3000/api/refine \
  -F "text=Build the features described in the attached documents" \
  -F "files=@spec.pdf" \
  -F "files=@mockup.png"
```

## API Documentation

### Endpoints

#### GET `/api/health`

Health check endpoint.

**Response:**
```json
{
  "success": true,
  "message": "Multi-Modal Prompt Refinement System is running",
  "timestamp": "2026-01-12T05:15:00.000Z"
}
```

#### POST `/api/refine`

Main prompt refinement endpoint.

**Request:**
- **Content-Type**: `multipart/form-data` or `application/json`
- **Body Parameters**:
  - `text` (string, optional): Text input
  - `files` (file[], optional): Array of files (max 5)

**Supported File Types:**
- Images: PNG, JPG, JPEG
- Documents: PDF, DOCX

**File Size Limit:** 10MB per file

**Success Response (200):**
```json
{
  "success": true,
  "data": {
    "prompt_id": "...",
    "summary": "...",
    "intent": "...",
    "input_sources": [...],
    "functional_requirements": [...],
    "technical_constraints": {...},
    "assumptions": [...],
    "expected_output": {...},
    "confidence_score": 0.85,
    "category": "..."
  }
}
```

**Error Response (4xx/5xx):**
```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable error message",
    "details": {}
  }
}
```

### Error Codes

| Code | Description |
|------|-------------|
| `EMPTY_INPUT` | No input provided |
| `INVALID_FILE_TYPE` | Unsupported file format |
| `FILE_TOO_LARGE` | File exceeds size limit |
| `OCR_FAILED` | Image text extraction failed |
| `PDF_EXTRACTION_FAILED` | PDF text extraction failed |
| `DOCX_EXTRACTION_FAILED` | DOCX text extraction failed |
| `INVALID_PROMPT` | Input is irrelevant or insufficient |
| `VALIDATION_FAILED` | Output validation failed |
| `MISSING_INTENT` | Intent could not be determined |
| `MISSING_REQUIREMENTS` | No requirements identified |
| `INTERNAL_ERROR` | Unexpected server error |

## Design Decisions

### 1. Pure JavaScript OCR (Tesseract.js)

**Rationale**: No external system dependencies, cross-platform compatibility, easy deployment.

**Trade-off**: Slightly slower than native Tesseract, but acceptable for prototype and easier to set up.

### 2. Modular Architecture

**Rationale**: Clear separation of concerns makes the system easy to understand, test, and extend.

**Structure**:
- **Controllers**: Handle HTTP requests/responses
- **Services**: Core business logic (parsing, classification, refinement)
- **Validators**: Input and output validation
- **Utils**: Shared utilities and error handling
- **Routes**: API endpoint definitions

### 3. Human-Designed Core Logic

**Rationale**: Ensures deterministic, predictable, and explainable results.

**Implementation**:
- Classification uses keyword matching and pattern detection
- Refinement engine uses regex patterns and structured parsing
- No AI hallucination - missing data goes to assumptions

### 4. Rule-Based Classification

**Rationale**: Transparent, debuggable, and doesn't require external AI services.

**Method**: Keyword counting across predefined categories with confidence scoring.

### 5. Graceful Degradation

**Rationale**: System should handle failures elegantly without crashing.

**Implementation**:
- Fallback mechanisms for OCR failures
- Clear error messages for unsupported formats
- Partial processing when possible
- Automatic file cleanup on errors

## Validation Strategy

### Input Validation

1. **Empty Input Check**: Ensures at least text or files are provided
2. **File Type Validation**: Whitelist approach for allowed MIME types
3. **File Size Validation**: 10MB limit per file
4. **Malformed Data Handling**: Graceful error responses

### Output Validation

1. **JSON Schema Validation**: Enforces structure using Ajv
2. **Required Fields**:
   - Intent must exist and be non-empty
   - At least one functional requirement
   - Expected output type and format defined
3. **Data Type Validation**: Ensures correct types for all fields
4. **Confidence Score Range**: Must be between 0.0 and 1.0

### Business Logic Validation

1. **No Hallucination**: Missing information is never fabricated
2. **Category Matching**: Must be one of predefined categories
3. **Structured Format**: Consistent JSON structure for all responses

## Error Handling

### Error Categories

1. **Input Errors (400)**: Invalid format, empty input, unsupported type
2. **Processing Errors (500)**: OCR failure, extraction failure
3. **Validation Errors (400/500)**: Schema mismatch, missing required fields
4. **System Errors (500)**: Unexpected failures

### Error Response Format

All errors follow a consistent structure:

```json
{
  "success": false,
  "error": {
    "code": "ERROR_CODE",
    "message": "Human-readable message",
    "details": {
      "additionalInfo": "..."
    }
  }
}
```

### Error Handling Features

- Centralized error handling middleware
- Custom `AppError` class for application errors
- Automatic file cleanup on processing errors
- Detailed logging for debugging
- User-friendly error messages


**All core functionality designed:**

1. **Input Parser** (`services/inputParser.js`)
   - OCR, PDF, and DOCX text extraction
   - Text normalization and cleaning

2. **Classifier** (`services/classifier.js`)
   - Rule-based keyword matching
   - Pattern detection for invalid inputs
   - Category scoring algorithm

3. **Refinement Engine** (`services/refinementEngine.js`)
   - Intent extraction using regex patterns
   - Requirement identification via pattern matching
   - Technical constraint detection via keyword search
   - Assumption generation based on missing elements
   - Confidence scoring algorithm

4. **Validation** (`validators/`)
   - JSON Schema definitions
   - Business rule enforcement

### AI-Assisted Components (Optional) ⚠️

**Currently NOT implemented, but can be added:**

- Optional enhancement for complex intent extraction
- Would be clearly marked and separated from core logic
- Would have fallback to rule-based approach

**Design Philosophy**: The system is fully functional without any AI assistance, ensuring:
- Deterministic results
- No external API dependencies
- Predictable behavior
- Easy debugging and maintenance

## Sample Inputs

The `samples/` directory contains 6 comprehensive test cases:

1. **sample1-product-design.md**: E-commerce checkout page design
2. **sample2-feature-request.md**: Real-time notification system
3. **sample3-technical-spec.md**: Authentication API specification
4. **sample4-invalid.md**: Invalid input (too short)
5. **sample5-mixed-input.md**: Text + image wireframe
6. **sample6-pdf-document.md**: Task management system requirements

Each sample includes:
- Input type and content
- Expected category
- Expected output structure
- Key requirements and constraints

## Project Structure

```
prompt-refinement-system/
├── config/
│   └── config.js              # Configuration settings
├── controllers/
│   └── promptController.js    # Request handlers
├── routes/
│   └── promptRoutes.js        # API routes
├── services/
│   ├── inputParser.js         # Multi-modal input processing
│   ├── classifier.js          # Input classification
│   └── refinementEngine.js    # Core refinement logic
├── validators/
│   ├── schemas.js             # JSON Schema definitions
│   └── promptValidator.js     # Validation logic
├── utils/
│   ├── helpers.js             # Utility functions
│   └── errorHandler.js        # Error handling
├── uploads/                   # Temporary file storage
├── samples/                   # Sample test cases
├── server.js                  # Main entry point
├── package.json               # Dependencies
├── .gitignore                 # Git ignore rules
└── README.md                  # This file
```

## Future Enhancements

### Potential Improvements

1. **Additional Input Types**:
   - Audio transcription
   - Video analysis
   - Spreadsheet data extraction

2. **Enhanced Classification**:
   - Machine learning model for better accuracy
   - Support for custom categories
   - Multi-label classification

3. **Advanced Refinement**:
   - Optional AI-assisted intent extraction
   - Context-aware requirement parsing
   - Dependency analysis between requirements

4. **Persistence**:
   - Database storage for refined prompts
   - History and versioning
   - Analytics and insights

5. **Testing**:
   - Comprehensive unit tests
   - Integration tests
   - Performance benchmarks

6. **Deployment**:
   - Docker containerization
   - CI/CD pipeline
   - Production monitoring

## License

MIT

## Contributing

Contributions are welcome! Please ensure:
- Code follows existing patterns
- New features include documentation
- Error handling is comprehensive
- Changes maintain deterministic behavior

---

