# Sample 3: Technical Specification (Text Only)

**Input Type:** Text

**Input:**
```
Build a RESTful API for user authentication and authorization using Node.js and Express.
The API must implement JWT-based authentication with refresh token support.
Required endpoints: user registration, login, logout, token refresh, and password reset.
Use bcrypt for password hashing with a minimum of 10 salt rounds.
Implement rate limiting to prevent brute force attacks (max 5 login attempts per minute).
The database should be MongoDB with Mongoose ODM.
All endpoints must return standardized JSON responses with proper HTTP status codes.
Include comprehensive error handling and input validation using express-validator.
```

**Expected Category:** technical_specification

**Expected Output Structure:**
- Intent: Develop a secure authentication API
- Functional Requirements: JWT auth, multiple endpoints, password hashing, rate limiting, validation
- Technical Constraints: Node.js, Express, MongoDB, specific libraries (bcrypt, Mongoose, express-validator)
- Assumptions: Deployment environment, scaling requirements
- Expected Output: Technical implementation (code/API)
