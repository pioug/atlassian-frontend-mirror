export const createDatasourceAdf = (
	options: { columnWidth?: number; layout?: 'full-width' } = {},
): {
	type: string;
	version: number;
	content: (
		| {
				type: string;
				content: {
					type: string;
					text: string;
				}[];
				attrs: {
					level: number;
					url?: undefined;
					datasource?: undefined;
				};
		  }
		| {
				type: string;
				attrs: {
					datasource: {
						id: string;
						parameters: {
							cloudId: string;
							jql: string;
						};
						views: {
							type: string;
							properties: {
								columns: {
									key: string;
									width?: number;
								}[];
							};
						}[];
					};
					layout?: 'full-width';
					level?: undefined;
					url: string;
				};
				content?: undefined;
		  }
	)[];
} => ({
	type: 'doc',
	version: 1,
	content: [
		{
			type: 'heading',
			content: [
				{
					type: 'text',
					text: 'blockCard with jql table datasource',
				},
			],
			attrs: {
				level: 3,
			},
		},
		{
			type: 'blockCard',
			attrs: {
				url: 'https://product-fabric.atlassian.net/issues/?jql=created%20%3E%3D%20-30d%20order%20by%20created%20DESC',
				...(options.layout && { layout: options.layout }),
				datasource: {
					id: 'some-datasource-id',
					parameters: {
						cloudId: 'DUMMY-158c8204-ff3b-47c2-adbb-a0906ccc722b',
						jql: 'project=EDM',
					},
					views: [
						{
							type: 'table',
							properties: {
								columns: ['summary', 'assignee', 'priority', 'labels'].map((key) =>
									options.columnWidth === undefined ? { key } : { key, width: options.columnWidth },
								),
							},
						},
					],
				},
			},
		},
	],
});

export const adf: ReturnType<typeof createDatasourceAdf> = createDatasourceAdf();
