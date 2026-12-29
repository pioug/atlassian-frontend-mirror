import { spawnSync } from 'node:child_process';
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const packageRoot = path.resolve(__dirname, '../..');
const parserPath = require.resolve('../parse-args');
const getCommandPath = require.resolve('../commands/get-command');
const loaderPath = require.resolve('@atlassian/ts-loader');
const invocationPath = require.resolve('@atlaskit/cli-output/invocation');

type Fixture = {
	root: string;
	cwd: string;
	packageDirectory: string;
	guard: string;
	events: string;
	payload: string;
};
type Event = { type: string; pid?: number; target?: 'mcp' };

const fixtures: string[] = [];

function createFixture({ published = false, failures = 0 } = {}): Fixture {
	const root = mkdtempSync(path.join(os.tmpdir(), 'ads-cli-source-entrypoints-'));
	const cwd = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'ads-cli-consumer-')));
	fixtures.push(root, cwd);
	const packageDirectory = path.join(root, 'platform/packages/design-system/ads-cli');
	const events = path.join(root, 'events.jsonl');
	const payload = path.join(packageDirectory, 'src/generated/payload.js');
	const guard = path.join(root, 'guard.cjs');
	const write = (file: string, content: string) => {
		mkdirSync(path.dirname(file), { recursive: true });
		writeFileSync(file, content);
	};
	const record = `const record = event => require('node:fs').appendFileSync(${JSON.stringify(events)}, JSON.stringify({ ...event, pid: process.pid }) + '\\n');`;
	write(path.join(packageDirectory, 'package.json'), JSON.stringify({ main: 'index.js' }));
	if (!published) {
		write(path.join(packageDirectory, 'tsconfig.json'), '{}');
	}
	for (const file of ['index.js', 'bin/ads-cli.js']) {
		mkdirSync(path.dirname(path.join(packageDirectory, file)), { recursive: true });
		copyFileSync(path.join(packageRoot, file), path.join(packageDirectory, file));
	}
	write(
		guard,
		`const childProcess = require('node:child_process');
for (const name of ['execFileSync', 'execFile', 'spawnSync', 'spawn']) {
  const original = childProcess[name];
  childProcess[name] = function (file, ...args) {
    if (file === process.execPath) throw new Error('Unexpected Node preparation child');
    return original.call(this, file, ...args);
  };
}`,
	);
	write(
		path.join(packageDirectory, 'node_modules/@atlassian/ts-loader/index.js'),
		`${record}\nrecord({ type: 'loader' });\nmodule.exports = require(${JSON.stringify(loaderPath)});`,
	);
	write(
		path.join(packageDirectory, 'src/parse-args.js'),
		`module.exports = require(${JSON.stringify(parserPath)});`,
	);
	write(
		path.join(packageDirectory, 'src/commands/get-command.js'),
		`module.exports = require(${JSON.stringify(getCommandPath)});`,
	);
	write(
		path.join(packageDirectory, 'node_modules/@atlaskit/cli-output/invocation.js'),
		published
			? 'exports.resolveInvocation = options => options.publishedInvocation;'
			: `module.exports = require(${JSON.stringify(invocationPath)});`,
	);
	write(
		path.join(packageDirectory, '../ai-tooling/codegen.cjs'),
		`${record}
let calls = 0;
exports.ensureCodegen = async target => {
  record({ type: 'prepare', target });
  if (++calls <= ${failures}) throw new Error('Fixture preparation failed');
  await new Promise(resolve => setImmediate(resolve));
  const fs = require('node:fs');
  fs.mkdirSync(${JSON.stringify(path.dirname(payload))}, { recursive: true });
  fs.writeFileSync(${JSON.stringify(payload)}, 'exports.ready = true;');
  record({ type: 'prepared' });
};`,
	);
	write(
		path.join(packageDirectory, 'src/cli.js'),
		`${record}
const { parseArgs } = require(${JSON.stringify(parserPath)});
record({ type: 'cli-loaded' });
exports.run = async (...args) => {
  if (global.expectedArguments) {
    for (let index = 0; index < args.length; index++) {
      if (args[index] !== global.expectedArguments[index]) throw new Error('Arguments were replaced');
    }
  }
  const argv = args[0] === undefined ? process.argv.slice(2) : args[0];
  const writer = args[1] || { out: text => process.stdout.write(text + '\\n') };
  const options = args[2] || {};
  const parsed = parseArgs(argv);
  const data = parsed.command === 'component' && parsed.flags.help !== true && parsed.flags.version !== true;
  if (data && !require(${JSON.stringify(payload)}).ready) throw new Error('Payload not ready');
  record({ type: 'run' });
  writer.out(JSON.stringify({ argv, invocation: options.invocation, data }));
  return data ? 7 : 0;
};`,
	);
	write(
		path.join(packageDirectory, 'dist/cjs/cli.js'),
		`${record}
record({ type: 'dist-loaded' });
exports.marker = 'published';
exports.run = async (argv = process.argv.slice(2), writer, options = {}) => {
  const text = JSON.stringify({ argv, invocation: options.invocation, published: true });
  if (writer) writer.out(text); else process.stdout.write(text + '\\n');
  return 7;
};`,
	);
	return { root, cwd, packageDirectory, guard, events, payload };
}

function evaluate(fixture: Fixture, body: string) {
	// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
	return spawnSync(
		process.execPath,
		[
			'--require',
			fixture.guard,
			'--eval',
			`(async () => {
const api = require(${JSON.stringify(fixture.packageDirectory)});
${body}
})().catch(error => { console.error(error); process.exitCode = 1; });`,
		],
		{ cwd: fixture.cwd, encoding: 'utf8' },
	);
}

function readEvents(fixture: Fixture): Event[] {
	return existsSync(fixture.events)
		? readFileSync(fixture.events, 'utf8')
				.trim()
				.split('\n')
				.map((line) => JSON.parse(line))
		: [];
}

afterEach(() => {
	for (const fixture of fixtures.splice(0)) {
		rmSync(fixture, { recursive: true, force: true });
	}
});

it('keeps a cold source-package import passive', () => {
	const fixture = createFixture();
	const result = evaluate(fixture, "console.log(typeof api.run, Object.keys(api).join(','));");
	expect(result.status).toBe(0);
	expect(result.stdout.trim()).toBe('function run');
	expect(readEvents(fixture)).toEqual([]);
	expect(existsSync(fixture.payload)).toBe(false);
});

it.each(
	[
		[],
		['--help'],
		['-h'],
		['--version'],
		['-v'],
		['search', '--help'],
		['component', 'Button', '-v'],
		['batch', '--help'],
		['batch', '--version'],
		['manifest', '--json'],
		['token', '--all', '--json'],
		['icon', '--all', '--json'],
		['init'],
		['unknown-command'],
	].map((argv) => ({ argv })),
)('runs catalog-independent requests on a cold checkout: $argv', ({ argv }) => {
	const fixture = createFixture();
	const result = evaluate(
		fixture,
		`await api.run(${JSON.stringify(argv)}, { out: text => console.log(text) });`,
	);
	expect(result.status).toBe(0);
	expect(result.stderr).toBe('');
	expect(JSON.parse(result.stdout).argv).toEqual(argv);
	expect(readEvents(fixture).map((event) => event.type)).toEqual(['loader', 'cli-loaded', 'run']);
	expect(existsSync(fixture.payload)).toBe(false);
});

it.each(['--help=x', '--version=x'])(
	'uses the real parser’s true-only flag semantics for %s',
	(flag) => {
		const fixture = createFixture();
		const result = evaluate(
			fixture,
			`await api.run(['component', 'Button', ${JSON.stringify(flag)}], { out: text => console.log(text) });`,
		);
		expect(result.status).toBe(0);
		expect(JSON.parse(result.stdout).data).toBe(true);
		expect(readEvents(fixture).filter((event) => event.type === 'prepare')).toEqual([
			expect.objectContaining({ target: 'mcp' }),
		]);
	},
);

it('prepares after metadata and shares one in-process preparation across concurrent data calls', () => {
	const fixture = createFixture();
	const result = evaluate(
		fixture,
		`const output = [];
const cwd = process.cwd();
const writer = { out: text => output.push(JSON.parse(text)) };
await api.run(['--help'], writer);
const argv = ['component', 'Button'];
const options = { invocation: 'custom ads' };
global.expectedArguments = [argv, writer, options];
const results = await Promise.all([api.run(argv, writer, options), api.run(argv, writer, options)]);
console.log(JSON.stringify({ results, output, cwd, currentCwd: process.cwd() }));`,
	);
	expect(result.status).toBe(0);
	expect(result.stderr).toBe('');
	expect(JSON.parse(result.stdout)).toMatchObject({
		results: [7, 7],
		output: [{ data: false }, { data: true, invocation: 'custom ads' }, { data: true }],
		cwd: fixture.cwd,
		currentCwd: fixture.cwd,
	});
	const events = readEvents(fixture);
	expect(events.map((event) => event.type)).toEqual([
		'loader',
		'cli-loaded',
		'run',
		'prepare',
		'prepared',
		'run',
		'run',
	]);
	expect(new Set(events.map((event) => event.pid)).size).toBe(1);
});

it('retries preparation after a failure on the same exported run object', () => {
	const fixture = createFixture({ failures: 1 });
	const result = evaluate(
		fixture,
		`let failure;
try { await api.run(['component', 'Button']); } catch (error) { failure = error.message; }
const output = [];
const code = await api.run(['component', 'Button'], { out: text => output.push(JSON.parse(text)) });
console.log(JSON.stringify({ failure, code, output }));`,
	);
	expect(result.status).toBe(0);
	expect(JSON.parse(result.stdout)).toMatchObject({
		failure: 'Fixture preparation failed',
		code: 7,
		output: [{ data: true }],
	});
	expect(readEvents(fixture).map((event) => event.type)).toEqual([
		'loader',
		'prepare',
		'prepare',
		'prepared',
		'cli-loaded',
		'run',
	]);
});

it.each(
	[
		['batch'],
		['batch', '--command', 'manifest'],
		['batch', '--command', 'manifest --json'],
		['batch', '--command', 'component Button --help'],
		['batch', '--command', 'component', 'Button'],
		['batch', '--command', 'manifest', '--command', 'component Button'],
	].map((argv) => ({ argv })),
)('checks catalogs once before a source batch: $argv', ({ argv }) => {
	const fixture = createFixture();
	const result = evaluate(
		fixture,
		`await api.run(${JSON.stringify(argv)}, { out: text => console.log(text) });`,
	);
	expect(result.status).toBe(0);
	expect(readEvents(fixture).filter((event) => event.type === 'prepare')).toHaveLength(1);
	expect(existsSync(fixture.payload)).toBe(true);
});

it.each([
	{ argv: ['--help'], code: 0, prepares: 0 },
	{ argv: ['component', 'Button', '--json'], code: 7, prepares: 1 },
])(
	'shares source startup with the bin while preserving invocation and exit code: $argv',
	(item) => {
		const fixture = createFixture();
		// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
		const result = spawnSync(
			process.execPath,
			[
				'--require',
				fixture.guard,
				path.join(fixture.packageDirectory, 'bin/ads-cli.js'),
				...item.argv,
			],
			{
				cwd: fixture.cwd,
				encoding: 'utf8',
				env: { ...process.env, ADS_CLI_DISPLAY_INVOCATION: 'ads-cli' },
			},
		);
		expect(result.status).toBe(item.code);
		expect(result.stderr).toBe('');
		expect(JSON.parse(result.stdout)).toMatchObject({ argv: item.argv, invocation: 'ads-cli' });
		expect(readEvents(fixture).filter((event) => event.type === 'loader')).toHaveLength(1);
		expect(readEvents(fixture).filter((event) => event.type === 'prepare')).toHaveLength(
			item.prepares,
		);
	},
);

it('keeps published index delegation unchanged', () => {
	const fixture = createFixture({ published: true });
	const result = evaluate(fixture, 'console.log(api.marker, typeof api.run);');
	expect(result.status).toBe(0);
	expect(result.stdout.trim()).toBe('published function');
	expect(readEvents(fixture).map((event) => event.type)).toEqual(['dist-loaded']);
});

it('keeps the published bin on its built CLI without source preparation', () => {
	const fixture = createFixture({ published: true });
	// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
	const result = spawnSync(
		process.execPath,
		[
			'--require',
			fixture.guard,
			path.join(fixture.packageDirectory, 'bin/ads-cli.js'),
			'--version',
		],
		{ cwd: fixture.cwd, encoding: 'utf8' },
	);
	expect(result.status).toBe(7);
	expect(JSON.parse(result.stdout)).toEqual({
		argv: ['--version'],
		invocation: 'npx @atlaskit/ads-cli',
		published: true,
	});
	expect(readEvents(fixture).map((event) => event.type)).toEqual(['dist-loaded']);
});

it('drains a complete large JSON response through the real bin before exiting', () => {
	const fixture = createFixture({ published: true });
	const response = {
		type: 'ads-cli/icon',
		command: 'icon',
		ok: true,
		data: Array.from({ length: 1024 }, (_, index) => ({
			componentName: `SampleIcon${index}`,
			package: '@example/icons',
			description: 'A sample icon description. '.repeat(8),
		})),
	};
	const expectedStdout = `${JSON.stringify(response)}\n`;
	// Exceed pipe capacity so an immediate process.exit() would truncate a pending write.
	expect(Buffer.byteLength(expectedStdout)).toBeGreaterThan(64 * 1024);
	writeFileSync(
		path.join(fixture.packageDirectory, 'dist/cjs/cli.js'),
		`exports.run = async () => {
  process.stdout.write(${JSON.stringify(expectedStdout)});
  return 0;
};`,
	);
	// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
	const result = spawnSync(
		process.execPath,
		[
			'--require',
			fixture.guard,
			path.join(fixture.packageDirectory, 'bin/ads-cli.js'),
			'icon',
			'--all',
			'--json',
		],
		{ cwd: fixture.cwd, encoding: 'utf8', maxBuffer: 1024 * 1024 },
	);
	expect(result.error).toBeUndefined();
	expect(result.status).toBe(0);
	expect(result.signal).toBeNull();
	expect(result.stderr).toBe('');
	expect(result.stdout).toBe(expectedStdout);
});
