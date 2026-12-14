import React from 'react';

import { screen } from '@testing-library/react';

import { Text } from '@atlaskit/primitives/compiled/text';

import { mockReactDomWarningGlobal, renderWithIntl } from '../__tests__/_testing-library';
import {
	FlashAnimation,
	type FlashAnimationProps,
	RENDER_FLASHANIMATION_TESTID,
} from './FlashAnimation';

it.each([false, true])('keeps its content accessible with flash set to %s', async (flash) => {
	const { container } = renderWithIntl(
		<FlashAnimation flash={flash}>
			<Text>Reaction added</Text>
		</FlashAnimation>,
	);
	expect(screen.getByText('Reaction added')).toBeVisible();
	await expect(container).toBeAccessible();
});

describe('@atlaskit/reactions/components/FlashAnimation', () => {
	const renderFlash = (props: Partial<FlashAnimationProps> = {}) => (
		<FlashAnimation {...props}>
			<Text>my background will flash</Text>
		</FlashAnimation>
	);
	mockReactDomWarningGlobal();
	jest.useFakeTimers();

	it('should not include flash class', async () => {
		renderWithIntl(renderFlash());
		const elem = await screen.findByTestId(RENDER_FLASHANIMATION_TESTID);
		expect(elem).toBeInTheDocument();

		expect(getComputedStyle(elem).getPropertyValue('animation')).toBeFalsy();
		expect(getComputedStyle(elem).getPropertyValue('animationName')).toBeFalsy();
	});

	it('should include flash class', async () => {
		renderWithIntl(renderFlash({ flash: true }));
		const elem = await screen.findByTestId(RENDER_FLASHANIMATION_TESTID);
		expect(elem).toHaveCompiledCss({
			animationName: 'k9373e0',
			animationDuration: '.7s',
			animationTimingFunction: 'ease-in-out',
		});
	});

	it('keeps the content and caller styling when a flash is turned off', () => {
		const { rerender } = renderWithIntl(renderFlash({ flash: true, className: 'reaction-flash' }));

		rerender(renderFlash({ flash: false, className: 'reaction-flash' }));

		const wrapper = screen.getByTestId(RENDER_FLASHANIMATION_TESTID);
		expect(wrapper).toHaveClass('reaction-flash');
		expect(wrapper).toHaveTextContent('my background will flash');
		expect(wrapper).not.toHaveCompiledCss({ animationDuration: '.7s' });
	});
});
