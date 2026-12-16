import React from 'react';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import UIAnalyticsEvent from '@atlaskit/analytics-next/UIAnalyticsEvent';
import noop from '@atlaskit/ds-lib/noop';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render, waitFor } from '@atlassian/testing-library/testing-library/react';

import { type RemovableTagProps, default as Tag } from '../../internal/removable';

const packageName = process.env._PACKAGE_NAME_ as string;
const packageVersion = process.env._PACKAGE_VERSION_ as string;

describe('Tag analytics', () => {
	const tagProps: RemovableTagProps = {
		testId: 'tag',
		text: 'Post Removal Hook',
		removeButtonLabel: 'Remove',
		isRemovable: true,
		onBeforeRemoveAction: () => {
			return true;
		},
		onAfterRemoveAction: noop,
	};

	it('should listen to analytics event on tag removal', async () => {
		const onAtlaskitEvent = jest.fn();
		render(
			<AnalyticsListener onEvent={onAtlaskitEvent} channel="atlaskit">
				<div>
					<Tag {...tagProps} />,
				</div>
			</AnalyticsListener>,
		);
		const expected: UIAnalyticsEvent[] = [
			// Initial click
			new UIAnalyticsEvent({
				payload: {
					action: 'clicked',
					actionSubject: 'button',
					attributes: {
						componentName: 'Pressable',
						packageName,
						packageVersion,
					},
				},
			}),
			// After removal
			new UIAnalyticsEvent({
				payload: {
					action: 'removed',
					actionSubject: 'tag',
					attributes: {
						componentName: 'tag',
						packageName,
						packageVersion,
					},
				},
			}),
		];

		fireEvent.click(screen.getByLabelText('Remove Post Removal Hook'));
		const mock: jest.Mock = onAtlaskitEvent;
		await waitFor(() => {
			expect(mock).toHaveBeenCalledTimes(2);
		});
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(mock.mock.calls[0][0].payload).toEqual(expected[0].payload);
		// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
		expect(mock.mock.calls[1][0].payload).toEqual(expected[1].payload);
	});
});
