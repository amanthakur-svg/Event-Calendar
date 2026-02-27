const levels = { silent: 0, error: 1, warn: 2, info: 3, debug: 4 };
const defaultLevel = (import.meta.env && import.meta.env.DEV) ? 'debug' : 'error';
const envLevel = String(import.meta.env && import.meta.env.VITE_LOG_LEVEL || defaultLevel).toLowerCase();
const current = levels[envLevel] != null ? levels[envLevel] : levels[defaultLevel];

function should(level) {
  const n = levels[level] != null ? levels[level] : levels.info;
  return n <= current;
}

export const logger = {
  error: (...args) => { if (should('error')) console.error(...args); },
  warn: (...args) => { if (should('warn')) console.warn(...args); },
  info: (...args) => { if (should('info')) console.log(...args); },
  debug: (...args) => { if (should('debug')) console.debug(...args); }
};
