#!/usr/bin/env node
import { Command } from 'commander';
import chalk from 'chalk';
import { shortenUrl } from '../src/shorten.js';
import { startServer } from '../src/server.js';
import { bridgeSpinner, printSuccess, printError, printServerStart } from '../src/ui.js';

const program = new Command();

program
  .name('setu')
  .description(chalk.cyan('⬡  setu') + ' — CLI URL shortener')
  .version('1.0.0');

program
  .argument('[url]', 'URL to shorten')
  .option('-t, --ttl <hours>', 'expire link after N hours', parseFloat)
  .option('-sl, --scheduled-at <datetime>', 'schedule link activation (YYYY-MM-DDTHH:mm)')
  .option('-p, --port <port>', 'base port for short URL display', parseInt, 3000)
  .action(async (url, options) => {
    if (!url) {
      program.help();
      return;
    }

    const spinner = bridgeSpinner('Building bridge...');
    spinner.start();

    try {
      const result = shortenUrl({
        url,
        hours: options.ttl ?? null,
        scheduledAt: options.scheduledAt ?? null,
        port: options.port,
      });

      spinner.succeed(chalk.cyan('Bridge connected!'));
      printSuccess(result);
    } catch (err) {
      spinner.fail(chalk.red('Bridge failed.'));
      printError(err.message);
      process.exit(1);
    }
  });

program
  .command('serve')
  .description('Start the redirect server')
  .option('-p, --port <port>', 'port to listen on', parseInt, 3000)
  .action(async (options) => {
    const spinner = bridgeSpinner('Starting server...');
    spinner.start();

    try {
      await startServer(options.port);
      spinner.succeed(chalk.cyan('Server ready!'));
      printServerStart(options.port);
    } catch (err) {
      spinner.fail(chalk.red('Server failed to start.'));
      printError(err.message);
      process.exit(1);
    }
  });

program.parse();
