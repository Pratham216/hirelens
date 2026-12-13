const isProduction = import.meta.env.PROD;

const originalConsole = {
  log: console.log,

  debug: console.debug,

  info: console.info,

  warn: console.warn,

  error: console.error,
};

const emptyFunction = () => undefined;

export const setupConsole = () => {
  if (isProduction) {
    console.log = emptyFunction;
    console.debug = emptyFunction;
    console.info = emptyFunction;
  }
};

export const restoreConsole = () => {
  console.log = originalConsole.log;
  console.debug = originalConsole.debug;
  console.info = originalConsole.info;
  console.warn = originalConsole.warn;
  console.error = originalConsole.error;
};

export const safeConsole = {
  log: isProduction ? emptyFunction : originalConsole.log,
  debug: isProduction ? emptyFunction : originalConsole.debug,
  info: isProduction ? emptyFunction : originalConsole.info,
  warn: originalConsole.warn,
  error: originalConsole.error,
};
