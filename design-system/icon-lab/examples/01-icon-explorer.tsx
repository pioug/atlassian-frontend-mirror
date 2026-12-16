/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { Fragment, type SyntheticEvent, useCallback, useEffect, useState } from 'react';

import { css, jsx } from '@compiled/react';

import Code from '@atlaskit/code/code';
import Field from '@atlaskit/form/field';
import Heading from '@atlaskit/heading/heading';
import metadata from '@atlaskit/icon-lab/metadata';
import FlaskIcon from '@atlaskit/icon/core/flask';
import IconTile from '@atlaskit/icon/icon-tile';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';

import IconExplorerCell, { type IconExplorerCellProps } from './utils/new-icon-explorer-cell';

type IconsList = Record<string, IconExplorerCellProps>;

// WARNING
// It is going to be very tempting to move these into some higher level abstraction
// They need to live at the root because of the dynamic imports so webpack resolves
// them correctly

const localIconInfo = Promise.all(
	Object.keys(metadata).map(async (name: string) => {
		const icon = await import(
			/* webpackChunkName: "@atlaskit-internal_icon-lab" */
			`@atlaskit/icon-lab/core/${name}.js`
		);
		return { name, icon: icon.default };
	}),
).then((importedIconData) =>
	importedIconData
		.map((importedIcon) => ({
			[importedIcon.name]: {
				component: importedIcon.icon,
				...metadata[importedIcon.name],
			},
		}))
		.reduce((acc, b) => ({ ...acc, ...b })),
);

const iconExplorerGridStyles = css({
	display: 'flex',
	justifyContent: 'flex-start',
	flexDirection: 'row',
	flexWrap: 'wrap',
});

const noIconsStyles = css({
	paddingBlockEnd: token('space.100'),
	paddingBlockStart: token('space.100'),
	paddingInlineEnd: token('space.100'),
	paddingInlineStart: token('space.100'),
});

const filterIcons = (icons: IconsList, query: string) => {
	const regex = new RegExp(query);
	return Object.keys(icons)
		.map((index) => icons[index])
		.filter((icon) =>
			// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
			[...icon.keywords]
				.map((keyword) => (regex.test(keyword) ? 1 : 0))
				.reduce((allMatches: number, match: number) => allMatches + match, 0),
		);
};

const localIconPromise = localIconInfo;

const IconAllExample = (): JSX.Element => {
	const [singlePurposeLabIcons, setSinglePurposeLabIcons] = useState<IconsList>();
	const [multiPurposeLabIcons, setMultiPurposeLabIcons] = useState<IconsList>();
	const [query, setQuery] = useState('');

	useEffect(() => {
		localIconPromise.then((icons) => {
			// Filter icons object into two categories
			setSinglePurposeLabIcons(
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				Object.fromEntries(
					Object.entries(icons).filter(([_, icon]) => icon.categorization === 'single-purpose'),
				),
			);
			setMultiPurposeLabIcons(
				// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
				Object.fromEntries(
					Object.entries(icons).filter(([_, icon]) => icon.categorization !== 'single-purpose'),
				),
			);
		});
	}, [setSinglePurposeLabIcons, setMultiPurposeLabIcons]);

	const updateQuery = useCallback(
		(newQuery: string) => {
			setQuery(newQuery);
		},
		[setQuery],
	);

	const renderIcons = (allIcons: IconsList) => {
		if (!allIcons) {
			return <div>Loading Icons...</div>;
		}
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		const icons: IconExplorerCellProps[] = filterIcons(allIcons, query);
		return icons.length ? (
			<div css={iconExplorerGridStyles}>
				{icons.map((icon) => (
					<IconExplorerCell {...icon} key={icon.componentName} />
				))}
			</div>
		) : (
			<div css={noIconsStyles}>{`Sorry, we couldn't find any icons matching "${query}".`}</div>
		);
	};

	return (
		<Box padding="space.200">
			<Stack space="space.300">
				<Field
					label="Search for an icon"
					name="icon-search"
					component={({ fieldProps }) => (
						<Textfield
							{...fieldProps}
							value={query}
							key="Icon search"
							onChange={(event: SyntheticEvent<HTMLInputElement>) =>
								updateQuery(event.currentTarget.value)
							}
						/>
					)}
				/>
				<Inline alignBlock="center" space="space.100">
					<IconTile size="small" appearance="green" label="" icon={FlaskIcon} />
					<Heading size="small">
						Icon Lab (exported from <Code>@atlaskit/icon-lab/core/*</Code>)
					</Heading>
				</Inline>
				{singlePurposeLabIcons && filterIcons(singlePurposeLabIcons, query).length > 0 && (
					<Fragment>
						<Heading size="xsmall">{'Single-purpose icons'}</Heading>
						{renderIcons(singlePurposeLabIcons)}
					</Fragment>
				)}
				{multiPurposeLabIcons && filterIcons(multiPurposeLabIcons, query).length > 0 && (
					<Fragment>
						<Heading size="xsmall">{'Multi-purpose icons'}</Heading>
						{renderIcons(multiPurposeLabIcons)}
					</Fragment>
				)}
			</Stack>
		</Box>
	);
};

export default IconAllExample;
