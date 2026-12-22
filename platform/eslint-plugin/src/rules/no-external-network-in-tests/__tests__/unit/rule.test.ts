import outdent from 'outdent';

import { tester } from '../../../../__tests__/utils/_tester';
import rule from '../../index';

const TEST_FILE = '/repo/platform/packages/foo/src/__tests__/unit/index.test.ts';
const error = (host: string) => ({ messageId: 'externalRequest', data: { host } });

const FETCH = "await fetch('https://api.example.com/users');";
const AXIOS = "import axios from 'axios';\nawait axios.get('https://api.example.com/users');";
const MOCK_SETUPS = [
	`enableFetchMocks();\n${FETCH}`,
	"import axios from 'axios';\nimport MockAdapter from 'axios-mock-adapter';\nawait axios.get('https://api.example.com/users');",
	"import WS from 'jest-websocket-mock';\nconst socket = new WebSocket('wss://realtime.example.com');",
	"import { Server } from 'mock-socket';\nconst socket = new WebSocket('wss://realtime.example.com');",
	`jest.replaceProperty(global, 'fetch', jest.fn());\n${FETCH}`,
	`vi.replaceProperty(globalThis, 'fetch', vi.fn());\n${FETCH}`,
	`vi.stubGlobal('fetch', vi.fn());\n${FETCH}`,
	"vi.stubGlobal('WebSocket', vi.fn());\nconst socket = new WebSocket('wss://realtime.example.com');",
	`require('jest-fetch-mock').enableMocks();\n${FETCH}`,
	`fetchMock.enableMocks();\n${FETCH}`,
	`import jestFetchMock from 'jest-fetch-mock';\njestFetchMock.enableMocks();\n${FETCH}`,
	`enableMocks();\n${FETCH}`,
	`require('nock');\n${AXIOS}`,
	"import axios from 'axios';\nvi.mock('axios');\nawait axios.get('https://api.example.com/users');",
	`vi.spyOn(global, 'fetch').mockResolvedValue(new Response('{}'));\n${FETCH}`,
	`const spy = jest.spyOn(global, 'fetch');\nspy.mockImplementation(jest.fn());\n${FETCH}`,
	`import fetch from 'node-fetch';\njest.doMock('node-fetch');\n${FETCH}`,
	`global.fetch = jest.fn();\n${FETCH}`,
	`import 'nock';\n${AXIOS}`,
	`import fetch from 'node-fetch';\nimport 'nock';\nawait fetch('https://api.example.com/users');`,
	`import fetch from 'node-fetch';\nconst load = () => { const fetch = jest.fn(); return fetch('https://api.example.com/users'); };`,
	"const load = (axios) => axios.get('https://api.example.com/users');",
	`jest.mock('node-fetch');\nglobal.fetch = require('node-fetch');\n${FETCH}`,
	`const { setupServer } = require('msw/node');\n${FETCH}`,
];

const POLYFILLS = [
	`global.fetch = require('node-fetch');\n${FETCH}`,
	`import { fetch } from 'undici';\nglobalThis.fetch = fetch;\nawait globalThis.fetch('https://api.example.com/users');`,
	`Object.defineProperty(global, 'fetch', { value: require('node-fetch') });\n${FETCH}`,
	`jest.replaceProperty(global, 'fetch', require('node-fetch'));\n${FETCH}`,
	`vi.stubGlobal('fetch', require('node-fetch'));\n${FETCH}`,
];

const NOT_MOCKS = [
	`import 'nock';\n${FETCH}`,
	`jest.mock('msw');\n${FETCH}`,
	`jest.spyOn(global, 'fetch').mockResolvedValueOnce(new Response('{}'));\n${FETCH}`,
	"import { setupServer } from 'msw/node';\nimport { fetch } from 'undici';\nawait fetch('https://api.example.com/users');",
	`jest.mock('constructor');\n${FETCH}`,
];

describe('no-external-network-in-tests', () => {
	tester.run('no-external-network-in-tests', rule, {
		valid: [
			...MOCK_SETUPS.map((code) => ({ code, filename: TEST_FILE })),
			// ----- Local and relative URLs -----
			{ code: `fetch('http://localhost:8080/graphql');`, filename: TEST_FILE },
			{ code: `fetch('http://127.0.0.1:3000/api');`, filename: TEST_FILE },
			{ code: `fetch('http://127.0.0.2:3000/api');`, filename: TEST_FILE },
			{ code: `fetch('http://[::]:3000/api');`, filename: TEST_FILE },
			{ code: `fetch('http://[::1]:3000/api');`, filename: TEST_FILE },
			{ code: `fetch('http://0.0.0.0:3000/api');`, filename: TEST_FILE },
			{ code: `fetch('http://app.localhost/api');`, filename: TEST_FILE },
			{ code: `fetch('/gateway/api/graphql');`, filename: TEST_FILE },
			{ code: `fetch(\`\${baseUrl}/api\`);`, filename: TEST_FILE },
			{ code: `new WebSocket('ws://localhost:1234');`, filename: TEST_FILE },
			// ----- Unknown URLs are left to review -----
			{ code: `fetch(url);`, filename: TEST_FILE },
			{
				code: `let url = 'https://api.example.com'; url = next(); fetch(url);`,
				filename: TEST_FILE,
			},
			// ----- Calls the file mocks are intercepted, not sent -----
			{
				name: 'fetch-mock registered in beforeAll (Jira relay promise test)',
				code: outdent`
					import fetchMock from 'fetch-mock';
					beforeAll(() => {
						fetchMock.mock('http://test.jira-dev.com', { field: 'value' });
					});
					it('claims', async () => {
						map.set(key, fetch('http://test.jira-dev.com'));
					});
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.spyOn(globalThis, fetch)',
				code: outdent`
					beforeEach(() => { jest.spyOn(globalThis, 'fetch').mockResolvedValue(new Response('{}')); });
					it('loads', async () => { await fetch('https://cc-graphql.staging.atl-paas.net/graphql'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'window.fetch replaced, even after the call',
				code: outdent`
					it('loads', async () => { await window.fetch('http://x/cgraphql?q=Hello'); });
					beforeEach(() => { window.fetch = jest.fn(); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.mock(axios)',
				code: outdent`
					import axios from 'axios';
					jest.mock('axios');
					it('loads', async () => { await axios.get('https://api.example.com/users'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'msw server intercepts fetch',
				code: outdent`
					import { setupServer } from 'msw/node';
					const server = setupServer();
					it('loads', async () => { await fetch('https://api.example.com/users'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.mock(node-fetch) covers calls through node-fetch',
				code: outdent`
					import fetch from 'node-fetch';
					jest.mock('node-fetch');
					it('loads', async () => { await fetch('https://api.example.com/users'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.spyOn(axios, get)',
				code: outdent`
					import axios from 'axios';
					jest.spyOn(axios, 'get').mockResolvedValue({ data: [] });
					it('loads', async () => { await axios.get('https://api.example.com/users'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.spyOn(https, request)',
				code: outdent`
					import https from 'https';
					jest.spyOn(https, 'request').mockImplementation(() => ({}));
					it('loads', () => { https.request('https://registry.npmjs.org/react'); });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'a local WebSocket class is not a real client',
				code: outdent`
					class WebSocket { constructor(url) { this.url = url; } }
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.mock(ws) covers WebSocket from ws',
				code: outdent`
					import WebSocket from 'ws';
					jest.mock('ws');
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.mock(axios) covers axios.create instances',
				code: outdent`
					import axios from 'axios';
					jest.mock('axios');
					const client = axios.create();
					await client.get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'jest.mock(node-fetch) covers require(node-fetch).default',
				code: outdent`
					const fetch = require('node-fetch').default;
					jest.mock('node-fetch');
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'a WebSocket mock assigned to a const is not a real client',
				code: outdent`
					const WebSocket = jest.fn();
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'WebSocket from mock-socket is a mock',
				code: outdent`
					import { WebSocket } from 'mock-socket';
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'window.WebSocket replaced with a mock',
				code: outdent`
					beforeEach(() => { window.WebSocket = jest.fn(); });
					const socket = new window.WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'an unrelated class with a URL argument',
				code: `const parsed = new URL('https://api.example.com/users');`,
				filename: TEST_FILE,
			},
			{
				name: 'Object.defineProperty replaces window.fetch',
				code: outdent`
					Object.defineProperty(window, 'fetch', { value: jest.fn(), writable: true });
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'Object.defineProperty replaces the global WebSocket',
				code: outdent`
					Object.defineProperty(globalThis, 'WebSocket', { value: jest.fn() });
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'dotted -test tooling script under scripts',
				code: `await fetch('https://api.bitbucket.org/2.0/repositories');`,
				filename: '/repo/platform/scripts/foo.int-test.mjs',
			},
			{
				name: 'dotted -test tooling script under build',
				code: `await fetch('https://api.bitbucket.org/2.0/repositories');`,
				filename: '/repo/platform/build/check.remote-test.ts',
			},
			{
				name: 'an interpolated host is unknown',
				code: `await fetch(\`https://api.\${env}.example.com/users\`);`,
				filename: TEST_FILE,
			},
			{
				name: 'a fully interpolated host is unknown',
				code: `await fetch(\`https://\${host}/users\`);`,
				filename: TEST_FILE,
			},
			{
				name: 'an interpolated port on localhost',
				code: `await fetch(\`http://localhost:\${port}/users\`);`,
				filename: TEST_FILE,
			},
			{
				name: 'a spy on a client created later in the file',
				code: outdent`
					import axios from 'axios';
					beforeEach(() => { jest.spyOn(client, 'get').mockResolvedValue({ data: [] }); });
					it('loads', async () => { await client.get('https://api.example.com/users'); });
					const client = axios.create();
				`,
				filename: TEST_FILE,
			},
			// ----- Mock registrations and data, not requests -----
			{
				name: 'fetch destructured from a mock is a local binding',
				code: outdent`
					const [, { fetch }] = mockAcp.createHttpStream.mock.calls[0];
					await fetch('https://atlaskit.stg.atlassian.com/acp', { method: 'POST' });
				`,
				filename: TEST_FILE,
			},
			{
				name: 'fetch parameter is a local binding',
				code: `const run = (fetch) => fetch('https://api.example.com/users');`,
				filename: TEST_FILE,
			},
			{
				code: `fetchMock.get('https://api.example.com/users', { status: 200 });`,
				filename: TEST_FILE,
			},
			{
				code: `axiosMock.onGet('https://api.example.com/users').reply(200, []);`,
				filename: TEST_FILE,
			},
			{
				name: 'a local object named axios is not the axios module',
				code: outdent`
					const axios = { get: jest.fn() };
					axios.get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
			},
			{
				name: 'msw http handler is not Node http',
				code: outdent`
					import { http, HttpResponse } from 'msw';
					const handlers = [http.get('https://api.example.com/users', () => HttpResponse.json([]))];
				`,
				filename: TEST_FILE,
			},
			{ code: `expect(link).toHaveAttribute('href', 'https://example.com');`, filename: TEST_FILE },
			{ code: `const href = 'https://atlassian.com';`, filename: TEST_FILE },
			// ----- Files the rule does not apply to -----
			{
				name: 'production source',
				code: `fetch('https://api.atlassian.com/me');`,
				filename: '/repo/platform/packages/foo/src/client.ts',
			},
			{
				name: 'playwright suite',
				code: `fetch('https://api.atlassian.com/me');`,
				filename: '/repo/jira/src/packages/bar/__tests__/playwright/smoke.spec.ts',
			},
			{
				name: 'vr suite',
				code: `fetch('https://api.atlassian.com/me');`,
				filename: '/repo/platform/packages/foo/src/__tests__/vr-tests/foo.test.tsx',
			},
			{
				name: 'CI script named -test under build',
				code: `await fetch('https://api.bitbucket.org/2.0/repositories');`,
				filename: '/repo/platform/services/pipelines-docker-image/build/ci/remote-int-test.mjs',
			},
			{
				name: 'test runner named -test under devtools',
				code: outdent`
					import fetch from 'node-fetch';
					await fetch('https://statlas.prod.atl-paas.net/whiteboard/bundle.json');
				`,
				filename: '/repo/confluence/next/devtools/whiteboard-integration-tests/src/run-test.ts',
			},
			{
				name: 'Confluence __playwright__ suite',
				code: `await fetch('https://api.atlassian.com/me');`,
				filename:
					'/repo/confluence/next/packages/side-navigation/src/__playwright__/admin-navigation-test.ts',
			},
			{
				name: 'fixture',
				code: `fetch('https://api.atlassian.com/me');`,
				filename: '/repo/confluence/next/devtools/x/src/__tests__/__fixtures__/bundle.js',
			},
		],
		invalid: [
			{
				name: 'enableMocks on an unrelated object does not mock fetch',
				code: `apiClient.enableMocks();\n${FETCH}`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'a bare spy calls through to the real fetch',
				code: `jest.spyOn(global, 'fetch');\n${FETCH}`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				code: "import axios from 'axios';\nawait axios.postForm('https://api.example.com/users', data);",
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			...[...POLYFILLS, ...NOT_MOCKS].map((code) => ({
				code,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			})),
			{
				code: `import fetchMock from 'jest-fetch-mock';\nawait fetch('https://api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'a static host with an interpolated path is still checked',
				code: `await fetch(\`https://api.example.com/users/\${id}\`);`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'a helper defined above its axios.create() client',
				code: outdent`
					import axios from 'axios';
					function load() {
						return client.get('https://api.example.com/users');
					}
					const client = axios.create();
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'a global WebSocket mock does not cover ws',
				code: outdent`
					import WS from 'jest-websocket-mock';
					import WebSocket from 'ws';
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'mocking ws does not mock the global WebSocket',
				code: outdent`
					jest.mock('ws');
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'mocking eventsource does not mock the global EventSource',
				code: outdent`
					jest.mock('eventsource');
					const events = new EventSource('https://stream.example.com/events');
				`,
				filename: TEST_FILE,
				errors: [error('stream.example.com')],
			},
			{
				name: 'spying on a client fetch method does not mock the global fetch',
				code: outdent`
					jest.spyOn(apiClient, 'fetch').mockResolvedValue({});
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'node-test file under a build folder is a test',
				code: `await fetch('https://api.atlassian.com/me');`,
				filename:
					'/repo/platform/packages/jira/plan-artifact/build/validate-plan-artifact.node-test.ts',
				errors: [error('api.atlassian.com')],
			},
			{
				name: 'browser-test file under a build folder is a test',
				code: `await fetch('https://api.atlassian.com/me');`,
				filename:
					'/repo/platform/packages/jira/plan-artifact/build/plan-artifact-runtime.browser-test.ts',
				errors: [error('api.atlassian.com')],
			},
			{
				name: 'WebSocket on window',
				code: outdent`
					const socket = new window.WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'EventSource on globalThis',
				code: outdent`
					const events = new globalThis.EventSource('https://stream.example.com/events');
				`,
				filename: TEST_FILE,
				errors: [error('stream.example.com')],
			},
			{
				name: 'WebSocket on global',
				code: outdent`
					const socket = new global.WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'ws required under another name',
				code: outdent`
					const WS = require('ws');
					const socket = new WS('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'ws imported under another name',
				code: outdent`
					import Socket from 'ws';
					const socket = new Socket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'WebSocket renamed on import from ws',
				code: outdent`
					import { WebSocket as Socket } from 'ws';
					const socket = new Socket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'eventsource required under another name',
				code: outdent`
					const ES = require('eventsource');
					const events = new ES('https://stream.example.com/events');
				`,
				filename: TEST_FILE,
				errors: [error('stream.example.com')],
			},
			{
				name: 'WebSocket bound from require(ws).WebSocket',
				code: outdent`
					const WebSocket = require('ws').WebSocket;
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'EventSource bound from require(eventsource).EventSource',
				code: outdent`
					const EventSource = require('eventsource').EventSource;
					const events = new EventSource('https://stream.example.com/events');
				`,
				filename: TEST_FILE,
				errors: [error('stream.example.com')],
			},
			{
				name: 'WebSocket destructured from require(ws)',
				code: outdent`
					const { WebSocket } = require('ws');
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'WebSocket on a ws namespace import',
				code: outdent`
					import * as ws from 'ws';
					const socket = new ws.WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'WebSocket on require(ws) inline',
				code: outdent`
					const socket = new (require('ws').WebSocket)('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'require(node-fetch).default bound to a const',
				code: outdent`
					const fetch = require('node-fetch').default;
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'default called on a required node-fetch binding',
				code: outdent`
					const nodeFetch = require('node-fetch');
					await nodeFetch.default('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'fetch called on an undici namespace import',
				code: outdent`
					import * as undici from 'undici';
					await undici.fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'require(node-fetch) called inline',
				code: outdent`
					await require('node-fetch')('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'fetch called on require(undici) inline',
				code: outdent`
					await require('undici').fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'get called on require(https) inline',
				code: outdent`
					require('https').get('https://registry.npmjs.org/react');
				`,
				filename: TEST_FILE,
				errors: [error('registry.npmjs.org')],
			},
			{
				name: 'get bound from require(https).get',
				code: outdent`
					const get = require('https').get;
					get('https://registry.npmjs.org/react');
				`,
				filename: TEST_FILE,
				errors: [error('registry.npmjs.org')],
			},
			{
				name: 'axios.create instance',
				code: outdent`
					import axios from 'axios';
					const client = axios.create();
					await client.get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'require(axios).default',
				code: outdent`
					const axios = require('axios').default;
					await axios.get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'WebSocket imported from ws',
				code: outdent`
					import WebSocket from 'ws';
					const socket = new WebSocket('wss://realtime.example.com');
				`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'default destructured from require(node-fetch) is a real client',
				code: outdent`
					const { default: fetch } = require('node-fetch');
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'default imported by name from cross-fetch is a real client',
				code: outdent`
					import { default as crossFetch } from 'cross-fetch';
					await crossFetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'fetch destructured from require(undici) is a real client',
				code: outdent`
					const { fetch } = require('undici');
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'mocking node-fetch does not cover undici',
				code: outdent`
					import nodeFetch from 'node-fetch';
					import { fetch } from 'undici';
					jest.mock('node-fetch');
					await nodeFetch('https://mocked.example.com/users');
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'spying on axios.get does not cover axios.post',
				code: outdent`
					import axios from 'axios';
					jest.spyOn(axios, 'get').mockResolvedValue({ data: [] });
					await axios.get('https://mocked.example.com/users');
					await axios.post('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'spying on https.request does not cover https.get',
				code: outdent`
					import https from 'https';
					jest.spyOn(https, 'request').mockImplementation(() => ({}));
					https.request('https://mocked.example.com/hook');
					https.get('https://registry.npmjs.org/react');
				`,
				filename: TEST_FILE,
				errors: [error('registry.npmjs.org')],
			},
			{
				name: 'get destructured from require(https) is a real client',
				code: outdent`
					const { get } = require('https');
					get('https://registry.npmjs.org/react');
				`,
				filename: TEST_FILE,
				errors: [error('registry.npmjs.org')],
			},
			{
				name: 'fetch imported from node-fetch is a real client',
				code: outdent`
					import fetch from 'node-fetch';
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'fetch imported from undici is a real client',
				code: outdent`
					import { fetch } from 'undici';
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'mocking node-fetch does not mock the global fetch',
				code: outdent`
					jest.mock('node-fetch');
					await fetch('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'a fetch mock does not cover axios',
				code: outdent`
					import axios from 'axios';
					import fetchMock from 'fetch-mock';
					await axios.get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				code: `await fetch('https://api.atlassian.com/me');`,
				filename: TEST_FILE,
				errors: [error('api.atlassian.com')],
			},
			{
				code: 'await window.fetch(`https://statlas.prod.atl-paas.net/file.json`);',
				filename: TEST_FILE,
				errors: [error('statlas.prod.atl-paas.net')],
			},
			{
				code: `await globalThis.fetch('http://Example.com:8080/data');`,
				filename: TEST_FILE,
				errors: [error('example.com')],
			},
			{
				name: 'URL held in a const',
				code: outdent`
					const ENDPOINT = 'https://api.atlassian.com/graphql';
					await fetch(ENDPOINT, { method: 'POST' });
				`,
				filename: TEST_FILE,
				errors: [error('api.atlassian.com')],
			},
			{
				code: outdent`
					import axios from 'axios';
					await axios.get('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'axios required under another name',
				code: outdent`
					const client = require('axios');
					await client('https://api.example.com/users');
				`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'real unit test under a build folder',
				code: `await fetch('https://api.atlassian.com/me');`,
				filename: '/repo/platform/build/ci/flake-register-scripts/__tests__/unit/register.test.ts',
				errors: [error('api.atlassian.com')],
			},
			{
				name: 'Node https default import',
				code: outdent`
					import https from 'https';
					https.get('https://registry.npmjs.org/react', () => {});
				`,
				filename: TEST_FILE,
				errors: [error('registry.npmjs.org')],
			},
			{
				name: 'Node http namespace import with node: prefix',
				code: outdent`
					import * as http from 'node:http';
					http.request('http://example.com/hook');
				`,
				filename: TEST_FILE,
				errors: [error('example.com')],
			},
			{
				name: 'Node http required',
				code: outdent`
					const http = require('http');
					http.get('http://example.com/hook');
				`,
				filename: TEST_FILE,
				errors: [error('example.com')],
			},
			{
				name: 'Node https named import',
				code: outdent`
					import { request } from 'https';
					request('https://registry.npmjs.org/react');
				`,
				filename: TEST_FILE,
				errors: [error('registry.npmjs.org')],
			},
			{
				code: `const socket = new WebSocket('wss://realtime.example.com');`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				code: `const events = new EventSource('https://stream.example.com/events');`,
				filename: TEST_FILE,
				errors: [error('stream.example.com')],
			},
			{
				name: 'spec file outside __tests__',
				code: `await fetch('https://api.atlassian.com/me');`,
				filename: '/repo/jira/src/packages/foo/src/foo.spec.ts',
				errors: [error('api.atlassian.com')],
			},
			{
				name: 'Jira-style test.tsx file',
				code: `await fetch('https://api.atlassian.com/me');`,
				filename: '/repo/jira/src/packages/issue/view/src/ui/test.tsx',
				errors: [error('api.atlassian.com')],
			},
			{
				name: 'Confluence-style -test file',
				code: `await fetch('http://x/cgraphql?q=Hello');`,
				filename:
					'/repo/confluence/next/packages/ssr-app/src/helpers/__tests__/interceptor-test.ts',
				errors: [error('x')],
			},
			{
				name: 'uppercase URL scheme',
				code: `await fetch('HTTPS://API.EXAMPLE.COM/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'uppercase WebSocket scheme',
				code: `const socket = new WebSocket('WSS://REALTIME.EXAMPLE.COM');`,
				filename: TEST_FILE,
				errors: [error('realtime.example.com')],
			},
			{
				name: 'escaped slashes in string literal',
				code: `await fetch('https:\\/\\/api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'escaped colon in string literal',
				code: `await fetch('http\\://api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'hex-escaped scheme separator',
				code: `await fetch('http:\\x2f\\x2fapi.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'hex-escaped colon',
				code: `await fetch('http\\x3a//api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'unicode-escaped scheme separator',
				code: `await fetch('http\\u003a\\u002f\\u002fapi.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'code-point unicode-escaped scheme separator',
				code: `await fetch('http\\u{3a}\\u{02f}\\u{2f}api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'octal-escaped scheme separator (non-strict script)',
				code: `fetch('http\\072\\057\\057api.example.com/users');`,
				filename: TEST_FILE,
				parserOptions: { sourceType: 'script' },
				errors: [error('api.example.com')],
			},
			{
				name: 'hex-escaped scheme prefix',
				code: `await fetch('\\x68ttp://api.example.com/users');`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'line continuation inside scheme',
				code: "await fetch('htt\\\np://api.example.com/users');",
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'line continuation inside scheme separator',
				code: "await fetch('http:\\\n//api.example.com/users');",
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
			{
				name: 'escaped scheme separator in template literal',
				code: `await fetch(\`https:\\u002f\\u002fapi.example.com/\${id}\`);`,
				filename: TEST_FILE,
				errors: [error('api.example.com')],
			},
		],
	});
});

it('ignores folders above the working directory, such as a CI clone under /build/', () => {
	const cwd = '/opt/atlassian/pipelines/agent/build/jira';
	const create = (filename: string) =>
		Object.keys(rule.create({ filename, cwd } as unknown as Parameters<typeof rule.create>[0]));
	expect(create(`${cwd}/src/packages/foo/src/foo-test.tsx`)).not.toHaveLength(0);
	expect(create(`${cwd}/build/ci/remote-int-test.mjs`)).toHaveLength(0);
});

describe('fast-path bailout and createOnce lifecycle', () => {
	const cwd = '/repo';
	const testFilename = `${cwd}/platform/packages/foo/src/__tests__/unit/index.test.ts`;

	const createKeysFor = (code: string) =>
		Object.keys(
			rule.create({
				filename: testFilename,
				cwd,
				sourceCode: { text: code },
			} as unknown as Parameters<typeof rule.create>[0]),
		);

	it('bails out with empty listeners for test files that cannot contain an external URL scheme', () => {
		expect(createKeysFor(`await fetch('/rest/api/3/issue');`)).toEqual([]);
		expect(createKeysFor(`// a comment\nawait fetch('//cdn.example.com/a.js');`)).toEqual([]);
		expect(createKeysFor(`const mail = 'mailto:user@example.com';`)).toEqual([]);
		expect(createKeysFor(`const fileUrl = 'file:///tmp/test.json';`)).toEqual([]);
		expect(createKeysFor(`const winPath = 'C:\\\\Users\\\\dev\\\\file.txt';`)).toEqual([]);
	});

	it('registers listeners when source text contains an http/ws scheme or escaped separator', () => {
		expect(createKeysFor(`await fetch('https://api.example.com');`).length).toBeGreaterThan(0);
		expect(createKeysFor(`new WebSocket('WS://example.com');`).length).toBeGreaterThan(0);
		expect(createKeysFor(`await fetch('https:\\/\\/api.example.com');`).length).toBeGreaterThan(0);
		expect(createKeysFor(`await fetch('http\\x3a//api.example.com');`).length).toBeGreaterThan(0);
		expect(createKeysFor("await fetch('http:\\\n//api.example.com');").length).toBeGreaterThan(0);
	});

	it('supports Oxlint createOnce lifecycle, listener forwarding, and per-file state reset', () => {
		const ruleWithCreateOnce = rule as typeof rule & {
			createOnce: (context: {
				filename: string;
				cwd: string;
				sourceCode?: { text: string };
				report: (descriptor: unknown) => void;
			}) => {
				before: () => boolean;
				after: () => void;
				CallExpression: (node: unknown) => void;
				'Program:exit': (node: unknown) => void;
			};
		};
		expect(typeof ruleWithCreateOnce.createOnce).toBe('function');

		const reports: unknown[] = [];
		const mutableContext = {
			filename: testFilename,
			cwd,
			sourceCode: { text: `await fetch('/relative');` },
			report: (descriptor: unknown) => reports.push(descriptor),
		};
		const visitor = ruleWithCreateOnce.createOnce(mutableContext);

		// Skipped because there is no external URL scheme
		expect(visitor.before()).toBe(false);

		const makeFetchCall = (url: string) => ({
			type: 'CallExpression',
			callee: { type: 'Identifier', name: 'fetch' },
			arguments: [{ type: 'Literal', value: url }],
		});

		// File 1: mocked via enableFetchMocks() -> listener runs but reports nothing
		mutableContext.sourceCode = {
			text: `enableFetchMocks();\nawait fetch('https://api.example.com/1');`,
		};
		expect(visitor.before()).toBe(true);
		visitor.CallExpression({
			type: 'CallExpression',
			callee: { type: 'Identifier', name: 'enableFetchMocks' },
			arguments: [],
		});
		visitor.CallExpression(makeFetchCall('https://api.example.com/1'));
		visitor['Program:exit']({});
		visitor.after();
		expect(reports).toEqual([]);

		// File 2: unmocked fetch -> proves file 1's mock state was reset and reports fire
		mutableContext.sourceCode = { text: `await fetch('https://api.example.com/2');` };
		expect(visitor.before()).toBe(true);
		const unmockedNode = makeFetchCall('https://api.example.com/2');
		visitor.CallExpression(unmockedNode);
		visitor['Program:exit']({});
		visitor.after();
		expect(reports).toEqual([
			{
				node: unmockedNode.arguments[0],
				messageId: 'externalRequest',
				data: { host: 'api.example.com' },
			},
		]);

		// Skipped on a non-test file even with an external URL
		mutableContext.filename = `${cwd}/platform/packages/foo/src/index.ts`;
		expect(visitor.before()).toBe(false);
	});
});
