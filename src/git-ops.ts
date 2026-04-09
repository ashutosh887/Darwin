import simpleGit, { SimpleGit } from 'simple-git';
import * as path from 'path';

const repoPath = path.resolve(__dirname, '..');
const git: SimpleGit = simpleGit(repoPath);

let baseBranch = 'main';

export async function initGitOps(): Promise<void> {
  const status = await git.status();
  baseBranch = status.current || 'main';
}

export async function getBaseBranch(): Promise<string> {
  return baseBranch;
}

export async function createEvolutionBranch(gen: number): Promise<void> {
  await git.checkoutLocalBranch(`evolution/gen-${gen}`);
}

export async function commitGeneration(
  gen: number,
  score: number,
  mutations: string[]
): Promise<string> {
  await git.add('.');
  const mutationSummary =
    mutations.length > 0 ? mutations.join(', ') : 'Initial evaluation';
  const message = `Gen ${gen}: Score ${score}/100 — ${mutationSummary}`;
  const result = await git.commit(message);
  return result.commit || '';
}

export async function mergeEvolutionBranch(gen: number): Promise<void> {
  const branchName = `evolution/gen-${gen}`;
  await git.checkout(baseBranch);
  await git.merge([branchName, '--no-ff', '-m', `Merge evolution/gen-${gen}`]);
}

export async function discardEvolutionBranch(gen: number): Promise<void> {
  const branchName = `evolution/gen-${gen}`;
  await git.checkout(baseBranch);
  await git.deleteLocalBranch(branchName, true);
}

export async function getEvolutionDiff(file: string): Promise<string> {
  try {
    const log = await git.log();
    if (log.all.length < 2) return '(no diff available — only one commit)';
    const firstCommit = log.all[log.all.length - 1].hash;
    return await git.diff([firstCommit, 'HEAD', '--', file]);
  } catch {
    return '(diff unavailable)';
  }
}

export async function getEvolutionLog(): Promise<
  { hash: string; message: string; date: string }[]
> {
  try {
    const log = await git.log();
    return log.all
      .filter(c => c.message.startsWith('Gen '))
      .map(c => ({
        hash: c.hash.substring(0, 7),
        message: c.message,
        date: c.date,
      }));
  } catch {
    return [];
  }
}

export async function getCurrentCommitHash(): Promise<string> {
  try {
    const log = await git.log({ maxCount: 1 });
    return log.latest?.hash?.substring(0, 7) || '';
  } catch {
    return '';
  }
}

export async function stageAndCommitAll(message: string): Promise<string> {
  await git.add('.');
  const result = await git.commit(message);
  return result.commit || '';
}
