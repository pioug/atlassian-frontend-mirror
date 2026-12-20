import { type Team } from '../types';
import { avatarImages, descriptions, memberNames, names, sampleImage } from './team-data';

export function staticTeamData({
	headerImage = 'None',
	displayName = 'Short',
	members: memberCount = 1,
	description = 'Long',
	isVerified = false,
}: {
	headerImage?: 'None' | 'Picture';
	displayName?: 'Short' | 'Medium' | 'Long' | 'Overlong';
	members?: number;
	description?: 'None' | 'Short' | 'Medium' | 'Long' | 'Overlong';
	isVerified?: boolean;
}): Team {
	return {
		id: 'team-id',
		largeHeaderImageUrl: headerImage === 'Picture' ? sampleImage : undefined,
		// @ts-expect-error - TS2322 - Type 'string | undefined' is not assignable to type 'string'.
		displayName: names[displayName] || names.Short,
		// @ts-expect-error - TS2322 - Type '{ id: string; avatarUrl: string | undefined; fullName: string; }[]' is not assignable to type '{ id: string; fullName: string; avatarUrl: string; }[]'.
		members: memberNames
			.map((name, index) => ({
				id: index.toString(),
				avatarUrl: avatarImages[index % avatarImages.length],
				fullName: name,
			}))
			.slice(0, memberCount),
		// @ts-expect-error - TS2322 - Type 'string | undefined' is not assignable to type 'string'.
		description: description ? descriptions[description] : descriptions.Long,
		isVerified,
	};
}
