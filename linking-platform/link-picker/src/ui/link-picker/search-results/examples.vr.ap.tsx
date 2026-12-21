import React from 'react';

import { token } from '@atlaskit/tokens';

import { LINK_PICKER_WIDTH_IN_PX } from '../../../common/constants';
import { SearchResults, type SearchResultsProps } from './index';

const NOOP = () => {};

const tabs = [
	{
		tabTitle: 'Confluence',
	},
	{
		tabTitle: 'Jira',
	},
	{
		tabTitle: 'Atlas',
	},
];

const createExample = (props: Partial<SearchResultsProps> = {}): React.ComponentType => {
	return function Example() {
		return (
			<div
				style={{
					border: `${token('border.width', '1px')} solid red`,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/no-imported-style-values -- Ignored via go/DSP-18766
					width: `${LINK_PICKER_WIDTH_IN_PX}px`,
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					['--link-picker-padding-left' as string]: '16px',
					// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
					['--link-picker-padding-right' as string]: '16px',
				}}
			>
				<SearchResults
					linkSearchListId="search-list-id"
					activeTab={0}
					activePlugin={{ resolve: () => Promise.resolve({ data: [] }) }}
					tabs={[]}
					isLoadingResults={false}
					isLoadingPlugins={false}
					selectedIndex={-1}
					activeIndex={-1}
					items={null}
					queryState={{ query: 'atlassian' }}
					handleKeyDown={NOOP}
					handleSelected={NOOP}
					handleTabChange={NOOP}
					handleSearchListOnChange={NOOP}
					retry={NOOP}
					adaptiveHeight={false}
					{...props}
				/>
			</div>
		);
	};
};

export const DefaultExample: React.ComponentType<{}> = createExample();

export const DefaultAdaptiveHeightExample: React.ComponentType<{}> = createExample({
	adaptiveHeight: true,
});

const headingLevelItems = [
	{
		objectId: 'suggested-link',
		name: 'Some Suggested Link',
		url: 'https://atlassian.com',
		container: 'Some Space',
		icon: '',
		iconAlt: '',
	},
];

export const RecentlyViewedWithLevelTwoHeading: React.ComponentType<{}> = createExample({
	adaptiveHeight: true,
	items: headingLevelItems,
	queryState: { query: '' },
	resultHeadingLevel: 2,
});

export const ResultsWithLevelTwoHeading: React.ComponentType<{}> = createExample({
	adaptiveHeight: true,
	items: headingLevelItems,
	resultHeadingLevel: 2,
});

export const LoadingPlugins: React.ComponentType<{}> = createExample({
	isLoadingPlugins: true,
});

export const LoadingPluginsWithAdaptiveHeight: React.ComponentType<{}> = createExample({
	isLoadingPlugins: true,
	adaptiveHeight: true,
});

export const LoadingResultsWithTabs: React.ComponentType<{}> = createExample({
	isLoadingResults: true,
	tabs,
});

export const LoadingResultsWithTabsAdaptive: React.ComponentType<{}> = createExample({
	isLoadingResults: true,
	tabs,
	adaptiveHeight: true,
});

export const NoResults: React.ComponentType<{}> = createExample({
	tabs,
	items: [],
});

export const NoResultsAdaptive: React.ComponentType<{}> = createExample({
	tabs,
	items: [],
	adaptiveHeight: true,
});

export const ErrorExample: React.ComponentType<{}> = createExample({
	error: new Error('Some error!'),
});

export const ShowingResultsWhileLoadingResults = (): React.JSX.Element => {
	const exampleComponents = [1, 2, 3, 4, 5].reduce<React.ComponentType[]>((acc, cur) => {
		const items = new Array(cur)
			.fill({
				objectId: 'id',
				name: 'Some Suggested Link',
				url: 'https://atlassian.com',
				container: 'Some Space',
				lastViewedDate: new Date(Date.now() - 60 * 1000 * 60 * 24 * 5),
				icon: '',
				iconAlt: '',
			})
			.map((item, index) => ({
				...item,
				objectId: `id-${index}`,
			}));

		return [
			...acc,
			createExample({
				isLoadingResults: true,
				items,
			}),
			createExample({
				isLoadingResults: true,
				items,
				tabs,
			}),
		];
	}, []);

	return (
		<div
			style={{
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				display: 'flex',
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				gap: token('space.200'),
				// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
				flexWrap: 'wrap',
			}}
		>
			{exampleComponents.map((Component, i) => (
				<div key={`item-${i}`}>
					<Component />
				</div>
			))}
		</div>
	);
};
