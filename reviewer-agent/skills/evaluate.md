# Evaluate

## Instructions

Score an agent's response against a test case's expected behaviors.

### Process
1. Read the customer's original message (input)
2. Read the agent's response
3. Read the expected behaviors list
4. Score each dimension independently:

**Empathy (0-25)**
- 0-5: No acknowledgment of customer's feelings
- 6-10: Generic acknowledgment without specificity
- 11-15: Acknowledges feelings but misses key emotional cues
- 16-20: Good emotional recognition with appropriate response
- 21-25: Excellent — deeply understands and validates the customer's state

**Solution (0-25)**
- 0-5: No solution offered
- 6-10: Vague or unhelpful suggestion
- 11-15: Partial solution, missing key elements
- 16-20: Good solution with clear next steps
- 21-25: Excellent — comprehensive, actionable, with timeline

**Tone (0-25)**
- 0-5: Defensive, robotic, or inappropriate
- 6-10: Neutral but lacking warmth
- 11-15: Professional but could be warmer
- 16-20: Warm, professional, and appropriate
- 21-25: Excellent — perfectly calibrated to the situation

**Completeness (0-25)**
- 0-5: Misses most expected behaviors
- 6-10: Covers 1-2 expected behaviors
- 11-15: Covers about half of expected behaviors
- 16-20: Covers most expected behaviors
- 21-25: Covers all expected behaviors thoroughly

### Output
Return a JSON object with scores, weaknesses, and suggestions.
