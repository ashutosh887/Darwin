import chalk from 'chalk';
import * as fs from 'fs';
import * as path from 'path';
import { GenerationResult, TestResult, EvolutionLog } from './types';
import { getEvolutionDiff, getEvolutionLog } from './git-ops';

const EVOLUTION_LOG_PATH = path.resolve(
  __dirname,
  '../darwin-orchestrator/memory/evolution-log.json'
);

export function printBanner(): void {
  console.log(
    chalk.cyan(`
╔══════════════════════════════════════════════════════════╗
║          🧬  DarwinAgent Evolution Engine  🧬           ║
║     Self-Evolving AI Agents via Natural Selection       ║
╚══════════════════════════════════════════════════════════╝
`)
  );
}

export function printGenerationHeader(gen: number): void {
  console.log(chalk.yellow(`\n${'═'.repeat(56)}`));
  console.log(chalk.yellow.bold(`  🧬 GENERATION ${gen}`));
  console.log(chalk.yellow(`${'═'.repeat(56)}\n`));
}

export function printTestResult(
  testName: string,
  score: number,
  index: number,
  total: number
): void {
  const scoreColor =
    score >= 80 ? chalk.green : score >= 60 ? chalk.yellow : chalk.red;
  console.log(
    `  ${chalk.dim(`[${index + 1}/${total}]`)} ${testName}: ${scoreColor(
      `${score}/100`
    )}`
  );
}

export function printFitnessScore(score: number, threshold: number): void {
  const scoreColor =
    score >= threshold
      ? chalk.green.bold
      : score >= threshold * 0.7
        ? chalk.yellow.bold
        : chalk.red.bold;
  console.log(`\n  📊 ${chalk.bold('Fitness Score:')} ${scoreColor(`${score}/100`)}`);
  console.log(`  🎯 ${chalk.dim(`Threshold: ${threshold}/100`)}`);
}

export function printMutationInfo(mutations: string[]): void {
  console.log(`\n  🔬 ${chalk.bold('Mutations Applied:')}`);
  for (const m of mutations) {
    console.log(`     ${chalk.cyan('→')} ${m}`);
  }
}

export function printMergeResult(merged: boolean, oldScore: number, newScore: number): void {
  if (merged) {
    console.log(
      `\n  ${chalk.green.bold('✅ MERGED')} — Score improved: ${chalk.red(
        `${oldScore}`
      )} → ${chalk.green(`${newScore}`)}`
    );
  } else {
    console.log(
      `\n  ${chalk.red.bold(
        '❌ DISCARDED'
      )} — Score did not improve: ${oldScore} → ${newScore}`
    );
  }
}

export function printEvolutionComplete(
  score: number,
  threshold: number,
  reason: string
): void {
  console.log(chalk.green(`\n${'═'.repeat(56)}`));
  console.log(chalk.green.bold(`  ✅ EVOLUTION COMPLETE`));
  console.log(chalk.green(`${'═'.repeat(56)}`));
  console.log(`\n  Final Score: ${chalk.green.bold(`${score}/100`)}`);
  console.log(`  Threshold:   ${threshold}/100`);
  console.log(`  Reason:      ${reason}\n`);
}

export function printDetailedResults(results: TestResult[]): void {
  console.log(chalk.dim('\n  Detailed Scores:'));
  for (const r of results) {
    const e = r.evaluation;
    console.log(chalk.dim(`    ${r.testCase.name}:`));
    console.log(
      chalk.dim(
        `      Empathy: ${e.empathy}/25  Solution: ${e.solution}/25  Tone: ${e.tone}/25  Completeness: ${e.completeness}/25`
      )
    );
  }
}

export function updateEvolutionLog(result: GenerationResult): void {
  let log: EvolutionLog = { generations: [] };
  if (fs.existsSync(EVOLUTION_LOG_PATH)) {
    try {
      log = JSON.parse(fs.readFileSync(EVOLUTION_LOG_PATH, 'utf-8'));
    } catch {
      log = { generations: [] };
    }
  }
  log.generations.push(result);
  fs.writeFileSync(EVOLUTION_LOG_PATH, JSON.stringify(log, null, 2), 'utf-8');
}

export function readEvolutionLog(): EvolutionLog {
  if (fs.existsSync(EVOLUTION_LOG_PATH)) {
    try {
      return JSON.parse(fs.readFileSync(EVOLUTION_LOG_PATH, 'utf-8'));
    } catch {
      return { generations: [] };
    }
  }
  return { generations: [] };
}

export async function printEvolutionHistory(): Promise<void> {
  console.log(chalk.cyan.bold('\n  📜 Evolution History (Git Log):\n'));
  const gitLog = await getEvolutionLog();
  if (gitLog.length === 0) {
    console.log(chalk.dim('  No evolution commits found.'));
  } else {
    for (const entry of gitLog) {
      console.log(`  ${chalk.yellow(entry.hash)} ${entry.message}`);
    }
  }

  const log = readEvolutionLog();
  if (log.generations.length > 0) {
    console.log(chalk.cyan.bold('\n  📊 Score Progression:\n'));
    for (const gen of log.generations) {
      const bar = '█'.repeat(Math.round(gen.score / 2));
      const empty = '░'.repeat(50 - Math.round(gen.score / 2));
      const scoreColor =
        gen.score >= 85
          ? chalk.green
          : gen.score >= 60
            ? chalk.yellow
            : chalk.red;
      console.log(
        `  Gen ${String(gen.generation).padStart(2)}: ${scoreColor(bar)}${chalk.dim(
          empty
        )} ${scoreColor(`${gen.score}/100`)} ${gen.merged ? chalk.green('✓') : chalk.red('✗')}`
      );
    }
  }
}

export async function printSoulDiff(): Promise<void> {
  console.log(chalk.cyan.bold('\n  🧬 SOUL.md Evolution (Git Diff):\n'));
  const diff = await getEvolutionDiff('subject-agent/SOUL.md');
  if (diff) {
    const lines = diff.split('\n');
    for (const line of lines) {
      if (line.startsWith('+') && !line.startsWith('+++')) {
        console.log(chalk.green(`  ${line}`));
      } else if (line.startsWith('-') && !line.startsWith('---')) {
        console.log(chalk.red(`  ${line}`));
      } else {
        console.log(chalk.dim(`  ${line}`));
      }
    }
  } else {
    console.log(chalk.dim('  No diff available.'));
  }
}
