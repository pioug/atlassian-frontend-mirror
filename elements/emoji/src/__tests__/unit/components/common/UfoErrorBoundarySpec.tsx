import React from 'react';

import { render, screen } from '@testing-library/react';

import { UfoErrorBoundary } from '../../../../components/common/UfoErrorBoundary';
import { ufoExperiences } from '../../../../util/analytics/ufoExperiences';

describe('UfoErrorBoundary', () => {
	afterEach(() => jest.restoreAllMocks());

	it('renders healthy children without reporting a failure', async () => {
		const experience = ufoExperiences['emoji-selection-recorded'];
		const failure = jest.spyOn(experience, 'failure');

		const { container } = render(
			<UfoErrorBoundary experiences={[experience]}>Emoji content</UfoErrorBoundary>,
		);

		expect(screen.getByText('Emoji content')).toBeInTheDocument();
		expect(failure).not.toHaveBeenCalled();
		await expect(container).toBeAccessible();
	});

	it.each(['\n    in Emoji', null])(
		'reports the error to every experience with component stack %s',
		(componentStack) => {
			const experiences = [
				ufoExperiences['emoji-selection-recorded'],
				ufoExperiences['emoji-uploaded'],
			];
			const failures = experiences.map((experience) =>
				jest.spyOn(experience, 'failure').mockImplementation(),
			);
			const boundary = new UfoErrorBoundary({ experiences });

			boundary.componentDidCatch(new TypeError('Cannot render emoji'), { componentStack });

			for (const failure of failures) {
				expect(failure).toHaveBeenCalledTimes(1);
				expect(failure).toHaveBeenCalledWith({
					metadata: {
						source: 'UfoErrorBoundary',
						reason: 'error',
						error: {
							name: 'TypeError',
							message: 'Cannot render emoji',
							infoStack: componentStack ?? undefined,
						},
					},
				});
			}
		},
	);
});
