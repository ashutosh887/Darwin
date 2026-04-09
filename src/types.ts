export interface TestCase {
  name: string;
  input: string;
  expected_behaviors: string[];
  scoring: {
    empathy: number;
    solution: number;
    tone: number;
    completeness: number;
  };
}

export interface EvaluationResult {
  total_score: number;
  empathy: number;
  solution: number;
  tone: number;
  completeness: number;
  weaknesses: string[];
  suggestions: string[];
}

export interface Mutation {
  type: MutationType;
  description: string;
  file: string;
  new_content: string;
}

export enum MutationType {
  SOUL_EDIT = 'SOUL_EDIT',
  RULE_ADD = 'RULE_ADD',
  RULE_MODIFY = 'RULE_MODIFY',
  RULE_REMOVE = 'RULE_REMOVE',
  SKILL_ADD = 'SKILL_ADD',
  SKILL_MODIFY = 'SKILL_MODIFY',
}

export interface GenerationResult {
  generation: number;
  score: number;
  previous_score: number;
  mutations_applied: string[];
  merged: boolean;
  commit_hash?: string;
  timestamp: string;
}

export interface EvolutionConfig {
  maxGenerations: number;
  threshold: number;
  mutationLimit: number;
  subjectDir: string;
  reviewerDir: string;
}

export interface EvolutionLog {
  generations: GenerationResult[];
}

export interface TestResult {
  testCase: TestCase;
  response: string;
  evaluation: EvaluationResult;
}
