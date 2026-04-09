import * as path from 'path';
import { EvolutionConfig, GenerationResult } from './types';
import {
  loadTestCases,
  evaluateAgent,
  computeAverageScore,
  aggregateFeedback,
} from './fitness';
import { generateMutations, applyMutations, validateAgentStructure } from './mutator';
import {
  initGitOps,
  createEvolutionBranch,
  commitGeneration,
  mergeEvolutionBranch,
  discardEvolutionBranch,
  getCurrentCommitHash,
} from './git-ops';
import {
  printBanner,
  printGenerationHeader,
  printTestResult,
  printFitnessScore,
  printMutationInfo,
  printMergeResult,
  printEvolutionComplete,
  printDetailedResults,
  printEvolutionHistory,
  printSoulDiff,
  updateEvolutionLog,
} from './reporter';

export async function evolve(config: EvolutionConfig): Promise<void> {
  printBanner();

  await initGitOps();

  const subjectDir = path.resolve(config.subjectDir);
  const reviewerDir = path.resolve(config.reviewerDir);
  const examplesDir = path.join(subjectDir, 'examples');

  const testCases = loadTestCases(examplesDir);
  console.log(`  📋 Loaded ${testCases.length} test cases`);
  console.log(`  🎯 Threshold: ${config.threshold}/100`);
  console.log(`  🔄 Max Generations: ${config.maxGenerations}`);

  let currentScore = 0;
  let noImprovementCount = 0;

  for (let gen = 1; gen <= config.maxGenerations; gen++) {
    printGenerationHeader(gen);

    console.log('  🏃 Running subject agent on test cases...\n');
    const results = await evaluateAgent(subjectDir, reviewerDir, testCases);

    for (let i = 0; i < results.length; i++) {
      printTestResult(
        results[i].testCase.name,
        results[i].evaluation.total_score,
        i,
        results.length
      );
    }

    const score = computeAverageScore(results);
    printFitnessScore(score, config.threshold);
    printDetailedResults(results);

    if (score >= config.threshold) {
      const commitHash = await commitGeneration(gen, score, [
        'Threshold reached',
      ]);
      updateEvolutionLog({
        generation: gen,
        score,
        previous_score: currentScore,
        mutations_applied: [],
        merged: true,
        commit_hash: commitHash,
        timestamp: new Date().toISOString(),
      });

      printEvolutionComplete(
        score,
        config.threshold,
        `Fitness score ${score} >= threshold ${config.threshold}`
      );

      await printEvolutionHistory();
      await printSoulDiff();
      return;
    }

    if (gen > 1 && score <= currentScore) {
      noImprovementCount++;
      if (noImprovementCount >= 5) {
        printEvolutionComplete(
          score,
          config.threshold,
          'No improvement for 5 consecutive generations — stopping'
        );
        await printEvolutionHistory();
        await printSoulDiff();
        return;
      }
    } else {
      noImprovementCount = 0;
    }

    const previousScore = currentScore;
    currentScore = score;

    if (gen === config.maxGenerations) {
      const commitHash = await commitGeneration(gen, score, [
        'Max generations reached',
      ]);
      updateEvolutionLog({
        generation: gen,
        score,
        previous_score: previousScore,
        mutations_applied: [],
        merged: true,
        commit_hash: commitHash,
        timestamp: new Date().toISOString(),
      });

      printEvolutionComplete(
        score,
        config.threshold,
        `Maximum generations (${config.maxGenerations}) reached`
      );
      await printEvolutionHistory();
      await printSoulDiff();
      return;
    }

    console.log(
      `\n  🔬 Score below threshold (${config.threshold}). Generating mutations...`
    );

    const { weaknesses, suggestions } = aggregateFeedback(results);

    if (gen === 1) {
      const commitHash = await commitGeneration(gen, score, [
        'Initial evaluation',
      ]);
      updateEvolutionLog({
        generation: gen,
        score,
        previous_score: 0,
        mutations_applied: [],
        merged: true,
        commit_hash: commitHash,
        timestamp: new Date().toISOString(),
      });
    }

    const nextGen = gen + 1;
    await createEvolutionBranch(nextGen);

    const mutations = await generateMutations(
      subjectDir,
      weaknesses,
      suggestions,
      score
    );

    if (mutations.length === 0) {
      console.log('  ⚠️  No mutations generated. Skipping this generation.');
      await discardEvolutionBranch(nextGen);
      continue;
    }

    applyMutations(subjectDir, mutations);
    printMutationInfo(mutations.map(m => m.description));

    const valid = validateAgentStructure(subjectDir);
    if (!valid) {
      console.log('  ❌ Mutation failed validation. Discarding.');
      await discardEvolutionBranch(nextGen);
      continue;
    }
    console.log(`  ✅ ${`gitagent validate`} — passed`);

    console.log('\n  🧪 Testing mutated agent...\n');
    const mutatedResults = await evaluateAgent(
      subjectDir,
      reviewerDir,
      testCases
    );

    for (let i = 0; i < mutatedResults.length; i++) {
      printTestResult(
        mutatedResults[i].testCase.name,
        mutatedResults[i].evaluation.total_score,
        i,
        mutatedResults.length
      );
    }

    const mutatedScore = computeAverageScore(mutatedResults);
    console.log(
      `\n  📊 Mutated Fitness: ${mutatedScore}/100 (was ${currentScore}/100)`
    );

    const mutationDescriptions = mutations.map(m => m.description);

    if (mutatedScore > currentScore) {
      const commitHash = await commitGeneration(
        nextGen,
        mutatedScore,
        mutationDescriptions
      );
      await mergeEvolutionBranch(nextGen);

      updateEvolutionLog({
        generation: nextGen,
        score: mutatedScore,
        previous_score: currentScore,
        mutations_applied: mutationDescriptions,
        merged: true,
        commit_hash: commitHash,
        timestamp: new Date().toISOString(),
      });

      printMergeResult(true, currentScore, mutatedScore);
      currentScore = mutatedScore;

      if (currentScore >= config.threshold) {
        printEvolutionComplete(
          currentScore,
          config.threshold,
          `Fitness score ${currentScore} >= threshold ${config.threshold}`
        );
        await printEvolutionHistory();
        await printSoulDiff();
        return;
      }
    } else {
      await discardEvolutionBranch(nextGen);

      updateEvolutionLog({
        generation: nextGen,
        score: mutatedScore,
        previous_score: currentScore,
        mutations_applied: mutationDescriptions,
        merged: false,
        timestamp: new Date().toISOString(),
      });

      printMergeResult(false, currentScore, mutatedScore);
    }
  }

  await printEvolutionHistory();
  await printSoulDiff();
}
