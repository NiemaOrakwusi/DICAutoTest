import { appendFile, mkdir } from 'node:fs/promises';
import { join } from 'node:path';

const reportRoot = () => process.env.EXTENT_REPORT_DIR ?? 'custom-report';
const logRoot = () => join(process.cwd(), reportRoot(), 'logs');
const chains = new Map();

function appendLine(workerIndex, line) {
  const file = join(logRoot(), `worker-${workerIndex}.log`);
  let chain = chains.get(workerIndex) ?? Promise.resolve();
  chain = chain.then(async () => {
    await mkdir(logRoot(), { recursive: true });
    await appendFile(file, `${line}\n`, 'utf8');
  });
  chains.set(workerIndex, chain);
  return chain;
}

export function workerIndex() {
  return Number(process.env.PW_WORKER_INDEX ?? 0);
}

export function createLogger(testInfo) {
  const wid = workerIndex();
  const scope = () => `[w${wid}] ${testInfo.title}`;

  return {
    testStarted() {
      return appendLine(wid, `${new Date().toISOString()} INFO  ${scope()} — test started`);
    },
    testCompleted() {
      return appendLine(wid, `${new Date().toISOString()} INFO  ${scope()} — test completed`);
    },
    navigationStart(target) {
      return appendLine(wid, `${new Date().toISOString()} NAV   ${scope()} → start (${target})`);
    },
    navigationComplete(target) {
      return appendLine(wid, `${new Date().toISOString()} NAV   ${scope()} → completed (${target})`);
    },
    submission(context = 'Submit inquiry') {
      return appendLine(wid, `${new Date().toISOString()} FORM  ${scope()} — ${context}`);
    },
    keyClick(buttonLabel) {
      return appendLine(wid, `${new Date().toISOString()} CLICK ${scope()} — ${buttonLabel}`);
    },
    validation(summary) {
      return appendLine(wid, `${new Date().toISOString()} VALID ${scope()} — ${summary}`);
    },
    failure(detail) {
      return appendLine(wid, `${new Date().toISOString()} ERROR ${scope()} — ${detail}`);
    },
  };
}
