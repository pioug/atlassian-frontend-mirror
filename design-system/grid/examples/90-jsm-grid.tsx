/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { css, jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import type MediaAboveLg from '@atlaskit/css/at-rules/media-above-lg';
import type MediaAboveMd from '@atlaskit/css/at-rules/media-above-md';
import type MediaAboveSm from '@atlaskit/css/at-rules/media-above-sm';
import type MediaAboveXs from '@atlaskit/css/at-rules/media-above-xs';
import Field from '@atlaskit/form/field';
import Grid from '@atlaskit/grid/grid';
import { GridItem } from '@atlaskit/grid/grid-item';
import Heading from '@atlaskit/heading/heading';
import HeadingContextProvider from '@atlaskit/heading/heading-context/default';
import { JiraServiceManagementLogoCS as JiraServiceManagementLogo } from '@atlaskit/logo/jira-service-management/logo';
import { Box } from '@atlaskit/primitives/compiled/box';
import { Inline } from '@atlaskit/primitives/compiled/inline';
import { Stack } from '@atlaskit/primitives/compiled/stack';
import Textfield from '@atlaskit/textfield/text-field';
import { token } from '@atlaskit/tokens';
import { useThemeObserver } from '@atlaskit/tokens/use-theme-observer';

import JSMCard from './91-jsm-card';
import JSMConfigCard from './92-jsm-config-card';
import SecondaryCard from './93-jsm-secondary-card';
import IconLink from './95-icon-link';

const responsiveWidthSearchStyles = css({
	minWidth: '100%',
});

const dynamicSizedVerticalPaddingStyles = css({
	justifyContent: 'center',
	paddingBlock: token('space.400'),
	['@media (min-width: 30rem)' satisfies MediaAboveXs]: {
		paddingBlock: token('space.600'),
	},
	['@media (min-width: 48rem)' satisfies MediaAboveSm]: {
		paddingBlock: token('space.800'),
	},
	['@media (min-width: 64rem)' satisfies MediaAboveMd]: {
		paddingBlock: token('space.800'),
	},
	['@media (min-width: 90rem)' satisfies MediaAboveLg]: {
		paddingBlock: token('space.1000'),
	},
});

// Dark wash so the inverse logo and heading stay readable, fading into the page.
const heroStyles = cssMap({
	root: {
		backgroundImage: `linear-gradient(180deg, ${token(
			'color.background.brand.boldest',
		)} 0%, ${token('elevation.surface')} 78%)`,
	},
});

const JSMGrid: () => JSX.Element = () => {
	const { colorMode: theme } = useThemeObserver();
	return (
		<HeadingContextProvider>
			<Box xcss={heroStyles.root}>
				{/* Nav */}
				<Box paddingBlock="space.300" paddingInline="space.400">
					<JiraServiceManagementLogo appearance={theme === 'dark' ? 'brand' : 'inverse'} />
				</Box>
				{/* Search */}
				{/* eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766 */}
				<Box paddingBlock="space.1000" style={{ paddingBlockEnd: 144 }}>
					<Grid maxWidth="wide">
						<GridItem start={{ md: 3 }} span={{ md: 8 }}>
							<Stack space="space.200" alignInline="center">
								<Heading size="large" color="color.text.inverse">
									Welcome to the Internal Help Center
								</Heading>
								<Field
									label="Find help and services"
									name="help-center-search"
									component={({ fieldProps }) => (
										<Textfield {...fieldProps} css={responsiveWidthSearchStyles} type="search" />
									)}
								/>
							</Stack>
						</GridItem>
					</Grid>
				</Box>
			</Box>
			<div css={dynamicSizedVerticalPaddingStyles}>
				<Stack space="space.800">
					<Grid maxWidth="wide">
						<GridItem span={{ sm: 6, md: 4 }}>
							<Stack space="space.300">
								<JSMConfigCard title="Design Collection">
									<IconLink>Join Figma support slack channel</IconLink>
									<IconLink>Join Figma support slack channel</IconLink>
								</JSMConfigCard>
								<JSMConfigCard title="Covid Updates" />
							</Stack>
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<Stack space="space.300">
								<JSMConfigCard title="New hire basics" />
								<JSMConfigCard title="Payroll">
									<IconLink>Join Figma support slack channel</IconLink>
									<IconLink>Request for laptop exchange</IconLink>
								</JSMConfigCard>
							</Stack>
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMConfigCard title="Infra Management" />
						</GridItem>
					</Grid>
					<Grid maxWidth="wide">
						<GridItem>
							<Inline spread="space-between" space="space.0">
								<Heading size="xlarge" as="h2">
									Featured service desks
								</Heading>
							</Inline>
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard iconColor="color.background.information.bold" title="Onboarding" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard iconColor="color.background.brand.bold" title="HR Service Desk" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard title="Travel Service desk" iconColor="color.background.information" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard iconColor="color.background.danger.bold" title="SWAGs" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard iconColor="color.background.warning.bold" title="IT Support" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard title="IT Operations" iconColor="color.background.discovery" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard iconColor="color.background.discovery.bold" title="Sales Ops" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard title="Customer Support" iconColor="color.background.neutral.bold" />
						</GridItem>
						<GridItem span={{ sm: 6, md: 4 }}>
							<JSMCard title="Financial Month End" iconColor="color.background.danger" />
						</GridItem>
					</Grid>
					<Grid maxWidth="wide">
						<GridItem>
							<Inline spread="space-between" space="space.0">
								<Heading size="xlarge" as="h2">
									Recently used forms
								</Heading>
							</Inline>
						</GridItem>
						<GridItem span={{ sm: 4 }}>
							<SecondaryCard />
						</GridItem>
						<GridItem span={{ sm: 4 }}>
							<SecondaryCard />
						</GridItem>
						<GridItem span={{ sm: 4 }}>
							<SecondaryCard />
						</GridItem>
					</Grid>
				</Stack>
			</div>
		</HeadingContextProvider>
	);
};

export default JSMGrid;
