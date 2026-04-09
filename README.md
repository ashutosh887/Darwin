# DarwinAgent

### Self-Evolving AI Agents via Git-Native Natural Selection

> *"Agents that evolve themselves"*

DarwinAgent is a multi-agent system that uses **git version control as an evolution engine** for AI agents. Instead of manually tweaking prompts, DarwinAgent automatically improves agents through a loop inspired by biological natural selection — where every generation is a git commit, every mutation is a branch, and only the fittest survive.

**Built for the [GitAgent Hackathon](https://hackculture.io/hackathons/gitagent-hackathon) by [Lyzr AI](https://www.lyzr.ai/)**

---

## How It Works

```
┌──────────────────────────────────────────────────────────────┐
│                     EVOLUTION LOOP                           │
│                                                              │
│  1. Subject agent attempts task from examples/               │
│  2. Reviewer agent scores output (0-100)                     │
│  3. Score >= threshold? → STOP (evolved!)                    │
│  4. Score < threshold?  → MUTATE:                            │
│     a. git checkout -b evolution/gen-{N}                     │
│     b. Orchestrator mutates SOUL.md / RULES.md / skills/     │
│     c. gitagent validate ✅                                  │
│     d. Test mutated agent on ALL examples                    │
│     e. Score improved? → git merge (survival)                │
│     f. Score worse?    → git branch -D (extinction)          │
│  5. Repeat → agent gets better each generation               │
│                                                              │
└──────────────────────────────────────────────────────────────┘
```

## Architecture

```
DarwinAgent System (3-Agent Composition with SOD)
│
├── darwin-orchestrator/          ← Controls the evolution loop
│   ├── agent.yaml                   Model config, dependencies, delegation
│   ├── SOUL.md                      "I am the evolution controller"
│   ├── RULES.md                     Mutation bounds & safety constraints
│   ├── DUTIES.md                    SOD: orchestrator ≠ evaluator
│   ├── skills/                      evolve, mutate, select
│   ├── hooks/                       bootstrap (load state), teardown (save stats)
│   └── memory/                      evolution-log.json
│
├── subject-agent/                ← The agent being evolved
│   ├── agent.yaml                   Customer service agent config
│   ├── SOUL.md                      ← THIS gets mutated each generation
│   ├── RULES.md                     ← THIS gets mutated each generation
│   ├── skills/                      ← Skills can be added/modified
│   ├── examples/                    5 test cases (fitness function)
│   └── knowledge/                   Domain context (stays constant)
│
└── reviewer-agent/               ← Objective performance evaluator
    ├── agent.yaml                   Evaluator config
    ├── SOUL.md                      "I am ruthlessly honest"
    ├── RULES.md                     Strict scoring standards
    ├── DUTIES.md                    SOD: evaluator ≠ orchestrator
    └── skills/                      evaluate, suggest
```

### Segregation of Duties (SOD)

| Role | Agent | Cannot |
|------|-------|--------|
| Orchestrator | darwin-orchestrator | Evaluate agent performance |
| Subject | subject-agent | Evaluate itself |
| Evaluator | reviewer-agent | Modify subject agent |

Enforced via `DUTIES.md` conflict matrices in each agent.

## Why Git?

Everyone uses git to **store** agent config. DarwinAgent uses git as the **evolution medium**:

| Biology | Git | DarwinAgent |
|---------|-----|-------------|
| DNA | SOUL.md + RULES.md | Agent identity & constraints |
| Reproduction | `git branch` | Create mutation branch |
| Mutation | File modifications | LLM-generated changes to SOUL/RULES/skills |
| Natural Selection | `git merge` / `git branch -D` | Keep improvements, discard regressions |
| Fossil Record | `git log` | Complete evolutionary history |
| Trait Tracing | `git blame` | Which generation introduced each trait |
| De-extinction | `git revert` | Roll back harmful mutations |
| Mutation Tracking | `git diff` | Exact changes between generations |

## Quick Start

### Prerequisites
- Node.js >= 18
- Git
- [Anthropic API key](https://console.anthropic.com)

### Setup

```bash
git clone https://github.com/ashutosh887/darwinagent
cd darwinagent
npm install
```

### Configure

```bash
cp .env.example .env
# Edit .env and set: ANTHROPIC_API_KEY=sk-ant-...
```

### Run Evolution

```bash
# Evolve for 5 generations with threshold 85/100
npx ts-node src/index.ts evolve --generations 5 --threshold 85

# Check evolution status
npx ts-node src/index.ts status

# View evolution history
npx ts-node src/index.ts history

# See SOUL.md diff (how the agent evolved)
npx ts-node src/index.ts diff

# Open visual dashboard
npx ts-node src/index.ts dashboard
```

### View the Evolution

```bash
# Git log shows generation commits
git log --oneline

# See how SOUL.md evolved from gen 1 to now
git diff HEAD~4..HEAD -- subject-agent/SOUL.md

# Trace which generation added a specific trait
git blame subject-agent/SOUL.md
```

## GitAgent Features Used (20+)

| # | Feature | How We Use It |
|---|---------|---------------|
| 1 | `agent.yaml` | Config with model preferences, delegation mode |
| 2 | `SOUL.md` | Mutable identity — evolved each generation |
| 3 | `RULES.md` | Mutable constraints — evolved each generation |
| 4 | `skills/` | Modular capabilities — added/modified during evolution |
| 5 | `examples/` | Test cases = fitness function for natural selection |
| 6 | `knowledge/` | Domain context that stays constant during evolution |
| 7 | `memory/` | Persistent evolution log across generations |
| 8 | `DUTIES.md` | Segregation of Duties enforcement |
| 9 | `hooks/bootstrap.md` | Load evolution state at startup |
| 10 | `hooks/teardown.md` | Save generation stats at shutdown |
| 11 | `gitagent validate` | Quality gate — every mutation must pass |
| 12 | `dependencies` | Multi-agent composition (orchestrator depends on subject + reviewer) |
| 13 | `delegation` | Orchestrator delegates to subject and reviewer agents |
| 14 | Git branching | Each mutation = new branch (`evolution/gen-N`) |
| 15 | Git merging | Successful mutation = merge to main |
| 16 | Git diff | Track what changed between generations |
| 17 | Git revert | Roll back harmful mutations |
| 18 | Git log | Full evolution history with scores |
| 19 | Git blame | Trace which generation introduced each trait |
| 20 | `extends` | Subject agent can extend a base template |

## The Evolution in Action

**Generation 1** (Score: 35/100) — Robotic, unhelpful:
> *"Your order is delayed. Contact us for more information."*

**Generation 5** (Score: 88/100) — Empathetic, solution-oriented:
> *"I completely understand your frustration — waiting 3 weeks with no response is unacceptable, and I sincerely apologize. Here's what I'm going to do right now: I'm processing your full refund immediately, and you'll see it in 3-5 business days. I'm also escalating the shipping issue to our logistics team. I'll personally email you an update within 24 hours. Here's my direct line: support@techflow.com, reference #TF-7829."*

**The Git Diff tells the story:**
```diff
- I am a customer service assistant. I answer customer questions.
-
- ## My Approach
- I respond to what customers ask me.
+ I am a customer service assistant. I answer customer questions.
+
+ ## My Approach
+ I lead every interaction with empathy. Before offering solutions,
+ I acknowledge the customer's emotional state and validate their
+ frustration. I understand that behind every complaint is a person
+ who feels unheard.
+
+ ## Communication Style
+ - I never use defensive language or make excuses
+ - I take ownership of problems, even when they're not my fault
+ - I provide specific timelines, not vague promises
+ - I offer multiple resolution options
```

## Tech Stack

- **Agent Standard:** [gitagent](https://github.com/open-gitagent/gitagent) v0.1.0
- **Runtime:** TypeScript / Node.js
- **LLM:** Anthropic Claude (via `@anthropic-ai/sdk`)
- **Git Operations:** `simple-git`
- **Visualization:** Chart.js + Tailwind CSS
- **Agent Runtime:** [gitclaw](https://github.com/open-gitagent/gitclaw)

## Project Structure

```
darwinagent/
├── darwin-orchestrator/    Orchestrator agent (gitagent format)
├── subject-agent/          Subject agent being evolved
├── reviewer-agent/         Evaluator agent
├── src/                    Evolution engine (TypeScript)
│   ├── index.ts            CLI entry point
│   ├── evolution-loop.ts   Core evolution orchestration
│   ├── fitness.ts          Test case runner & scorer
│   ├── mutator.ts          Mutation generation via LLM
│   ├── git-ops.ts          Git operations
│   ├── agent-runner.ts     Agent execution (reads gitagent files → LLM)
│   ├── reporter.ts         Terminal output & reporting
│   └── types.ts            TypeScript interfaces
└── web/                    Visual evolution dashboard
```

## Validate Agents

```bash
npx @open-gitagent/gitagent validate darwin-orchestrator/
npx @open-gitagent/gitagent validate subject-agent/
npx @open-gitagent/gitagent validate reviewer-agent/
```

## License

MIT

---

<p align="center">
  <b>DarwinAgent</b> — where git branches are reproduction, merges are survival, and diffs are mutation tracking.<br/>
  Natural selection for AI agents. 🧬
</p>
