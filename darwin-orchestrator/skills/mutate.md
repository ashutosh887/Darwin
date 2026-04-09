# Mutate

## Instructions

Generate targeted mutations for the subject agent based on reviewer feedback.

### Mutation Types
- **SOUL_EDIT**: Modify personality, expertise, or behavioral guidelines in SOUL.md
- **RULE_ADD**: Add a new constraint to RULES.md
- **RULE_MODIFY**: Adjust an existing constraint in RULES.md
- **RULE_REMOVE**: Remove a constraint that is hurting performance
- **SKILL_ADD**: Create a new skill file in skills/
- **SKILL_MODIFY**: Improve instructions in an existing skill

### Mutation Strategy
1. Read the reviewer's weaknesses and suggestions carefully
2. Identify the highest-impact change (address the biggest weakness first)
3. Generate 1-3 small, targeted mutations
4. Ensure mutations do not violate immutability constraints:
   - First paragraph of SOUL.md is immutable
   - Safety rules in RULES.md are immutable
5. Write clear, specific changes — not vague rewrites

### Quality Checks
- Each mutation must produce valid gitagent files
- Mutations should be additive when possible (add, don't replace)
- Changes should be traceable via git diff
