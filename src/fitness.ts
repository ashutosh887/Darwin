import * as fs from 'fs';
import * as path from 'path';
import * as yaml from 'js-yaml';
import { TestCase, EvaluationResult, TestResult } from './types';
import { runAgent, runReviewerEvaluation } from './agent-runner';

export function loadTestCases(examplesDir: string): TestCase[] {
  const files = fs
    .readdirSync(examplesDir)
    .filter(f => f.endsWith('.yaml') || f.endsWith('.yml'))
    .sort();

  return files.map(f => {
    const content = fs.readFileSync(path.join(examplesDir, f), 'utf-8');
    return yaml.load(content) as TestCase;
  });
}

export function parseEvaluation(raw: string): EvaluationResult {
  // Extract JSON from the response (handle markdown code blocks)
  let jsonStr = raw.trim();
  const jsonMatch = jsonStr.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (jsonMatch) {
    jsonStr = jsonMatch[1].trim();
  }
  // Also try to find raw JSON object
  const objMatch = jsonStr.match(/\{[\s\S]*\}/);
  if (objMatch) {
    jsonStr = objMatch[0];
  }

  try {
    const parsed = JSON.parse(jsonStr);
    return {
      total_score: clamp(parsed.total_score ?? 0, 0, 100),
      empathy: clamp(parsed.empathy ?? 0, 0, 25),
      solution: clamp(parsed.solution ?? 0, 0, 25),
      tone: clamp(parsed.tone ?? 0, 0, 25),
      completeness: clamp(parsed.completeness ?? 0, 0, 25),
      weaknesses: Array.isArray(parsed.weaknesses) ? parsed.weaknesses : [],
      suggestions: Array.isArray(parsed.suggestions) ? parsed.suggestions : [],
    };
  } catch {
    // Fallback if JSON parsing fails
    return {
      total_score: 30,
      empathy: 8,
      solution: 8,
      tone: 7,
      completeness: 7,
      weaknesses: ['Could not parse evaluation — using default low score'],
      suggestions: ['Improve overall response quality'],
    };
  }
}

function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value));
}

export async function evaluateAgent(
  subjectDir: string,
  reviewerDir: string,
  testCases: TestCase[]
): Promise<TestResult[]> {
  const results: TestResult[] = [];

  for (const tc of testCases) {
    // Run subject agent on test case
    const response = await runAgent(subjectDir, tc.input);

    // Run reviewer evaluation
    const evalRaw = await runReviewerEvaluation(
      reviewerDir,
      tc.name,
      tc.input,
      response,
      tc.expected_behaviors
    );

    const evaluation = parseEvaluation(evalRaw);

    results.push({ testCase: tc, response, evaluation });
  }

  return results;
}

export function computeAverageScore(results: TestResult[]): number {
  if (results.length === 0) return 0;
  const total = results.reduce((sum, r) => sum + r.evaluation.total_score, 0);
  return Math.round(total / results.length);
}

export function aggregateFeedback(results: TestResult[]): {
  weaknesses: string[];
  suggestions: string[];
} {
  const weaknesses = new Set<string>();
  const suggestions = new Set<string>();

  for (const r of results) {
    r.evaluation.weaknesses.forEach(w => weaknesses.add(w));
    r.evaluation.suggestions.forEach(s => suggestions.add(s));
  }

  return {
    weaknesses: Array.from(weaknesses),
    suggestions: Array.from(suggestions),
  };
}
