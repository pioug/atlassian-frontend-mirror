import { hydrateWithAct, ssr } from '@atlaskit/ssr/emotion';

let consoleErrorSpy: jest.SpyInstance;

beforeEach(() => {
	consoleErrorSpy = jest.spyOn(global.console, 'error').mockImplementation(() => {});
});

afterEach(() => {
	consoleErrorSpy.mockRestore();
	jest.resetAllMocks();
});

// A list of warnings that's safe to ignore during ssr
type IgnoredWarningPredicate = (call: string[]) => boolean;

const IgnoredWarnings: IgnoredWarningPredicate[] = [
	([_1, _2]) =>
		_1 === 'Warning: Did not expect server HTML to contain a <%s> in <%s>.%s' && _2 === 'style',
	// @ts-expect-error - TS18048 - Value may be undefined.
	([_1]) => _1.startsWith('Warning: useLayoutEffect does nothing on the server,'),
];

test('should ssr then hydrate example component correctly', async () => {
	const examplePath = require.resolve('../../examples/01-giveKudosLauncher');
	const elem = document.createElement('div');
	const { html, styles } = await ssr(examplePath);

	elem.innerHTML = html;

	await hydrateWithAct(examplePath, elem, styles);

	// ignore warnings caused by emotion's server-side rendering approach
	const mockCalls = consoleErrorSpy.mock.calls.filter((call) =>
		IgnoredWarnings.every((p) => !p(call)),
	);
	expect(mockCalls.length).toBe(0);
});
