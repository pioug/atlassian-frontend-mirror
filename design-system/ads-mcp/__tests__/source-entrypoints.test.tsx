import { spawnSync } from 'node:child_process';
import {
	copyFileSync,
	existsSync,
	mkdirSync,
	mkdtempSync,
	readFileSync,
	realpathSync,
	rmSync,
	symlinkSync,
	writeFileSync,
} from 'node:fs';
import os from 'node:os';
import path from 'node:path';

import { codegenArtifactPaths } from '../../ai-tooling/src/configs/artifact-paths';

const packageRoot = path.resolve(__dirname, '..');
const designSystemRoot = path.dirname(packageRoot);
const toolingRoot = path.join(designSystemRoot, 'ai-tooling');
const esbuildRegister = require.resolve('esbuild-register/dist/node');
const fixtures: string[] = [];

type Fixture = {
	cwd: string;
	events: string;
	packageDirectory: string;
	payload: string;
};
type Event = { cwd?: string; pid: number; type: string };

function createFixture({ published = false, catalogsPresent = false } = {}): Fixture {
	const root = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'ads-mcp-source-entrypoints-')));
	const cwd = realpathSync(mkdtempSync(path.join(os.tmpdir(), 'ads-mcp-consumer-')));
	fixtures.push(root, cwd);
	const platformRoot = path.join(root, 'platform');
	const packageDirectory = published
		? path.join(root, 'node_modules/@atlaskit/ads-mcp')
		: path.join(platformRoot, 'packages/design-system/ads-mcp');
	const toolingDirectory = path.join(platformRoot, 'packages/design-system/ai-tooling');
	const events = path.join(root, 'events.jsonl');
	const catalogPaths = codegenArtifactPaths.mcp.map((file) => path.join(root, file));
	const [payload] = catalogPaths;
	if (!payload) throw new Error('Expected MCP catalog paths');
	const write = (file: string, content: string) => {
		mkdirSync(path.dirname(file), { recursive: true });
		writeFileSync(file, content);
	};
	const copy = (source: string, destination: string) => {
		mkdirSync(path.dirname(destination), { recursive: true });
		copyFileSync(source, destination);
	};
	const record = `const record = event => require('node:fs').appendFileSync(${JSON.stringify(events)}, JSON.stringify({ ...event, pid: process.pid }) + '\\n');`;
	write(path.join(packageDirectory, 'package.json'), JSON.stringify({ main: 'index.js' }));
	copyFileSync(path.join(packageRoot, 'index.js'), path.join(packageDirectory, 'index.js'));
	if (!published) {
		// Exercise the real shared helper, readiness check and configuration dependency closure.
		for (const relative of [
			'codegen.cjs',
			'src/configs/artifact-paths.tsx',
			'src/configs/codegen-outputs.tsx',
			'src/configs/pattern-registry.tsx',
			'src/configs/structured-docs-registry.tsx',
			'src/runners/has-codegen-files.tsx',
		]) {
			copy(path.join(toolingRoot, relative), path.join(toolingDirectory, relative));
		}
		const structuredDocsDirectory = path.join(
			platformRoot,
			'packages/design-system/structured-docs',
		);
		copy(
			path.join(designSystemRoot, 'structured-docs/src/output-paths.tsx'),
			path.join(structuredDocsDirectory, 'src/output-paths.tsx'),
		);
		write(
			path.join(structuredDocsDirectory, 'package.json'),
			JSON.stringify({
				name: '@atlassian/structured-docs',
				exports: { './output-paths': './src/output-paths.tsx' },
			}),
		);
		const scopedModules = path.join(toolingDirectory, 'node_modules/@atlassian');
		mkdirSync(scopedModules, { recursive: true });
		symlinkSync(structuredDocsDirectory, path.join(scopedModules, 'structured-docs'), 'dir');
		for (const file of catalogPaths) {
			if (catalogsPresent || file !== payload) write(file, 'ready');
		}
	}
	write(
		path.join(packageDirectory, 'node_modules/esbuild-register/dist/node.js'),
		`${record}
exports.register = () => {
  record({ type: 'loader' });
  require(${JSON.stringify(esbuildRegister)}).register();
};`,
	);
	write(
		path.join(packageDirectory, 'src/index.tsx'),
		`${record}
if (require('node:fs').readFileSync(${JSON.stringify(payload)}, 'utf8') !== 'ready') throw new Error('Catalog not ready');
record({ type: 'server-loaded', cwd: process.cwd() });`,
	);
	write(
		path.join(packageDirectory, 'dist/cjs/index.js'),
		`${record}
record({ type: 'dist-loaded', cwd: process.cwd() });`,
	);
	return { cwd, packageDirectory, events, payload };
}

function run(fixture: Fixture) {
	// oxlint-disable-next-line @atlaskit/platform/no-subprocess-in-tests -- MAGMA-9461
	return spawnSync(process.execPath, [path.join(fixture.packageDirectory, 'index.js')], {
		cwd: fixture.cwd,
		encoding: 'utf8',
		timeout: 10_000,
	});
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
	for (const fixture of fixtures.splice(0)) rmSync(fixture, { recursive: true, force: true });
});

it('reports a missing catalog on stderr without generating it or loading the source server', () => {
	const fixture = createFixture();
	const result = run(fixture);
	expect(result.status).toBe(1);
	expect(result.stdout).toBe('');
	expect(result.stderr.trim()).toBe(
		'ADS MCP catalogs are missing. Run `afm workspace @af/ads-ai-tooling codegen:mcp` from `platform/`, then reconnect.',
	);
	expect(readEvents(fixture).map((event) => event.type)).toEqual(['loader']);
	expect(existsSync(fixture.payload)).toBe(false);
});

it('quietly loads the source server when all catalogs exist', () => {
	const fixture = createFixture({ catalogsPresent: true });
	const result = run(fixture);
	expect(result.status).toBe(0);
	expect(result.stdout).toBe('');
	expect(result.stderr).toBe('');
	const events = readEvents(fixture);
	expect(events.map((event) => event.type)).toEqual(['loader', 'server-loaded']);
	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	expect(events[1]).toEqual({ type: 'server-loaded', cwd: fixture.cwd, pid: events[0].pid });
});

it('loads the published server without checking for source catalogs', () => {
	const fixture = createFixture({ published: true });
	const result = run(fixture);
	expect(result.status).toBe(0);
	expect(result.stdout).toBe('');
	expect(result.stderr).toBe('');
	expect(readEvents(fixture)).toEqual([
		{ type: 'dist-loaded', cwd: fixture.cwd, pid: expect.any(Number) },
	]);
	expect(existsSync(fixture.payload)).toBe(false);
});
