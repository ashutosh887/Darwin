# Duties

System-wide segregation of duties for the DarwinAgent evolution system.

## Roles

| Role | Agent | Permissions | Description |
|------|-------|-------------|-------------|
| orchestrator | darwin-orchestrator | create, execute | Controls evolution loop and generates mutations |
| subject | subject-agent | execute | The agent being evolved — executes tasks |
| evaluator | reviewer-agent | review, approve, reject | Objectively scores agent performance |

## Conflict Matrix
- orchestrator <-> evaluator (orchestrator cannot evaluate — prevents bias)
- evaluator <-> subject (evaluator cannot be the subject — prevents self-scoring)

## Handoff Workflows

### Evolution Evaluation
1. Orchestrator sends task output to evaluator
2. Evaluator scores and provides feedback
3. Orchestrator receives score — cannot modify it
4. Approval required: evaluator's score is final

### Mutation Merge
1. Orchestrator generates and applies mutation
2. Subject agent runs all test cases with mutation
3. Evaluator scores mutated agent
4. Orchestrator merges only if score improved

## Isolation Policy
- State isolation: full
- Credential segregation: separate
- Evaluator cannot access subject agent's files directly
- Orchestrator cannot modify evaluator's configuration

## Enforcement
Enforcement mode is **strict**. Violations block the evolution loop.
