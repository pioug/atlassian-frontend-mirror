import React from 'react';

import { DiProvider, injectable } from 'react-magnetic-di';

import { cssMap } from '@atlaskit/css';
import LightbulbIcon from '@atlaskit/icon/core/lightbulb';
import type { JsonLd } from '@atlaskit/json-ld-types/jsonld';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import {
	UnAuthClient,
	UnAuthClientWithNoAuthFlow,
} from '@atlaskit/link-test-helpers/smart-card/mocks/clients';
import { Box } from '@atlaskit/primitives/compiled/box';
import { CardSSR } from '@atlaskit/smart-card/ssr';
import { token } from '@atlaskit/tokens';

import { default as useSocialProofExperiment } from '../../src/state/hooks/use-social-proof-experiment/index';
import useVrExperimentGateConfig from '../utils/use-vr-experiment-gate-config';
import VRTestWrapper from '../utils/vr-test-wrapper';

const EXPERIMENT = 'platform_sl_3p_unauth_block_v2_exp';

const styles = cssMap({
	wide: { width: '800px' },
	narrow: { width: '320px' },
});

// `UnAuthClient` derives the provider (name, icon, extension key) from the url, like the
// other unauthorised block card VR tests. Dropbox has no dedicated illustration, so it
// covers the general fallback.
const urls = [
	'https://docs.google.com/document/d/1Bm3FqWFYWIKDtm77nEfo4nYe23qbJl4wT2E0S0BVTwA/edit?usp=sharing',
	'https://onedrive.live.com/?cid=DB7D70440F201358&id=DB7D70440F201358%21103&parId=root&o=OneUp',
	'https://www.figma.com/slides/vW47To0dYPnT7jlrJdUd7h/Universal-Create-in-TwC?node-id=asdasdasd',
	'https://atlassian.enterprise.slack.com/archives/C07TNMDEVHC',
	'https://www.dropbox.com/scl/fi/scebraopvx4bni0sechq9/Atlas23_D1_A_0014.jpg?rlkey=asdasdasd',
];

// Same mock, with a long provider name to check wrapping in the copy and button.
class UnAuthClientWithLongName extends UnAuthClient {
	async fetchData(url: string): Promise<JsonLd.Response> {
		const response = await super.fetchData(url);
		return {
			...response,
			data: {
				...response.data,
				generator: {
					...((response.data as JsonLd.Data.BaseData).generator as object),
					name: 'Figma Forge Provisions',
				},
			},
		} as JsonLd.Response;
	}
}

// Same mock, for a provider with auth scope overrides (appify). V2 ignores the flag, so it looks
// like any other provider.
class UnAuthClientWithScopeOverrides extends UnAuthClient {
	async fetchData(url: string): Promise<JsonLd.Response> {
		const response = await super.fetchData(url);
		return {
			...response,
			meta: { ...response.meta, hasScopeOverrides: true },
		} as JsonLd.Response;
	}
}

// Created at module scope so injectable() stays stable across renders.
const withoutSocialProof = injectable(useSocialProofExperiment, () => ({
	connectedPct: undefined,
	isLoading: false,
	tier: 'low' as const,
	isTreatment: false,
}));

const withSocialProof = injectable(useSocialProofExperiment, () => ({
	connectedPct: 60,
	isLoading: false,
	tier: 'not-low' as const,
	isTreatment: true,
}));

// Stand-in for the consumer-provided CompetitorPrompt, an icon like the other CompetitorPrompt VR tests.
const MockCompetitorPrompt = () => (
	<Box testId="competitor-prompt-v2-vr">
		<LightbulbIcon color={token('color.icon.discovery')} label="Competitor Prompt" />
	</Box>
);

type Scenario = {
	Client: typeof UnAuthClient;
	/** Renders a consumer-provided CompetitorPrompt next to the title. */
	hasCompetitorPrompt?: boolean;
	/** Defaults to on. */
	isExperimentEnabled?: boolean;
	url: string;
	width: 'narrow' | 'wide';
};

// One card per example: rendering a single card per VR test keeps snapshots stable.
const createExample = (displayName: string, mock: typeof withSocialProof, scenario: Scenario) => {
	const Example = (): React.JSX.Element => {
		const revision = useVrExperimentGateConfig({
			experiments: [
				{ key: EXPERIMENT, value: { isEnabled: scenario.isExperimentEnabled ?? true } },
			],
		});

		if (!revision) {
			return <VRTestWrapper />;
		}

		return (
			<VRTestWrapper dependencyOverrides={[mock]}>
				<DiProvider use={[mock]}>
					<Box xcss={styles[scenario.width]} key={revision}>
						<SmartCardProvider client={new scenario.Client('staging')}>
							<CardSSR
								appearance="block"
								url={scenario.url}
								CompetitorPrompt={scenario.hasCompetitorPrompt ? MockCompetitorPrompt : undefined}
							/>
						</SmartCardProvider>
					</Box>
				</DiProvider>
			</VRTestWrapper>
		);
	};
	Example.displayName = displayName;
	return Example;
};

type Example = {
	(): React.JSX.Element;
	displayName: string;
};

const scenarios: Record<string, Scenario> = {
	// No auth flow means no Connect action. With the experiment on, V2 keeps its layout but shows
	// the current card's explanation text; with it off, the current card renders.
	NoAuthFlowExperimentOn: {
		Client: UnAuthClientWithNoAuthFlow,
		// @ts-expect-error - TS2322 - Type is not assignable.
		url: urls[0],
		width: 'wide',
		isExperimentEnabled: true,
	},
	NoAuthFlowExperimentOff: {
		Client: UnAuthClientWithNoAuthFlow,
		// @ts-expect-error - TS2322 - Type is not assignable.
		url: urls[0],
		width: 'wide',
		isExperimentEnabled: false,
	},
	// @ts-expect-error - TS2322 - Type is not assignable.
	GoogleDrive: { Client: UnAuthClient, url: urls[0], width: 'wide' },
	// @ts-expect-error - TS2322 - Type is not assignable.
	OneDrive: { Client: UnAuthClient, url: urls[1], width: 'wide' },
	// @ts-expect-error - TS2322 - Type is not assignable.
	Figma: { Client: UnAuthClient, url: urls[2], width: 'wide' },
	// @ts-expect-error - TS2322 - Type is not assignable.
	Slack: { Client: UnAuthClient, url: urls[3], width: 'wide' },
	// @ts-expect-error - TS2322 - Type is not assignable.
	General: { Client: UnAuthClient, url: urls[4], width: 'wide' },
	// @ts-expect-error - TS2322 - Type is not assignable.
	LongName: { Client: UnAuthClientWithLongName, url: urls[4], width: 'wide' },
	// @ts-expect-error - TS2322 - Type is not assignable.
	Narrow: { Client: UnAuthClient, url: urls[0], width: 'narrow' },
	CompetitorPrompt: {
		Client: UnAuthClient,
		// @ts-expect-error - TS2322 - Type is not assignable.
		url: urls[0],
		width: 'wide',
		hasCompetitorPrompt: true,
	},
	// @ts-expect-error - TS2322 - Type is not assignable.
	Appify: { Client: UnAuthClientWithScopeOverrides, url: urls[0], width: 'wide' },
	NarrowCompetitorPrompt: {
		Client: UnAuthClient,
		// @ts-expect-error - TS2322 - Type is not assignable.
		url: urls[0],
		width: 'narrow',
		hasCompetitorPrompt: true,
	},
};

export const BlockCardUnauthorisedV2GoogleDriveWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2GoogleDriveWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.GoogleDrive,
);
export const BlockCardUnauthorisedV2GoogleDriveWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2GoogleDriveWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.GoogleDrive,
);
export const BlockCardUnauthorisedV2OneDriveWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2OneDriveWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.OneDrive,
);
export const BlockCardUnauthorisedV2OneDriveWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2OneDriveWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.OneDrive,
);
export const BlockCardUnauthorisedV2FigmaWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2FigmaWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Figma,
);
export const BlockCardUnauthorisedV2FigmaWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2FigmaWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Figma,
);
export const BlockCardUnauthorisedV2SlackWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2SlackWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Slack,
);
export const BlockCardUnauthorisedV2SlackWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2SlackWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Slack,
);
export const BlockCardUnauthorisedV2GeneralWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2GeneralWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.General,
);
export const BlockCardUnauthorisedV2GeneralWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2GeneralWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.General,
);
export const BlockCardUnauthorisedV2LongNameWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2LongNameWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.LongName,
);
export const BlockCardUnauthorisedV2LongNameWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2LongNameWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.LongName,
);
export const BlockCardUnauthorisedV2NarrowWithoutSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2NarrowWithoutSocialProof',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Narrow,
);
export const BlockCardUnauthorisedV2NarrowWithSocialProof: Example = createExample(
	'BlockCardUnauthorisedV2NarrowWithSocialProof',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Narrow,
);

export const BlockCardUnauthorisedV2NoAuthFlowExperimentOn: Example = createExample(
	'BlockCardUnauthorisedV2NoAuthFlowExperimentOn',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.NoAuthFlowExperimentOn,
);
export const BlockCardUnauthorisedV2NoAuthFlowExperimentOff: Example = createExample(
	'BlockCardUnauthorisedV2NoAuthFlowExperimentOff',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.NoAuthFlowExperimentOff,
);
export const BlockCardUnauthorisedV2CompetitorPrompt: Example = createExample(
	'BlockCardUnauthorisedV2CompetitorPrompt',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.CompetitorPrompt,
);
export const BlockCardUnauthorisedV2NarrowCompetitorPrompt: Example = createExample(
	'BlockCardUnauthorisedV2NarrowCompetitorPrompt',
	withoutSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.NarrowCompetitorPrompt,
);
export const BlockCardUnauthorisedV2Appify: Example = createExample(
	'BlockCardUnauthorisedV2Appify',
	withSocialProof,
	// @ts-expect-error - TS2345 - Argument type is not assignable.
	scenarios.Appify,
);
