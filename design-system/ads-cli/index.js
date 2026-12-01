/* oxlint-disable eslint-core-js/global-require -- Existing file-level ESLint disable uses original core rule IDs; Oxlint JS plugins report namespaced IDs. */
/**
 * Custom `main` entrypoint that switches between source (in the monorepo) and the
 * built `dist/cjs` output (when published to npm), mirroring the sibling
 * `@atlaskit/codemod-cli` package.
 *
 * When run from inside the monorepo the compiled output does not exist, so we
 * register `@atlassian/ts-loader` (the AFM-blessed `tsx`-based require hook) and
 * run codegen if a command needs catalog data and a required file is missing.
 * When installed from npm (e.g. via
 * `npx @atlaskit/ads-cli`) the `tsconfig.json` is stripped by `.npmignore`, so we fall
 * through to the pre-built CommonJS bundle.
 */
/* eslint-disable global-require, import/no-dynamic-require */

const fs = require('fs');
const path = require('path');

// The presence of tsconfig.json indicates we are running from source in the monorepo.
const isDev = fs.existsSync(path.join(__dirname, 'tsconfig.json'));
const commandsWithoutCatalogs = new Set(['manifest', 'token', 'icon']);

if (isDev) {
	let sourceCli;
	let preparation;
	module.exports = {
		async run(...args) {
			// The source binary also needs this hook for its invocation helper; Node registers it once.
			// eslint-disable-next-line import/no-extraneous-dependencies
			require('@atlassian/ts-loader'); // oxlint-disable-line import-extra/no-extraneous-dependencies
			const { parseArgs } = require(path.join(__dirname, 'src', 'parse-args'));
			const { getCommand } = require(path.join(__dirname, 'src', 'commands', 'get-command'));
			const argv = args[0] === undefined ? process.argv.slice(2) : args[0];
			const { command, flags } = parseArgs(argv);
			const definition = command ? getCommand(command) : undefined;
			if (
				flags.help !== true &&
				flags.version !== true &&
				definition &&
				!commandsWithoutCatalogs.has(definition.name) &&
				definition.action !== 'init'
			) {
				if (!preparation) {
					const { ensureCodegen } = require(
						path.join(__dirname, '..', 'ai-tooling', 'codegen.cjs'),
					);
					preparation = ensureCodegen('mcp').catch((error) => {
						preparation = undefined;
						throw error;
					});
				}
				await preparation;
			}
			if (!sourceCli) {
				sourceCli = require(path.join(__dirname, 'src', 'cli'));
			}
			return sourceCli.run(...args);
		},
	};
} else {
	module.exports = require(path.join(__dirname, 'dist', 'cjs', 'cli'));
}
