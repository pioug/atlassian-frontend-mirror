import { screen, waitFor } from '@testing-library/react';

import { cleanup, hydrateWithAct, ssr } from '@atlaskit/ssr/emotion';

let consoleErrorSpy: jest.SpyInstance;

const examplePath = require.resolve('../../../examples/01-feedback-form.tsx');

beforeEach(() => {
	consoleErrorSpy = jest.spyOn(global.console, 'error').mockImplementation(() => {});
});

afterEach(() => {
	// Check cleanup
	cleanup();
	consoleErrorSpy.mockRestore();
	// reset mocks
	jest.resetAllMocks();
});

test('should ssr then hydrate feedback-collector correctly', async () => {
	const elem = document.createElement('div');
	const { html, styles } = await ssr(examplePath);

	elem.innerHTML = html;
	await hydrateWithAct(examplePath, elem, styles);

	// Jest 29 - Added assertion to fix: Jest worker encountered 4 child process exceptions, exceeding retry limit
	// eslint-disable-next-line testing-library/prefer-find-by
	await waitFor(() => screen.getByRole('button'));

	// No other errors from e.g. hydrate
	const mockCalls = consoleErrorSpy.mock.calls;
	expect(mockCalls.length).toBe(0);
});
