import { RuleTester } from 'eslint';
import { outdent } from 'outdent';

// Imported for its RuleTester.describe setup, which lifts the per-test assertion requirement.
import '../../../../__tests__/utils/_tester';
import rule from '../../index';

// TypeScript syntax such as `as` casts, which the shared Babel-based tester cannot parse.
const tester = new RuleTester({
	parser: require.resolve('@typescript-eslint/parser'),
	parserOptions: {
		ecmaVersion: 2022,
		sourceType: 'module',
	},
} as any);

const TEST_FILE = '/repo/platform/packages/foo/src/__tests__/unit/index.test.ts';
const error = (host: string) => ({ messageId: 'externalRequest', data: { host } });

describe('no-external-network-in-tests (TypeScript)', () => {
	tester.run('no-external-network-in-tests', rule, {
		valid: [
			{
				name: 'a spy given an implementation through a cast',
				code: "(jest.spyOn(global, 'fetch') as jest.Mock).mockResolvedValue({});\nawait fetch('https://api.example.com/users');",
				filename: TEST_FILE,
			},
			{
				name: 'axios spied and called through a cast',
				code: outdent`
					import axios from 'axios';
					jest.spyOn(axios as any, 'get').mockResolvedValue({ data: [] });
					await (axios as any).get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'https spied and called through a cast',
				code: outdent`
					import https from 'https';
					jest.spyOn(https as any, 'get').mockImplementation(() => ({}));
					(https as any).get('https://registry.npmjs.org/react');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'window.fetch replaced through a cast',
				code: outdent`
					beforeEach(() => { (window as any).fetch = jest.fn(); });
					it('loads', async () => { await (window as any).fetch('https://api.example.com/users'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'window.WebSocket replaced through a cast',
				code: outdent`
					beforeEach(() => { (window as any).WebSocket = jest.fn(); });
					const socket = new (window as any).WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
		],
		invalid: [
			{
				name: 'a type-only msw import intercepts nothing',
				code: "import type { RequestHandler } from 'msw';\nawait fetch('https://api.example.com/users');",
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'type-only specifiers from fetch-mock intercept nothing',
				code: "import { type FetchMockStatic } from 'fetch-mock';\nawait fetch('https://api.example.com/users');",
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'WebSocket on a cast window',
				code: `const socket = new (window as any).WebSocket('wss://realtime.example.com');`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'EventSource on a cast globalThis',
				code: `const events = new (globalThis as any).EventSource('https://stream.example.com/events');`,
				filename: TEST_FILE,
				errors: [error('stream.example.com')],
			},
			{
				name: 'fetch on a cast window',
				code: `await (window as any).fetch('https://api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'fetch on a non-null asserted globalThis',
				code: `await globalThis!.fetch('https://api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'axios through a cast',
				code: outdent`
					import axios from 'axios';
					await (axios as any).get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
		],
	});
});
