import React from 'react';

import { screen } from '@testing-library/react';

import { renderWithIntl } from '@atlaskit/media-test-helpers/renderWithIntl';
import { skipAutoA11y } from '@atlassian/a11y-jest-testing/skip-decorator';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { type Avatar } from '../../avatar-list';
import { PredefinedAvatarView } from '../../predefined-avatar-view';

describe('PredefinedAvatarView', () => {
	const namelessAvatar: Avatar = { dataURI: 'http://an.avatar.com/453' };
	const otherNamelessAvatar: Avatar = { dataURI: 'http://another.avatar.com/789' };

	describe('header text', () => {
		it('should provide the correct description', () => {
			renderWithIntl(<PredefinedAvatarView avatars={[]} onAvatarSelected={() => {}} />);
			expect(screen.getByRole('heading', { level: 2 }).textContent).toEqual('Default avatars');
		});

		it('should use different caption text when predefinedAvatarsText is passed', () => {
			renderWithIntl(
				<PredefinedAvatarView
					avatars={[]}
					onAvatarSelected={() => {}}
					predefinedAvatarsText="default icons"
				/>,
			);
			expect(screen.getByRole('heading', { level: 2 }).textContent).toEqual('default icons');
		});
	});

	describe('platform_media_a11y_avatar_view_radio_label is on', () => {
		beforeEach(() => {
			passGate('platform_media_a11y_avatar_view_radio_label');
		});

		it('gives each nameless avatar radio a positional accessible name', () => {
			renderWithIntl(
				<PredefinedAvatarView
					avatars={[namelessAvatar, otherNamelessAvatar]}
					onAvatarSelected={() => {}}
				/>,
			);
			expect(screen.getByRole('radio', { name: 'Default avatar option 1' })).toBeInTheDocument();
			expect(screen.getByRole('radio', { name: 'Default avatar option 2' })).toBeInTheDocument();
		});

		it("keeps the avatar's own name as the accessible name when it has one", () => {
			renderWithIntl(
				<PredefinedAvatarView
					avatars={[{ dataURI: 'http://an.avatar.com/1', name: 'Koala' }]}
					onAvatarSelected={() => {}}
				/>,
			);
			expect(screen.getByRole('radio', { name: 'Koala' })).toBeInTheDocument();
		});
	});

	describe('platform_media_a11y_avatar_view_radio_label is off', () => {
		it(
			'leaves nameless avatar radios without an accessible name (legacy behaviour)',
			skipAutoA11y(() => {
				failGate('platform_media_a11y_avatar_view_radio_label');

				renderWithIntl(
					<PredefinedAvatarView avatars={[namelessAvatar]} onAvatarSelected={() => {}} />,
				);
				expect(
					screen.queryByRole('radio', { name: 'Default avatar option 1' }),
				).not.toBeInTheDocument();
				expect(screen.getByRole('radio')).toBeInTheDocument();
			}),
		);
	});
});
