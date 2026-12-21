import React from 'react';

import { hydrateRoot } from 'react-dom/client';

import { act } from '@atlassian/testing-library/act';
import { render } from '@atlassian/testing-library/render';
import { waitFor } from '@atlassian/testing-library/wait-for';
import { within } from '@atlassian/testing-library/within';

import MediaSsrExample from '../../../../examples/101-media-ssr';

const auth = {
	clientId: 'example-client',
	token: 'example-token',
	baseUrl: 'https://media.example.test',
};

const mockAuthProvider = jest.fn(async () => auth);
const mockOnRecoverableError = jest.fn();
const mockHydrationInput = jest.fn();
const mockMediaWindow: Window & { __MEDIA_INTERNAL?: { mediaCardSsr?: object } } = window;

jest.mock('@atlaskit/media-test-helpers/mediaClientProvider', () => ({
	createStorybookMediaClientConfig: () => ({ authProvider: mockAuthProvider }),
}));

jest.mock('react-dom/client', () => {
	const original = jest.requireActual<typeof import('react-dom/client')>('react-dom/client');
	return {
		...original,
		hydrateRoot: jest.fn((...[container, children, options]: Parameters<typeof hydrateRoot>) => {
			mockHydrationInput({
				title: container.querySelector('h3')?.textContent,
				preview: container.querySelector('[data-testid="media-image"]')?.getAttribute('src'),
				previewSeed: Object.entries(mockMediaWindow.__MEDIA_INTERNAL?.mediaCardSsr ?? {}),
			});
			const root = original.hydrateRoot(container, children, {
				...options,
				onRecoverableError: mockOnRecoverableError,
			});
			jest.spyOn(root, 'unmount');
			return root;
		}),
	};
});

const mockedHydrateRoot = jest.mocked(hydrateRoot);

beforeEach(() => {
	jest.clearAllMocks();
});

it('renders a media preview in each server tree and disposes each nested root across remounts', async () => {
	expect(Object.entries(mockMediaWindow.__MEDIA_INTERNAL?.mediaCardSsr ?? {})).toEqual([]);

	for (const attempt of [1, 2]) {
		const view = render(<MediaSsrExample />);

		await waitFor(() => expect(mockedHydrateRoot).toHaveBeenCalledTimes(attempt));
		const serverOnly = view.container.querySelector<HTMLElement>('#container-ssr')!;
		expect(within(serverOnly).getAllByTestId('media-image')[0]).toHaveAttribute(
			'src',
			expect.stringContaining('https://media.example.test/'),
		);
		expect(mockHydrationInput).toHaveBeenLastCalledWith({
			title: 'Renderer SSR + Hydration',
			preview: expect.stringContaining('https://media.example.test/'),
			previewSeed: [],
		});
		const root = mockedHydrateRoot.mock.results[attempt - 1]?.value;

		await act(async () => view.unmount());
		expect(root.unmount).toHaveBeenCalledTimes(1);
	}
});

it('does not start hydration when media auth resolves after unmount', async () => {
	let resolveAuth: (value: typeof auth) => void = () => {};
	mockAuthProvider.mockImplementationOnce(() => new Promise((resolve) => (resolveAuth = resolve)));
	const view = render(<MediaSsrExample />);

	view.unmount();
	await act(async () => resolveAuth(auth));

	expect(mockedHydrateRoot).not.toHaveBeenCalled();
});
