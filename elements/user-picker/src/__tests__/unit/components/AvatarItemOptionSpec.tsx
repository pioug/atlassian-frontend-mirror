import React, { type ReactNode } from 'react';

import { render, screen } from '@testing-library/react';

import ChevronRightIcon from '@atlaskit/icon/core/chevron-right';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { AvatarItemOption } from '../../../components/AvatarItemOption';
import { type LozengeProps } from '../../../types';

describe('AvatarItemOption', () => {
	describe('option content', () => {
		const primaryText = 'PrimaryText';
		const secondaryText = 'SecondaryText';
		const lozenge: LozengeProps = {
			text: 'in progress',
			appearance: 'inprogress',
		};
		const lozengeHtml: ReactNode = (
			<ChevronRightIcon
				color="currentColor"
				testId="lozenge-chevron-right-icon"
				label="chevron-right"
				size="small"
			/>
		);

		it('renders primary and secondary text', async () => {
			render(
				<AvatarItemOption
					primaryText={primaryText}
					secondaryText={secondaryText}
					avatar={<span>Avatar</span>}
				/>,
			);

			expect(screen.getByText('Avatar')).toBeInTheDocument();
			expect(screen.getByText(primaryText)).toBeInTheDocument();
			expect(screen.getByText(secondaryText)).toBeInTheDocument();
			expect(screen.queryByText(lozenge.text)).not.toBeInTheDocument();
			await expect(document.body).toBeAccessible();
		});

		it('renders a text lozenge when one is supplied', () => {
			render(
				<AvatarItemOption
					primaryText={primaryText}
					secondaryText={secondaryText}
					lozenge={lozenge}
					avatar={<span>Avatar</span>}
				/>,
			);

			expect(screen.getByText(lozenge.text)).toBeInTheDocument();
		});

		it('renders a React node lozenge when one is supplied', () => {
			render(
				<AvatarItemOption
					primaryText={primaryText}
					secondaryText={secondaryText}
					lozenge={lozengeHtml}
					avatar={<span>Avatar</span>}
				/>,
			);

			expect(screen.getByTestId('lozenge-chevron-right-icon')).toBeInTheDocument();
		});
	});

	// Firefox makes a scroll container that overflows a keyboard tab stop. `overflow-x: hidden` on
	// its own computes `overflow-y` to `auto`, which is what made the option text one.
	describe('option text clipping', () => {
		const primaryText = 'PrimaryText';
		const secondaryText = 'SecondaryText';

		const renderOption = () =>
			render(
				<AvatarItemOption
					primaryText={primaryText}
					secondaryText={secondaryText}
					avatar={<span>Avatar</span>}
				/>,
			);

		it('clips the primary and secondary text on both axes when the Firefox tab fix gate is on', () => {
			passGate('platform-user-picker-confdcdev-9336-firefox-tab');
			renderOption();

			for (const text of [primaryText, secondaryText]) {
				expect(screen.getByText(text)).toHaveStyle({ overflow: 'hidden', maxWidth: '100%' });
				expect(screen.getByText(text)).not.toHaveStyle({ overflowX: 'hidden' });
			}
		});

		it('keeps clipping the text on the horizontal axis only when the gate is off', () => {
			failGate('platform-user-picker-confdcdev-9336-firefox-tab');
			renderOption();

			for (const text of [primaryText, secondaryText]) {
				expect(screen.getByText(text)).toHaveStyle({ overflowX: 'hidden' });
				expect(screen.getByText(text)).not.toHaveStyle({ overflow: 'hidden' });
			}
		});
	});
});
