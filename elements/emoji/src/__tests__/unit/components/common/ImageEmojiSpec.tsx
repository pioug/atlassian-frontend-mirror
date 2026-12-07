import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { ImageEmoji } from '../../../../components/common/ImageEmoji';
import { renderWithIntl } from '../../_testing-library';
import { teamWaveEmoji } from '../_component-test-data';

describe('ImageEmoji', () => {
	it('renders the image with its name and reports both load outcomes', () => {
		const onLoadError = jest.fn();
		const onLoadSuccess = jest.fn();
		renderWithIntl(
			<ImageEmoji emoji={teamWaveEmoji} onLoadError={onLoadError} onLoadSuccess={onLoadSuccess} />,
		);

		const image = screen.getByAltText('Team wave');
		expect(image).toHaveAttribute('src', '/wave.png');
		fireEvent.load(image);
		expect(onLoadSuccess).toHaveBeenCalledWith(expect.objectContaining({ id: 'team-wave' }));
		fireEvent.error(image);
		expect(onLoadError).toHaveBeenCalledWith(
			expect.objectContaining({ id: 'team-wave' }),
			teamWaveEmoji,
			expect.objectContaining({ type: 'error' }),
		);
	});
});
