# Evolve

## Instructions

Run the full evolution loop for the subject agent:

1. Load all test cases from the subject agent's examples/ directory
2. Run the subject agent on each test case and capture outputs
3. Send each output to the reviewer agent for evaluation
4. Compute average fitness score across all test cases
5. If score >= threshold, evolution is complete — stop
6. If score < threshold, proceed to mutation:
   a. Create a new git branch: evolution/gen-{N}
   b. Analyze reviewer feedback for improvement directions
   c. Generate targeted mutations (max 3 per generation)
   d. Apply mutations to subject agent's SOUL.md, RULES.md, or skills/
   e. Validate the mutated agent structure
   f. Test the mutated agent on ALL test cases
   g. If score improved → git merge to base branch
   h. If score did not improve → discard the branch
7. Update evolution-log.json with generation results
8. Repeat until threshold met or max generations reached

## Output Format
After each generation, report:
- Generation number
- Fitness score
- Mutations applied (if any)
- Whether the mutation was merged or discarded
