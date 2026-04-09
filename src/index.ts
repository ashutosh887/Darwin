import { Command } from 'commander';
import { evolve } from './evolution-loop';
import {
  printBanner,
  printEvolutionHistory,
  printSoulDiff,
  readEvolutionLog,
} from './reporter';
import { getEvolutionDiff } from './git-ops';
import chalk from 'chalk';

const program = new Command();

program
  .name('darwinagent')
  .description(
    'Self-evolving AI agents via git-native natural selection'
  )
  .version('1.0.0');

program
  .command('evolve')
  .description('Run the evolution loop')
  .option('-g, --generations <number>', 'Maximum generations', '5')
  .option('-t, --threshold <number>', 'Fitness threshold (0-100)', '85')
  .option(
    '-s, --subject <dir>',
    'Subject agent directory',
    './subject-agent'
  )
  .option(
    '-r, --reviewer <dir>',
    'Reviewer agent directory',
    './reviewer-agent'
  )
  .action(async (opts) => {
    try {
      await evolve({
        maxGenerations: parseInt(opts.generations, 10),
        threshold: parseInt(opts.threshold, 10),
        mutationLimit: 3,
        subjectDir: opts.subject,
        reviewerDir: opts.reviewer,
      });
    } catch (error: any) {
      console.error(chalk.red(`\n  ❌ Error: ${error.message}`));
      if (error.message?.includes('API')) {
        console.error(
          chalk.yellow(
            '  💡 Make sure ANTHROPIC_API_KEY is set in your .env file'
          )
        );
      }
      process.exit(1);
    }
  });

program
  .command('status')
  .description('Show current evolution status')
  .action(async () => {
    printBanner();
    const log = readEvolutionLog();
    if (log.generations.length === 0) {
      console.log(chalk.dim('  No evolution runs yet. Run `darwinagent evolve` to start.'));
      return;
    }
    const latest = log.generations[log.generations.length - 1];
    console.log(`  Current Generation: ${chalk.bold(String(latest.generation))}`);
    console.log(`  Latest Score:       ${chalk.bold(`${latest.score}/100`)}`);
    console.log(
      `  Total Generations:  ${chalk.bold(String(log.generations.length))}`
    );
    console.log(
      `  Merged:             ${chalk.bold(
        String(log.generations.filter(g => g.merged).length)
      )}`
    );
    console.log(
      `  Discarded:          ${chalk.bold(
        String(log.generations.filter(g => !g.merged).length)
      )}`
    );
  });

program
  .command('history')
  .description('Show evolution history')
  .action(async () => {
    printBanner();
    await printEvolutionHistory();
  });

program
  .command('diff')
  .description('Show SOUL.md evolution diff')
  .action(async () => {
    printBanner();
    await printSoulDiff();
  });

program
  .command('dashboard')
  .description('Open the web dashboard')
  .action(() => {
    printBanner();
    const dashboardPath = require('path').resolve(__dirname, '../web/index.html');
    console.log(`  📊 Dashboard: file://${dashboardPath}`);
    console.log(chalk.dim('  Open the above URL in your browser.'));

    // Try to open in browser
    const { exec } = require('child_process');
    exec(`open "${dashboardPath}"`, () => {});
  });

program.parse();
