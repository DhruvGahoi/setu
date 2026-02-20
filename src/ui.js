import chalk from 'chalk';
import ora from 'ora';
import boxen from 'boxen';

const BRIDGE_WIDTH = 20;

function buildBridgeFrames() {
  const frames = [];
  const dot = '●';

  for (let i = 0; i <= BRIDGE_WIDTH; i++) {
    const left = '─'.repeat(i);
    const space = ' '.repeat(BRIDGE_WIDTH - i);
    frames.push(chalk.cyan(`${dot}${left}${space}${dot}`));
  }

  const complete = '═'.repeat(BRIDGE_WIDTH);
  frames.push(chalk.cyan(`${dot}${complete}${dot}`));

  return frames;
}

export function bridgeSpinner(text = 'Shortening...') {
  const frames = buildBridgeFrames();
  return ora({
    text: chalk.cyan(text),
    spinner: {
      interval: 80,
      frames,
    },
  });
}

export function printSuccess({ original_url, short_url, short_code, created_at, expires_at, scheduled_at }) {
  const label = (s) => chalk.magenta(s.padEnd(10));
  const value = (s) => chalk.cyan(s);
  const dim = (s) => chalk.dim(s);
  const arrow = '  →  ';

  const lines = [
    `${chalk.cyan('⬡')}  ${chalk.bold.cyan('setu')}`,
    '',
    `${label('Original')}${arrow}${value(truncate(original_url, 45))}`,
    `${label('Short')}${arrow}${value(short_url)}`,
    `${label('Code')}${arrow}${chalk.magenta.bold(short_code)}`,
    `${label('Created')}${arrow}${dim(formatDisplay(created_at))}`,
  ];

  if (expires_at) {
    lines.push(`${label('Expires')}${arrow}${dim(formatDisplay(expires_at))}`);
  }
  if (scheduled_at) {
    lines.push(`${label('Active')}${arrow}${dim(formatDisplay(scheduled_at))}`);
  }

  const box = boxen(lines.join('\n'), {
    padding: { top: 0, bottom: 0, left: 1, right: 2 },
    borderStyle: 'round',
    borderColor: 'cyan',
  });

  console.log('\n' + box + '\n');
}

export function printError(message) {
  console.error(chalk.red.bold('✖  Error: ') + chalk.red(message));
}

export function printServerStart(port) {
  const box = boxen(
    `${chalk.cyan('⬡')}  ${chalk.bold.cyan('setu serve')}\n\n` +
    `${chalk.magenta('Listening')}  →  ${chalk.cyan(`http://localhost:${port}`)}\n` +
    `${chalk.dim('Press Ctrl+C to stop')}`,
    {
      padding: { top: 0, bottom: 0, left: 1, right: 2 },
      borderStyle: 'round',
      borderColor: 'cyan',
    }
  );
  console.log('\n' + box + '\n');
}

function truncate(str, max) {
  return str.length > max ? str.slice(0, max - 1) + '…' : str;
}

function formatDisplay(sqliteStr) {
  return sqliteStr ? sqliteStr.slice(0, 16).replace(' ', ' ') + ' UTC' : '';
}
