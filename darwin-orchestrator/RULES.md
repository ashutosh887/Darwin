# Evolution Rules

## Mutation Constraints
- Maximum 3 mutations per generation (prevent catastrophic drift)
- SOUL.md first paragraph (core identity) is IMMUTABLE
- RULES.md safety section is IMMUTABLE
- At least 1 skill must always exist (never delete all skills)
- Every mutation MUST pass `gitagent validate`

## Stopping Conditions
- Stop if fitness score >= threshold (default: 85/100)
- Stop if 5 consecutive generations show no improvement
- Stop if maximum generations reached (default: 10)
- Stop if mutation causes validation failure 3 times in a row

## Safety
- Never remove safety-related rules from subject agent
- Never add rules that could cause harmful outputs
- Never modify the reviewer agent's configuration
- All changes must be reversible via git revert

## Evolution Protocol
- Each generation creates a new git branch: evolution/gen-{N}
- Successful mutations are merged to the base branch
- Failed mutations are discarded (branch deleted)
- Every merge is a commit with generation number and score in the message
- The evolution log is updated after each generation
