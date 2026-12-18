const { spawnSync } = require('node:child_process');
const { version } = require('prettier/package.json');

const prettierCliPath = require.resolve('prettier/bin/prettier.cjs');
console.log(`Using Prettier ${version} at ${prettierCliPath}`);

const { status, signal, error } = spawnSync(
	process.execPath,
	[prettierCliPath, ...process.argv.slice(2)],
	{
		stdio: 'inherit',
	},
);
if (error) {
	throw error;
}
if (signal) {
	process.kill(process.pid, signal);
}
process.exitCode = status ?? 1;
