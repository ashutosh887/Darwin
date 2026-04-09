# Teardown Hook

## on_session_end

Save the evolution state when the orchestrator shuts down:

1. Update `memory/evolution-log.json` with any pending generation results
2. If an evolution branch is still checked out, switch back to the base branch
3. Clean up any abandoned evolution branches that were not merged
4. Generate a summary of the evolution session:
   - Generations completed in this session
   - Starting score → ending score
   - Total mutations applied
   - Total mutations discarded
5. Save the summary to the evolution log
