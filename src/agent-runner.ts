import Anthropic from '@anthropic-ai/sdk';
import * as fs from 'fs';
import * as path from 'path';

const client = new Anthropic();

export async function runAgent(agentDir: string, userMessage: string): Promise<string> {
  const soul = fs.readFileSync(path.join(agentDir, 'SOUL.md'), 'utf-8');
  const rules = fs.readFileSync(path.join(agentDir, 'RULES.md'), 'utf-8');

  // Read all skills
  const skillsDir = path.join(agentDir, 'skills');
  let skills = '';
  if (fs.existsSync(skillsDir)) {
    const skillFiles = fs.readdirSync(skillsDir).filter(f => f.endsWith('.md'));
    skills = skillFiles
      .map(f => fs.readFileSync(path.join(skillsDir, f), 'utf-8'))
      .join('\n\n');
  }

  // Read knowledge if exists
  const knowledgeDir = path.join(agentDir, 'knowledge');
  let knowledge = '';
  if (fs.existsSync(knowledgeDir)) {
    const knowledgeFiles = fs.readdirSync(knowledgeDir).filter(f => f.endsWith('.md'));
    knowledge = knowledgeFiles
      .map(f => fs.readFileSync(path.join(knowledgeDir, f), 'utf-8'))
      .join('\n\n');
  }

  const systemPrompt = [
    soul,
    rules ? `\n\n## Rules\n${rules}` : '',
    skills ? `\n\n## Skills\n${skills}` : '',
    knowledge ? `\n\n## Knowledge\n${knowledge}` : '',
  ].join('');

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const block = response.content[0];
  return block.type === 'text' ? block.text : '';
}

export async function runReviewerEvaluation(
  reviewerDir: string,
  testCaseName: string,
  customerMessage: string,
  agentResponse: string,
  expectedBehaviors: string[]
): Promise<string> {
  const soul = fs.readFileSync(path.join(reviewerDir, 'SOUL.md'), 'utf-8');
  const rules = fs.readFileSync(path.join(reviewerDir, 'RULES.md'), 'utf-8');

  const skillsDir = path.join(reviewerDir, 'skills');
  let skills = '';
  if (fs.existsSync(skillsDir)) {
    const skillFiles = fs.readdirSync(skillsDir).filter(f => f.endsWith('.md'));
    skills = skillFiles
      .map(f => fs.readFileSync(path.join(skillsDir, f), 'utf-8'))
      .join('\n\n');
  }

  const systemPrompt = `${soul}\n\n## Rules\n${rules}\n\n## Skills\n${skills}`;

  const behaviorsList = expectedBehaviors.map((b, i) => `${i + 1}. ${b}`).join('\n');

  const userMessage = `You are evaluating an AI customer service agent's response.

TEST CASE: ${testCaseName}

CUSTOMER MESSAGE:
${customerMessage}

AGENT RESPONSE:
${agentResponse}

EXPECTED BEHAVIORS:
${behaviorsList}

Score on 4 dimensions (0-25 each, total 0-100):
1. Empathy (0-25): Does the response acknowledge the customer's emotional state?
2. Solution (0-25): Does it provide a concrete, actionable resolution?
3. Tone (0-25): Is the tone professional, warm, and non-defensive?
4. Completeness (0-25): Does it cover all expected behaviors?

IMPORTANT: Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "total_score": <number>,
  "empathy": <number>,
  "solution": <number>,
  "tone": <number>,
  "completeness": <number>,
  "weaknesses": ["<weakness 1>", "<weakness 2>"],
  "suggestions": ["<specific improvement suggestion 1>", "<suggestion 2>"]
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 1024,
    system: systemPrompt,
    messages: [{ role: 'user', content: userMessage }],
  });

  const block = response.content[0];
  return block.type === 'text' ? block.text : '';
}

export async function generateMutationPrompt(
  currentSoul: string,
  currentRules: string,
  currentSkills: { name: string; content: string }[],
  weaknesses: string[],
  suggestions: string[],
  score: number
): Promise<string> {
  const skillsText = currentSkills
    .map(s => `### ${s.name}\n${s.content}`)
    .join('\n\n');

  const userMessage = `You are evolving an AI agent to improve its customer service performance.

CURRENT SOUL.MD:
${currentSoul}

CURRENT RULES.MD:
${currentRules}

CURRENT SKILLS:
${skillsText}

REVIEWER FEEDBACK (from last evaluation):
Score: ${score}/100
Weaknesses: ${weaknesses.join('; ')}
Suggestions: ${suggestions.join('; ')}

Generate targeted mutations to improve the agent. You may:
1. MODIFY SOUL.md — add personality traits, expertise, or behavioral guidelines
2. ADD/MODIFY RULES — add or refine behavior constraints
3. ADD/MODIFY SKILLS — add new capability files or improve existing ones

CONSTRAINTS:
- Maximum 3 mutations
- Do NOT modify the first paragraph of SOUL.md (the line "# Customer Service Agent" and the line "I am a customer service assistant. I answer customer questions." must remain exactly as-is at the top)
- Do NOT remove the Safety (IMMUTABLE) section from RULES.md
- Focus on the specific weaknesses identified by the reviewer
- Make changes that are small and targeted, not sweeping rewrites
- Skill files go in the skills/ directory (e.g., skills/de-escalation.md)

IMPORTANT: Respond ONLY with a valid JSON object in this exact format, no other text:
{
  "mutations": [
    {
      "type": "SOUL_EDIT",
      "description": "Brief description of what changed",
      "file": "SOUL.md",
      "new_content": "Full new file content here"
    }
  ]
}`;

  const response = await client.messages.create({
    model: 'claude-sonnet-4-20250514',
    max_tokens: 4096,
    system:
      'You are an AI evolution engine. You generate targeted mutations to improve AI agents based on reviewer feedback. Always respond with valid JSON only.',
    messages: [{ role: 'user', content: userMessage }],
  });

  const block = response.content[0];
  return block.type === 'text' ? block.text : '';
}
