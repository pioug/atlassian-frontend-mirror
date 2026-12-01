import { getAllIconsTool } from '../../src/tools/get-all-icons/get-all-icons-tool';

jest.mock('@atlaskit/icon/metadata-core', () => ({
	__esModule: true,
	default: {
		beacon: {
			componentName: 'BeaconIcon',
			package: '@fiction/icons/beacon',
			categorization: 'single-purpose',
			keywords: ['beacon'],
			status: 'published',
			usage: 'A fictional orbit marker.',
			team: 'Fictional crew',
			sourceOnlyField: 'not part of the public result',
		},
		lantern: {
			componentName: 'LanternIcon',
			package: '@fiction/icons/lantern',
			categorization: 'multi-purpose',
			keywords: ['lantern'],
			status: 'published',
			usage: 'A fictional lantern marker.',
			shouldRecommendSmallIcon: true,
			team: 'Fictional crew',
		},
	},
}));

jest.mock('@atlaskit/icon-lab/metadata', () => ({
	__esModule: true,
	default: {
		harbor: {
			componentName: 'HarborIcon',
			package: '@fiction/lab-icons/harbor',
			categorization: 'single-purpose',
			keywords: ['harbor'],
			status: 'draft',
			usage: 'A fictional harbor marker.',
			team: 'Fictional lab crew',
		},
	},
}));

describe('ads_get_all_icons tool', () => {
	it('returns every core and lab icon as a complete text block, including optional small-icon metadata', async () => {
		expect(await getAllIconsTool()).toEqual({
			content: [
				{
					type: 'text',
					text: JSON.stringify(
						{
							componentName: 'BeaconIcon',
							package: '@fiction/icons/beacon',
							categorization: 'single-purpose',
							keywords: ['beacon'],
							status: 'published',
							usage: 'A fictional orbit marker.',
							team: 'Fictional crew',
						},
						null,
						2,
					),
				},
				{
					type: 'text',
					text: JSON.stringify(
						{
							componentName: 'LanternIcon',
							package: '@fiction/icons/lantern',
							categorization: 'multi-purpose',
							keywords: ['lantern'],
							status: 'published',
							usage: 'A fictional lantern marker.',
							shouldRecommendSmallIcon: true,
							team: 'Fictional crew',
						},
						null,
						2,
					),
				},
				{
					type: 'text',
					text: JSON.stringify(
						{
							componentName: 'HarborIcon',
							package: '@fiction/lab-icons/harbor',
							categorization: 'single-purpose',
							keywords: ['harbor'],
							status: 'draft',
							usage: 'A fictional harbor marker.',
							team: 'Fictional lab crew',
						},
						null,
						2,
					),
				},
			],
		});
	});
});
