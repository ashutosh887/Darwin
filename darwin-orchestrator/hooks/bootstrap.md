# Bootstrap Hook

## on_session_start

Load the current evolution state when the orchestrator starts:

1. Read `memory/evolution-log.json` to get the current generation number and history
2. Check the current git branch to determine if an evolution is in progress
3. Load the subject agent's current SOUL.md and RULES.md for baseline reference
4. Verify all three agents (orchestrator, subject, reviewer) have valid structures
5. Report the current evolution state:
   - Current generation number
   - Last fitness score
   - Number of successful mutations so far
   - Total generations run
