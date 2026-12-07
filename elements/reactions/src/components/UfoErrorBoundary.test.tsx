import React from 'react';

import { render, screen } from '@testing-library/react';

import { UFOExperience } from '@atlaskit/ufo/experience';
import { ExperiencePerformanceTypes, ExperienceTypes } from '@atlaskit/ufo/experience-types';

import { UfoErrorBoundary } from './UfoErrorBoundary';

const experienceConfig = {
	performanceType: ExperiencePerformanceTypes.InlineResult,
	type: ExperienceTypes.Experience,
};

it('renders healthy children without reporting a failed experience', () => {
	const experience = new UFOExperience('reaction-render', experienceConfig);
	const failure = jest.spyOn(experience, 'failure');

	render(
		<UfoErrorBoundary experiences={[experience]}>
			<div>Reaction content</div>
		</UfoErrorBoundary>,
	);

	expect(screen.getByText('Reaction content')).toBeInTheDocument();
	expect(failure).not.toHaveBeenCalled();
});

function FailingReaction(): never {
	throw new TypeError('Reaction failed');
}

it('reports a child render failure and the React component stack to every experience', () => {
	const experiences = [
		new UFOExperience('reaction-render', experienceConfig),
		new UFOExperience('picker-render', experienceConfig),
	];
	const failures = experiences.map((experience) =>
		jest.spyOn(experience, 'failure').mockResolvedValue(null),
	);
	const consoleError = jest.spyOn(console, 'error').mockImplementation(() => {});

	try {
		render(
			<UfoErrorBoundary experiences={experiences}>
				<FailingReaction />
			</UfoErrorBoundary>,
		);

		for (const failure of failures) {
			expect(failure).toHaveBeenCalledTimes(1);
			expect(failure).toHaveBeenCalledWith({
				metadata: {
					source: 'UfoErrorBoundary',
					reason: 'error',
					error: {
						name: 'TypeError',
						message: 'Reaction failed',
						infoStack: expect.stringContaining('FailingReaction'),
					},
				},
			});
		}
	} finally {
		consoleError.mockRestore();
	}
});

it('reports a missing component stack as undefined', () => {
	const experience = new UFOExperience('reaction-render', experienceConfig);
	const failure = jest.spyOn(experience, 'failure').mockResolvedValue(null);
	const boundary = new UfoErrorBoundary({ experiences: [experience] });

	boundary.componentDidCatch(new TypeError('Reaction failed'), { componentStack: null });

	expect(failure).toHaveBeenCalledTimes(1);
	expect(failure).toHaveBeenCalledWith({
		metadata: {
			source: 'UfoErrorBoundary',
			reason: 'error',
			error: {
				name: 'TypeError',
				message: 'Reaction failed',
				infoStack: undefined,
			},
		},
	});
});
