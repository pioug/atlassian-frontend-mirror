import { shouldIgnoreLog } from '@af/suppress-react-warnings';
import { cleanup, hydrateWithAct, ssr } from '@atlaskit/ssr/emotion';
import { screen } from '@atlassian/testing-library/screen';

let consoleErrorSpy: jest.SpyInstance;

beforeEach(() => {
	consoleErrorSpy = jest.spyOn(console, 'error').mockImplementation(() => {});
});

afterEach(() => {
	consoleErrorSpy.mockRestore();
	jest.resetAllMocks();
});

test('should ssr then hydrate example component correctly', async () => {
	const examplePath = require.resolve('../../examples/basic.vr.ap');
	const elem = document.createElement('div');
	const { html, styles } = await ssr(examplePath);
	elem.innerHTML = html;

	await hydrateWithAct(examplePath, elem, styles, true);

	// Wait for our actual component to render following hydration
	await screen.findByTestId('rovo-agent-selector');

	// Assert there's no hydration errors
	const mockCalls = consoleErrorSpy.mock.calls.filter((call) => !shouldIgnoreLog(call));
	expect(mockCalls.length).toBe(0);

	cleanup();
});
