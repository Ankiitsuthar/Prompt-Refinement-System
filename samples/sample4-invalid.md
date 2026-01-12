# Sample 4: Invalid Input (Text Only)

**Input Type:** Text

**Input:**
```
Hello
```

**Expected Category:** invalid

**Expected Behavior:** 
- Should be rejected with error code INVALID_PROMPT
- Reason: Input is too short and irrelevant
- HTTP Status: 400
- Error message should clearly explain why the input was rejected
