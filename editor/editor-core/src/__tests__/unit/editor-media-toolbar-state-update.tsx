import React from 'react';

// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { flushPromises } from '@atlaskit/editor-test-helpers/e2e-helpers';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { storyMediaProviderFactory } from '@atlaskit/editor-test-helpers/media-provider';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
import type { WidthObserver } from '@atlaskit/width-detector/width-observer';
import { screen } from '@atlassian/testing-library/screen';

import Editor from '../../editor';

jest.mock('@atlaskit/width-detector/width-observer', () => {
	const React = jest.requireActual<typeof import('react')>('react');

	return {
		WidthObserver: ({ setWidth }: React.ComponentProps<typeof WidthObserver>) => {
			React.useEffect(() => {
				setWidth(1000);
			}, [setWidth]);
			return null;
		},
	};
});

/**
 * Context:
 * A bug was discovered in the comment editor where if the plugin state of the
 * media plugin changes, the toolbar does not get added.
 *
 * This test confirms the behaviour that if we re-render the editor (with the media state
 * unavailable initially, then it is available) - that the toolbar button is enabled.
 *
 * See `MediaEditorStateCache` for more information on how the workaround is implemented.
 */
describe('media toolbar item', () => {
	it('should enable the toolbar item if the media provider re-renders with it available', async () => {
		const { rerender } = renderWithIntl(
			<Editor
				appearance="comment"
				media={{
					provider: storyMediaProviderFactory({
						includeUploadMediaClientConfig: false,
					}),
					allowMediaSingle: true,
				}}
			/>,
		);

		await flushPromises();

		// Is initially unavailable, but remains rendered to prevent a toolbar layout shift
		const element = screen.getByRole('button', {
			name: 'Add image, video, or file',
		});
		expect(element).toBeDisabled();

		rerender(
			<Editor
				appearance="comment"
				media={{
					provider: storyMediaProviderFactory({
						includeUploadMediaClientConfig: true,
					}),
					allowMediaSingle: true,
				}}
			/>,
		);
		await flushPromises();

		// Updates on state change
		const newElement = screen.getByRole('button', {
			name: 'Add image, video, or file',
		});
		expect(newElement).toBeEnabled();
	});
});
