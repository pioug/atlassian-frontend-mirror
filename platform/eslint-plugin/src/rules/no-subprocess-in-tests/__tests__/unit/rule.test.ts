import { RuleTester } from 'eslint';

import '../../../../__tests__/utils/_tester';
import rule from '../../index';

const tester = new RuleTester({
	parser: require.resolve('@typescript-eslint/parser'),
	parserOptions: { ecmaVersion: 2022, sourceType: 'module' },
});

const invalid = (code: string, api: string) => ({
	code,
	errors: [{ messageId: 'subprocess', data: { api } }],
});

const child = "import * as cp from 'node:child_process';";
const fake = 'const fakeSpawn = () => ({ status: 0 });';
const spy = "jest.spyOn(cp, 'spawnSync').mockReturnValue({});";
const spawn = "cp.spawnSync('bash', ['run.sh']);";
const gitStatus = "cp.spawnSync('git', ['status']);";

tester.run('no-subprocess-in-tests', rule, {
	valid: [
		`${child} beforeEach(() => { if (!process.env.MOCK_GIT) throw new Error(); ${spy} }); it('guarded', () => { ${gitStatus} });`,
		`${child} beforeAll(() => { try { throw new Error(); } catch {} ${spy} }); it('mock', () => { ${gitStatus} });`,
		`${child} beforeEach(() => { ${spy} if (!process.env.MOCK_GIT) return; }); it('mock', () => { ${gitStatus} });`,
		`${child} beforeEach(() => { function helper() { return true; } helper(); ${spy} }); it('mock', () => { ${gitStatus} });`,
		`${child} beforeEach(() => { return ${spy} }); it('mock', () => { ${gitStatus} });`,
		`${child} if (process.env.MOCK_GIT) { ${spy} ${gitStatus} }`,
		`${child} const mockGit = jest.spyOn(cp, 'spawnSync').mockReturnValue({}); ${gitStatus}`,
		`${child} ${fake} jest.spyOn(cp, 'spawnSync').mockImplementation(fakeSpawn as any); ${spawn}`,
		`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.fn() as jest.Mock })); ${spawn}`,
		`${child} jest.spyOn(cp, 'spawnSync').mockImplementation((() => ({ status: 0 })) as typeof cp.spawnSync); ${spawn}`,
		`${child} ${fake} jest.spyOn(cp, 'spawnSync').mockImplementation((fakeSpawn satisfies Function)!); ${spawn}`,
		`${child} jest.mock('node:child_process', () => ({ spawnSync: <jest.Mock>jest.fn() } as Partial<typeof cp>)); ${spawn}`,
		`${child} ${fake} jest.mock('node:child_process', () => ({ spawnSync: jest.fn().mockImplementation(fakeSpawn) })); ${spawn}`,
		`${child} ${fake} jest.spyOn(cp, 'spawnSync').mockImplementation(fakeSpawn); ${spawn}`,
		`${child} jest.spyOn(cp, 'spawnSync').mockImplementation(jest.fn()); ${spawn}`,
		`${child} ${fake} const alias = fakeSpawn; jest.mock('node:child_process', () => ({ spawnSync: jest.fn(alias) })); ${spawn}`,
		`${child} function fakeSpawn() { return {}; } vi.mock('node:child_process', () => ({ spawnSync: vi.fn().mockImplementationOnce(fakeSpawn) })); ${spawn}`,
		`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.fn().mockImplementationOnce(function () { return {}; }) })); ${spawn}`,
		`${child} beforeAll(() => { ${spy} }); describe('nested', () => { test.each([1])('mock', () => { ${spawn} }); });`,
		`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.fn().mockReturnValue({}) })); ${spawn}`,
		`${child} const mockSpawn = jest.fn(); jest.mock('node:child_process', () => ({ spawnSync: mockSpawn })); ${spawn}`,
		`${child} jest.mock('node:child_process', () => ({ spawnSync: (...args) => mockSpawn(...args) })); ${spawn}`,
		`${child} vi.mock('node:child_process', () => ({ ...vi.requireActual('node:child_process'), spawnSync: vi.fn().mockImplementation(() => ({})) })); ${spawn}`,
		`${child} beforeEach(() => { ${spy} }); it('mock', () => { ${spawn} });`,
		`${child} describe('suite', () => { test('mock', () => { ${spawn} }); beforeAll(() => { ${spy} }); });`,
		`${child} beforeEach(() => jest.spyOn(cp, 'spawnSync').mockReturnValue({})); it('mock', () => { ${spawn} });`,
		`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.fn(() => ({})) })); ${spawn}`,
		"import type { ChildProcess } from 'node:child_process';",
		"import { spawn } from 'child_process'; expect(spawn).toHaveBeenCalled();",
		"const fixture = \"require('child_process').execSync('node cli.js')\";",
		"import { spawn } from './process-double'; spawn('node');",
		"import { exec } from 'node:child_process'; function test(exec) { exec('ls'); }",
		"import { exec } from 'child_process'; /child_process/.exec('');",
		"import { spawn } from 'child_process'; jest.mock('child_process'); spawn('node');",
		"import execa from 'execa'; vi.mock('execa', () => vi.fn()); execa('sh');",
		`${child} jest.mock('node:child_process', () => ({ ...jest.requireActual('node:child_process'), spawnSync: jest.fn() })); ${spawn}`,
		`${child} jest.spyOn(cp, 'spawnSync').mockImplementation(() => ({})); ${spawn}`,
		`${child} jest.spyOn(cp, 'spawnSync');`,
		"import { exec } from 'child_process'; const a = b; const b = a; a();",
	],
	invalid: [
		invalid(
			`${child} beforeEach(() => { if (!process.env.MOCK_GIT) return; ${spy} }); it('real', () => { ${gitStatus} });`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} beforeAll(function () { if (!process.env.MOCK_GIT) { return; } ${spy} }); it('real', () => { ${gitStatus} });`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} beforeEach(() => { try { setup(); } catch { return; } ${spy} }); it('real', () => { ${gitStatus} });`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} if (process.env.MOCK_GIT) ${spy} ${gitStatus}`,
			'node:child_process.spawnSync',
		),
		invalid(`${child} process.env.MOCK_GIT && ${spy} ${gitStatus}`, 'node:child_process.spawnSync'),
		invalid(
			`${child} process.env.MOCK_GIT ? jest.spyOn(cp, 'spawnSync').mockReturnValue({}) : null; ${gitStatus}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} beforeEach(() => { if (process.env.MOCK_GIT) { ${spy} } }); it('real', () => { ${gitStatus} });`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} const real = jest.requireActual('node:child_process'); jest.spyOn(cp, 'spawnSync').mockImplementation(real.spawnSync as typeof cp.spawnSync); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} const real = jest.requireActual('node:child_process').spawnSync; jest.spyOn(cp, 'spawnSync').mockImplementation(jest.fn(real)); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} const a = b; const b = a; jest.spyOn(cp, 'spawnSync').mockImplementation(a); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.fn().mockImplementation(jest.requireActual('node:child_process').spawnSync) })); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} jest.mock('node:child_process', () => {
				const real = jest.requireActual('node:child_process');
				return { spawnSync: jest.fn().mockImplementationOnce(real.spawnSync).mockReturnValue({}) };
			}); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} const real = jest.requireActual('node:child_process'); jest.spyOn(cp, 'spawnSync').mockImplementation(real.spawnSync); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.fn(), ...jest.requireActual('node:child_process') })); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} beforeEach(() => { ${spy} }); test('real', cp.spawnSync('bash'));`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} jest.mock('node:child_process', () => ({ spawnSync: jest.requireActual('node:child_process').spawnSync })); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} describe('suite', () => { beforeEach(() => { ${spy} }); it('mock', () => { ${spawn} }); }); it('real', () => { ${spawn} });`,
			'node:child_process.spawnSync',
		),
		invalid(`${child} it('real', () => { ${spawn} ${spy} });`, 'node:child_process.spawnSync'),
		invalid(`${child} beforeEach(() => { ${spy} }); ${spawn}`, 'node:child_process.spawnSync'),
		invalid(
			`${child} (cp.spawnSync as typeof cp.spawnSync)('node');`,
			'node:child_process.spawnSync',
		),
		invalid(
			`${child} it('mock', () => { jest.spyOn(cp, 'spawnSync').mockImplementation(() => ({})); ${spawn} }); it('real', () => { ${spawn} });`,
			'node:child_process.spawnSync',
		),
		{
			code: `${child} ${spawn} cp.exec('ls');`,
			errors: [
				{ messageId: 'subprocess', data: { api: 'node:child_process.spawnSync' } },
				{ messageId: 'subprocess', data: { api: 'node:child_process.exec' } },
			],
		},
		invalid(`${child} ${spawn}`, 'node:child_process.spawnSync'),
		invalid(
			"import { execFileSync as execute } from 'child_process'; execute(process.execPath, ['cli.js']);",
			'child_process.execFileSync',
		),
		invalid(
			"import cp from 'child_process'; cp['execSync']('git status');",
			'child_process.execSync',
		),
		invalid(
			"const { fork: run } = require('node:child_process'); run('./worker');",
			'node:child_process.fork',
		),
		invalid("require('child_process').spawn('sh');", 'child_process.spawn'),
		invalid(
			"const cp = await import('node:child_process'); const start = cp.exec; start('ls');",
			'node:child_process.exec',
		),
		invalid(
			"import { promisify } from 'node:util'; import { execFile } from 'child_process'; const run = promisify(execFile); run('node');",
			'child_process.execFile',
		),
		invalid("import run from 'execa'; run('node');", 'execa'),
		invalid("const { execaSync } = require('execa'); execaSync('bash');", 'execa.execaSync'),
		invalid("import { $ } from 'execa-latest'; $`git status`;", 'execa-latest.$'),
		invalid(
			"jest.mock('child_process'); jest.requireActual('child_process').exec('ls');",
			'child_process.exec',
		),
		invalid(
			`${child} jest.mock('node:child_process', () => ({ ...jest.requireActual('node:child_process'), exec: jest.fn() })); ${spawn}`,
			'node:child_process.spawnSync',
		),
		invalid(`${child} jest.spyOn(cp, 'spawnSync'); ${spawn}`, 'node:child_process.spawnSync'),
		invalid(
			`${child} jest.spyOn(cp, 'exec').mockReturnValue(''); ${spawn}`,
			'node:child_process.spawnSync',
		),
	],
});
