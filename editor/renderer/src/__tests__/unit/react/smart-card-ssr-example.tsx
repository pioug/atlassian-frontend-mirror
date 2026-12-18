import React from 'react';

import { hydrateRoot } from 'react-dom/client';

import { url } from '@atlaskit/media-test-helpers/smart-card-state';
import { act } from '@atlassian/testing-library/act';
import { render } from '@atlassian/testing-library/render';
import { waitFor } from '@atlassian/testing-library/wait-for';
import { within } from '@atlassian/testing-library/within';

import SmartCardSsrExample from '../../../../examples/102-smart-card-ssr';

const mockOnRecoverableError = jest.fn();
const mockServerCard = jest.fn();

jest.mock('react-dom/client', () => {
	const original = jest.requireActual<typeof import('react-dom/client')>('react-dom/client');
	return {
		...original,
		hydrateRoot: jest.fn((...[container, children, options]: Parameters<typeof hydrateRoot>) => {
			mockServerCard(container.querySelector('a[href*="incredible-monorepo/pull-requests/42"]'));
			return original.hydrateRoot(container, children, {
				...options,
				onRecoverableError: mockOnRecoverableError,
			});
		}),
	};
});

it('renders the Smart Card on the server and preserves the same link through hydration', async () => {
	const { container } = render(<SmartCardSsrExample />);
	const serverOnly = container.querySelector<HTMLElement>('#container-ssr')!;
	const hydration = container.querySelector<HTMLElement>('#container-hydration')!;
	const mockedHydrateRoot = jest.mocked(hydrateRoot);

	try {
		await waitFor(() => expect(mockedHydrateRoot).toHaveBeenCalledTimes(1));

		expect(within(serverOnly).getByRole('heading')).toHaveTextContent('Renderer SSR Only');
		expect(within(hydration).getByRole('heading')).toHaveTextContent('Renderer SSR + Hydration');
		expect(serverOnly.querySelector(`a[href="${url}"]`)).toHaveAttribute('href', url);
		expect(hydration.querySelector(`a[href="${url}"]`)).toBe(mockServerCard.mock.lastCall?.[0]);
		expect(mockServerCard.mock.lastCall?.[0]).toHaveAttribute('href', url);
		expect(mockOnRecoverableError).not.toHaveBeenCalled();
	} finally {
		const hydrationResult = mockedHydrateRoot.mock.results[0];
		if (hydrationResult?.type === 'return') {
			await act(async () => hydrationResult.value.unmount());
		}
	}
});
