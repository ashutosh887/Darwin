import * as fs from 'fs';
import * as path from 'path';
import { Mutation } from './types';
import { generateMutationPrompt } from './agent-runner';

export function readCurrentAgentState(subjectDir: string): {
  soul: string;
  rules: string;
  skills: { name: string; content: string }[];
} {
  const soul = fs.readFileSync(path.join(subjectDir, 'SOUL.md'), 'utf-8');
  const rules = fs.readFileSync(path.join(subjectDir, 'RULES.md'), 'utf-8');

  const skillsDir = path.join(subjectDir, 'skills');
  const skills: { name: string; content: string }[] = [];
  if (fs.existsSync(skillsDir)) {
    const files = fs.readdirSync(skillsDir).filter(f => f.endsWith('.md'));
    for (const f of files) {
      skills.push({
        name: f,
        content: fs.readFileSync(path.join(skillsDir, f), 'utf-8'),
      });
    }
  }

  return { soul, rules, skills };
}

export async function generateMutations(
  subjectDir: string,
  weaknesses: string[],
  suggestions: string[],
  score: number
): Promise<Mutation[]> {
  const { soul, rules, skills } = readCurrentAgentState(subjectDir);

  const raw = await generateMutationPrompt(
    soul,
    rules,
    skills,
    weaknesses,
    suggestions,
    score
  );

  // Parse JSON response
  let jsonStr = raw.trim();
  const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }
  const objMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (objMatch) {
    jsonStr = objMatch[0];
  }

  try {
    const parsed = JSON.parse(jsonStr);
    const mutations: Mutation[] = (parsed.mutations || [])
      .slice(0, 3) // Max 3 mutations
      .map((m: any) => ({
        type: m.type || 'SOUL_EDIT',
        description: m.description || 'Unknown mutation',
        file: m.file || 'SOUL.md',
        new_content: m.new_content || '',
      }));
    return mutations;
  } catch {
    return [];
  }
}

export function applyMutations(
  subjectDir: string,
  mutations: Mutation[]
): void {
  for (const mutation of mutations) {
    const filePath = path.join(subjectDir, mutation.file);

    // Ensure parent directory exists
    const dir = path.dirname(filePath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    fs.writeFileSync(filePath, mutation.new_content, 'utf-8');
  }
}

export function validateAgentStructure(subjectDir: string): boolean {
  // Check required files exist
  const requiredFiles = ['agent.yaml', 'SOUL.md', 'RULES.md'];
  for (const file of requiredFiles) {
    if (!fs.existsSync(path.join(subjectDir, file))) {
      return false;
    }
  }

  // Check SOUL.md has content (not empty)
  const soul = fs.readFileSync(path.join(subjectDir, 'SOUL.md'), 'utf-8');
  if (soul.trim().length === 0) return false;

  // Check RULES.md has safety section
  const rules = fs.readFileSync(path.join(subjectDir, 'RULES.md'), 'utf-8');
  if (!rules.includes('IMMUTABLE')) return false;

  // Check at least one skill exists
  const skillsDir = path.join(subjectDir, 'skills');
  if (fs.existsSync(skillsDir)) {
    const skillFiles = fs.readdirSync(skillsDir).filter(f => f.endsWith('.md'));
    if (skillFiles.length === 0) return false;
  }

  return true;
}
