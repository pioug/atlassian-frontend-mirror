import { type IntlShape } from 'react-intl';

import { EntityType } from '@atlaskit/smart-common/types';

import transformRecommendationsToOptions from '../../utils/transform-recommendations-to-options';

const mockFormatMessage = (descriptor: any) => descriptor.defaultMessage;
const mockIntl: IntlShape = {
	formatMessage: mockFormatMessage,
	defaultLocale: 'en',
} as unknown as IntlShape;

const mockServerUserWorkspaceMember = {
	id: 'id-user',
	avatarUrl: 'https://avatarurl.com',
	description: 'does things',
	displayName: 'group1',
	name: 'user1',
	entityType: EntityType.USER,
	email: 'user@atlassian.com',
	attributes: {
		workspaceMember: true,
	},
};

const mockServerUserCollaborator = {
	id: 'id-user',
	avatarUrl: 'https://avatarurl.com',
	description: 'does things',
	displayName: 'group1',
	name: 'user1',
	entityType: EntityType.USER,
	email: 'user@atlassian.com',
	attributes: {
		isConfluenceExternalCollaborator: true,
	},
};

const mockServerTeam = {
	id: 'id-team',
	avatarUrl: 'https://avatarurl.com',
	description: 'does things',
	displayName: 'team1',
	name: 'team1',
	teamAri: 'team:ari',
	entityType: EntityType.TEAM,
	largeAvatarImageUrl: 'https://large-avatarurl.com',
	smallAvatarImageUrl: 'https://small-avatarurl.com',
	memberCount: 5,
	includesYou: true,
};

const mockServerGroup = {
	id: 'id-group',
	avatarUrl: 'https://avatarurl.com',
	description: 'does things',
	displayName: 'group1',
	name: 'group1',
	entityType: EntityType.GROUP,
	attributes: {
		workSpaceMember: true,
	},
};

describe('transform recommendations to UserPicker options', () => {
	it('preserves the order of mixed user and agent results', async () => {
		const options = await transformRecommendationsToOptions(
			[
				mockServerUserWorkspaceMember,
				{ id: 'agent-1', name: 'Helper', entityType: EntityType.PUBLIC_AGENT, avatarUrl: '' },
				{ ...mockServerUserWorkspaceMember, id: 'user-2' },
			],
			mockIntl,
		);

		expect(options.map(({ id }) => id)).toEqual(['id-user', 'agent-1', 'user-2']);
	});
	it.each([EntityType.PUBLIC_AGENT, EntityType.PRIVATE_AGENT])(
		'should preserve %s agent metadata',
		async (entityType) => {
			const options = await transformRecommendationsToOptions(
				[{ id: 'agent-1', name: 'Helper', entityType, avatarUrl: '', appType: 'agent' }],
				mockIntl,
			);

			expect(options[0]).toEqual(
				expect.objectContaining({
					id: 'agent-1',
					type: 'user',
					entityType,
					appType: 'agent',
				}),
			);
		},
	);
	it('should correctly transform user option workspace member', async () => {
		const options = await transformRecommendationsToOptions(
			[mockServerUserWorkspaceMember],
			mockIntl,
		);

		expect(options).toEqual([
			{
				avatarUrl: 'https://avatarurl.com',
				email: 'user@atlassian.com',
				id: 'id-user',
				lozenge: 'MEMBER',
				name: 'user1',
				type: 'user',
			},
		]);
	});

	it('should correctly transform user option workspace member', async () => {
		const options = await transformRecommendationsToOptions([mockServerUserCollaborator], mockIntl);

		expect(options).toEqual([
			{
				avatarUrl: 'https://avatarurl.com',
				email: 'user@atlassian.com',
				id: 'id-user',
				lozenge: {
					appearance: 'default',
					text: 'GUEST',
					tooltip: 'Guests can only access certain spaces and have limited access to user info.',
				},
				name: 'user1',
				type: 'user',
			},
		]);
	});

	it('should correctly transform team option', async () => {
		const options = await transformRecommendationsToOptions([mockServerTeam], mockIntl);

		expect(options).toEqual([
			{
				avatarUrl: 'https://large-avatarurl.com',
				description: 'does things',
				id: 'id-team',
				includesYou: true,
				memberCount: 5,
				name: 'team1',
				type: 'team',
			},
		]);
	});

	it('should correctly transform group option', async () => {
		const options = await transformRecommendationsToOptions([mockServerGroup], mockIntl);

		expect(options).toEqual([
			{ id: 'id-group', lozenge: undefined, name: 'group1', type: 'group' },
		]);
	});

	// it('should correctly transform user option', async () => {});
});
