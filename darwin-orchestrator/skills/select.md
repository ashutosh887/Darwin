# Select

## Instructions

Implement natural selection logic to decide which mutations survive.

### Selection Criteria
1. **Fitness Improvement**: The mutated agent's average score must be strictly higher than the previous generation's score
2. **Validation**: The mutated agent must pass structural validation
3. **Consistency**: The mutation must not cause regression on any individual test case by more than 10 points

### Selection Process
1. Compare mutated agent's average fitness score to previous generation
2. If improved → recommend MERGE (mutation survives)
3. If equal or worse → recommend DISCARD (mutation goes extinct)
4. If improved overall but regressed on specific tests → flag for review

### Edge Cases
- If 3 consecutive generations show no improvement → widen mutation scope
- If 5 consecutive generations show no improvement → stop evolution
- If a mutation improves one test dramatically but hurts others → discard it
