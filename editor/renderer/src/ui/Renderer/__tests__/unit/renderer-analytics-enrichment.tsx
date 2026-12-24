import React from 'react';

import { act, render } from '@testing-library/react';
import createStub from 'raf-stub';
import { IntlProvider } from 'react-intl';

import type { DocNode } from '@atlaskit/adf-schema/doc';
import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { failGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { Renderer } from '../../../../entry-points/renderer-default';

jest.mock('@atlaskit/editor-common/performance-measures', () => ({
	...jest.requireActual<object>('@atlaskit/editor-common/performance-measures'),
	stopMeasure: (_name: string, onComplete?: (duration: number, startTime: number) => void) =>
		onComplete?.(42, 1),
}));

const doc: DocNode = {
	type: 'doc',
	version: 1,
	content: [{ type: 'paragraph', content: [{ type: 'text', text: 'Hello' }] }],
};

describe('Renderer first-in-session analytics', () => {
	afterEach(jest.restoreAllMocks);

	it('emits renderer.rendered marked as first in session', async () => {
		failGate('analytics-next-use-legacy-context');
		const raf = createStub();
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation(raf.add);
		// Force the sampled render event to fire.
		jest.spyOn(Math, 'random').mockReturnValue(0);
		const onRenderedEvent = jest.fn();

		const { container } = render(
			<AnalyticsListener
				channel="editor"
				onEvent={({ payload }) => {
					if (payload.actionSubject === 'renderer' && payload.action === 'rendered') {
						onRenderedEvent(payload.attributes);
					}
				}}
			>
				<IntlProvider locale="en">
					<Renderer document={doc} appearance="full-page" />
				</IntlProvider>
			</AnalyticsListener>,
		);

		act(() => raf.flush());
		expect(onRenderedEvent).toHaveBeenCalledTimes(1);
		expect(onRenderedEvent).toHaveBeenCalledWith(
			expect.objectContaining({ duration: 42, sampleRate: 0.1 }),
		);
		const [attributes] = onRenderedEvent.mock.calls[0];
		expect(attributes.firstInSession).toBe(true);
		await expect(container).toBeAccessible();
	});
});
