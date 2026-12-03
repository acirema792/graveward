// Preloaded with `node --import` by hook-process.test.ts. Any fetch is reported on stderr and fails,
// so a test can prove that a command made no network request.
globalThis.fetch = async (input) => {
  process.stderr.write(`NETWORK ${String(input)}\n`);
  throw new Error('network is disabled in this test');
};
