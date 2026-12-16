import { atlaskitComponents } from '../../generated/structured-content/atlaskit-components';

export const getAtlaskitComponentsTool = async (): Promise<{
	content: {
		type: string;
		text: string;
	}[];
}> => {
	const components = atlaskitComponents.map((component) => ({
		name: component.name,
		package: component.package,
	}));

	return {
		content: [
			{
				type: 'text',
				text: JSON.stringify(components, null, 2),
			},
		],
	};
};
