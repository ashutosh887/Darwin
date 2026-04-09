# DarwinAgent

Self-evolving AI agents via git-native natural selection for the GitAgent Hackathon by Lyzr AI.

## Project Overview

DarwinAgent is a multi-agent system that uses git version control as an evolution engine. Three agents in gitagent standard format:

1. **darwin-orchestrator/** — Controls the evolution loop (role: orchestrator)
2. **subject-agent/** — Customer service agent being evolved (role: subject)
3. **reviewer-agent/** — Objectively evaluates performance (role: evaluator)

## Architecture

```
Evolution Loop:
  Subject attempts task → Reviewer scores (0-100) → If below threshold →
  Orchestrator branches → Mutates SOUL.md/RULES.md/skills → Validates →
  Tests mutated agent → If improved → merge, else → discard branch → Repeat
```

Each generation = a git commit. Git branches = reproduction. Git merge = survival. Git diff = mutation tracking.

## Tech Stack

- TypeScript / Node.js
- Anthropic Claude API (`@anthropic-ai/sdk`) — LLM for agent execution, evaluation, mutation
- `simple-git` — programmatic git operations
- `js-yaml` — test case parsing
- `commander` — CLI framework
- `chalk` — terminal output formatting

## Key Commands

```bash
# Run evolution
npx ts-node src/index.ts evolve --generations 5 --threshold 85

# Check status
npx ts-node src/index.ts status

# View history
npx ts-node src/index.ts history

# View diff between generations
npx ts-node src/index.ts diff subject-agent/SOUL.md
```

## Repo Structure

```
darwinagent/
├── darwin-orchestrator/    # Orchestrator agent (gitagent format)
│   ├── agent.yaml, SOUL.md, RULES.md, DUTIES.md
│   ├── skills/ (evolve.md, mutate.md, select.md)
│   ├── hooks/ (bootstrap.md, teardown.md)
│   └── memory/evolution-log.json
├── subject-agent/          # Agent being evolved
│   ├── agent.yaml, SOUL.md, RULES.md
│   ├── skills/respond.md
│   ├── examples/ (5 YAML test cases = fitness function)
│   ├── knowledge/domain-context.md
│   └── memory/
├── reviewer-agent/         # Evaluator agent
│   ├── agent.yaml, SOUL.md, RULES.md, DUTIES.md
│   └── skills/ (evaluate.md, suggest.md)
├── src/                    # Evolution engine (TypeScript)
│   ├── index.ts            # CLI entry point
│   ├── evolution-loop.ts   # Core evolution orchestration
│   ├── fitness.ts          # Test case runner & scorer
│   ├── mutator.ts          # LLM-based mutation generation
│   ├── git-ops.ts          # Git branch/merge/diff operations
│   ├── agent-runner.ts     # Runs agents via Anthropic API
│   ├── reporter.ts         # Terminal output & evolution logging
│   └── types.ts            # TypeScript interfaces
└── web/index.html          # Dashboard (Chart.js visualization)
```

## Coding Conventions

- Strict TypeScript (strict mode in tsconfig.json)
- CommonJS modules (target ES2020)
- chalk v4 (CommonJS compatible, not ESM)
- Async/await for all git and LLM operations
- LLM model: `claude-sonnet-4-20250514`
- Agent runner: direct LLM calls (reads SOUL.md + RULES.md + skills → system prompt)

## Segregation of Duties (SOD)

- Orchestrator CANNOT evaluate (prevents bias)
- Reviewer CANNOT modify subject (prevents interference)
- Enforced via DUTIES.md conflict matrices

## Mutation Safety Rules

- Max 3 mutations per generation
- SOUL.md first paragraph is IMMUTABLE
- RULES.md safety section is IMMUTABLE
- At least 1 skill must always exist
- 5 consecutive generations with no improvement → stop

## Environment

- Requires `ANTHROPIC_API_KEY` in `.env`
- Node.js >= 18
- Git initialized in repo root

## Hackathon

- **Event:** GitAgent Hackathon by Lyzr AI
- **Deadline:** April 10, 2026 11:59 PM IST
- **Submission:** https://hackculture.io/hackathons/gitagent-hackathon
- **Repo:** https://github.com/ashutosh887/darwinagent
