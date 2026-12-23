import {
	CallToolRequestSchema,
	ErrorCode,
	ListToolsRequestSchema,
	McpError,
} from '@modelcontextprotocol/sdk/types.js';

type RequestHandler = (
	request: { params: { name: string; arguments?: unknown } },
	extra: Record<string, never>,
) => Promise<unknown>;

const mockRequestHandlers = new Map<unknown, RequestHandler>();
const mockServer = {
	setRequestHandler: jest.fn((schema: unknown, handler: RequestHandler) => {
		mockRequestHandlers.set(schema, handler);
	}),
	connect: jest.fn().mockResolvedValue(undefined),
};

jest.mock('@modelcontextprotocol/sdk/server/index.js', () => ({
	Server: jest.fn(() => mockServer),
}));
jest.mock('@modelcontextprotocol/sdk/server/stdio.js', () => ({
	StdioServerTransport: jest.fn(),
}));
jest.mock('../src/helpers/send-operational-event', () => ({
	sendOperationalEvent: jest.fn(),
}));

// Keep registration, schemas, validation and the planner real. Tool implementations have
// their own fixture tests; mocked handlers let this suite run without generated catalogs.
const toolHandlers = [
	[
		'ads_get_a11y_guidelines',
		'get-a11y-guidelines/get-a11y-guidelines-tool',
		'getA11yGuidelinesTool',
	],
	['ads_get_all_components', 'get-all-components/get-all-components-tool', 'getAllComponentsTool'],
	['ads_search_components', 'search-components/search-components-tool', 'searchComponentsTool'],
	['ads_search_icons', 'search-icons/search-icons-tool', 'searchIconsTool'],
	['ads_search_tokens', 'search-tokens/search-tokens-tool', 'searchTokensTool'],
	['ads_migration_guides', 'migration-guides/migration-guides-tool', 'migrationGuidesTool'],
	['ads_i18n_conversion_guide', 'i18n-conversion/i18n-conversion-tool', 'i18nConversionTool'],
	['ads_get_guidelines', 'get-guidelines/get-guidelines-tool', 'getGuidelinesTool'],
	['ads_get_all_tokens', 'get-all-tokens/get-all-tokens-tool', 'getAllTokensTool'],
	['ads_get_all_icons', 'get-all-icons/get-all-icons-tool', 'getAllIconsTool'],
	['ads_get_lint_rules', 'get-lint-rules/get-lint-rules-tool', 'getLintRulesTool'],
	[
		'atlaskit_get_components',
		'get-atlaskit-components/get-atlaskit-components-tool',
		'getAtlaskitComponentsTool',
	],
	[
		'atlaskit_search_components',
		'search-atlaskit-components/search-atlaskit-components-tool',
		'searchAtlaskitComponentsTool',
	],
	[
		'atlaskit_get_utilities',
		'get-atlaskit-utilities/get-atlaskit-utilities-tool',
		'getAtlaskitUtilitiesTool',
	],
	[
		'atlaskit_search_utilities',
		'search-atlaskit-utilities/search-atlaskit-utilities-tool',
		'searchAtlaskitUtilitiesTool',
	],
	['atlaskit_get_hooks', 'get-atlaskit-hooks/get-atlaskit-hooks-tool', 'getAtlaskitHooksTool'],
	[
		'atlaskit_search_hooks',
		'search-atlaskit-hooks/search-atlaskit-hooks-tool',
		'searchAtlaskitHooksTool',
	],
] as const;

const fixtureResponse = {
	content: [{ type: 'text', text: '[{"name":"Lantern","description":"Fictional record"}]' }],
};
const handlers = new Map<string, jest.Mock>();

function requestHandler(schema: unknown): RequestHandler {
	const handler = mockRequestHandlers.get(schema);
	if (!handler) {
		throw new Error('The server did not register the requested handler.');
	}
	return handler;
}

function callTool(name: string, args?: unknown): Promise<unknown> {
	return requestHandler(CallToolRequestSchema)({ params: { name, arguments: args } }, {});
}

let connectCallCount = 0;

beforeAll(() => {
	for (const [name, modulePath, exportName] of toolHandlers) {
		const handler = jest.fn().mockResolvedValue(fixtureResponse);
		handlers.set(name, handler);
		jest.doMock(`../src/tools/${modulePath}`, () => ({ [exportName]: handler }));
	}
	const originalConsole = { log: console.log, debug: console.debug, warn: console.warn };
	try {
		require('../src/index');
	} finally {
		Object.assign(console, originalConsole);
	}
	connectCallCount = mockServer.connect.mock.calls.length;
});

beforeEach(() => {
	for (const handler of handlers.values()) {
		handler.mockClear();
	}
});

it('registers the full tool inventory with the list-tools handler', async () => {
	const names = [
		'ads_get_a11y_guidelines',
		'ads_get_all_components',
		'ads_plan',
		'ads_search_components',
		'ads_search_icons',
		'ads_search_tokens',
		'ads_migration_guides',
		'ads_i18n_conversion_guide',
		'ads_get_guidelines',
		'ads_get_all_tokens',
		'ads_get_all_icons',
		'ads_get_lint_rules',
		'atlaskit_get_components',
		'atlaskit_search_components',
		'atlaskit_get_utilities',
		'atlaskit_search_utilities',
		'atlaskit_get_hooks',
		'atlaskit_search_hooks',
	];
	await expect(
		requestHandler(ListToolsRequestSchema)({ params: { name: '' } }, {}),
	).resolves.toEqual({
		tools: names.map((name) =>
			expect.objectContaining({ name, inputSchema: expect.objectContaining({ type: 'object' }) }),
		),
	});
	expect(connectCallCount).toBe(1);
});

it('advertises empty inputs for the inventory tools', async () => {
	await expect(
		requestHandler(ListToolsRequestSchema)({ params: { name: '' } }, {}),
	).resolves.toEqual({
		tools: expect.arrayContaining(
			[
				'ads_get_all_components',
				'ads_get_all_tokens',
				'ads_get_all_icons',
				'atlaskit_get_components',
				'atlaskit_get_utilities',
				'atlaskit_get_hooks',
			].map((name) =>
				expect.objectContaining({
					name,
					inputSchema: { type: 'object', properties: {}, additionalProperties: false },
				}),
			),
		),
	});
});

it.each(['ads_analyze_a11y', 'ads_analyze_localhost_a11y', 'ads_suggest_a11y_fixes', 'toString'])(
	'rejects calls to unavailable tool %s',
	async (name) => {
		await expect(callTool(name, {})).rejects.toMatchObject({
			code: ErrorCode.InvalidParams,
			message: expect.stringContaining(`Tool '${name}' not found. Refresh the tool list`),
		});
	},
);

it.each([
	'ads_search_components',
	'ads_search_tokens',
	'ads_search_icons',
	'atlaskit_search_components',
	'atlaskit_search_hooks',
	'atlaskit_search_utilities',
	'ads_get_guidelines',
	'ads_get_lint_rules',
])('normalizes scalar and array queries before dispatching %s', async (name) => {
	await expect(callTool(name, { terms: 'lantern', limit: 1 })).resolves.toEqual(fixtureResponse);
	await expect(callTool(name, { terms: ['lantern'], limit: 1 })).resolves.toEqual(fixtureResponse);
	expect(handlers.get(name)?.mock.calls).toEqual([
		[{ terms: ['lantern'], limit: 1 }],
		[{ terms: ['lantern'], limit: 1 }],
	]);
});

it.each([
	'ads_get_all_components',
	'ads_get_all_tokens',
	'ads_get_all_icons',
	'atlaskit_get_components',
	'atlaskit_get_hooks',
	'atlaskit_get_utilities',
])('dispatches %s without arguments and preserves its complete result', async (name) => {
	await expect(callTool(name)).resolves.toEqual(fixtureResponse);
	expect(handlers.get(name)?.mock.calls).toEqual([[undefined]]);
});

it('normalizes planner queries through the registered schema and reports result counts', async () => {
	const expected = {
		content: [
			{
				type: 'text',
				text: JSON.stringify(
					{
						searchResults: { components: fixtureResponse },
						summary: {
							tokensFound: 0,
							iconsFound: 0,
							componentsFound: 1,
							atlaskitComponentsFound: 0,
						},
					},
					null,
					2,
				),
			},
		],
	};
	await expect(callTool('ads_plan', { components: 'lantern', limit: 1 })).resolves.toEqual(
		expected,
	);
	await expect(callTool('ads_plan', { components: ['lantern'], limit: 1 })).resolves.toEqual(
		expected,
	);
	expect(handlers.get('ads_search_components')?.mock.calls).toEqual([
		[{ terms: ['lantern'], limit: 1 }],
		[{ terms: ['lantern'], limit: 1 }],
	]);
});

it.each([
	{ name: 'empty scalar', terms: '' },
	{ name: 'whitespace scalar', terms: ' \t\n' },
	{ name: 'empty array entry', terms: [''] },
	{ name: 'multiple blank array entries', terms: ['', ' \t\n'] },
])('rejects $name in the planner without dispatching searches', async ({ terms }) => {
	await expect(callTool('ads_plan', { tokens: terms })).resolves.toEqual({
		isError: true,
		content: [
			{
				type: 'text',
				text: 'Error: At least one search type (tokens, icons, components, or atlaskitComponents) must be provided with search terms',
			},
		],
	});
	for (const handler of handlers.values()) {
		expect(handler).not.toHaveBeenCalled();
	}
});

it('returns a validation error envelope without calling a handler with invalid arguments', async () => {
	const args = { terms: 'button', limit: 'two' };
	const result = await callTool('ads_search_components', args);
	expect(result).toEqual({
		content: [{ type: 'text', isError: true, text: expect.any(String) }],
	});
	const { content } = result as { content: { text: string }[] };
	// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
	expect(JSON.parse(content[0].text)).toEqual({
		error: 'Invalid arguments provided',
		validationErrors: [
			{ path: 'limit', message: 'Expected number, received string', code: 'invalid_type' },
		],
		expectedSchema: expect.objectContaining({
			type: 'object',
			required: ['terms'],
			properties: expect.objectContaining({ limit: expect.objectContaining({ type: 'number' }) }),
		}),
		receivedArguments: args,
	});
	expect(handlers.get('ads_search_components')).not.toHaveBeenCalled();
});

it('turns a tool failure into an MCP error instead of returning a successful response', async () => {
	handlers.get('ads_search_components')?.mockRejectedValueOnce(new Error('Fixture failure'));
	const result = callTool('ads_search_components', { terms: ['lantern'] });
	await expect(result).rejects.toBeInstanceOf(McpError);
	await expect(result).rejects.toMatchObject({
		code: -32000,
		message: new McpError(-32000, "Failed to execute 'ads_search_components' tool: Fixture failure")
			.message,
	});
});
