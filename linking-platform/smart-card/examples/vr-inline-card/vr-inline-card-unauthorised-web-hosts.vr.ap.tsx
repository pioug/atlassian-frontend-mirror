import { injectable, withDi } from 'react-magnetic-di';

import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';

import ColdCache from './vr-inline-card-unauthorised-social-proof-cold-cache.vr.ap';
import Narrow from './vr-inline-card-unauthorised-social-proof-narrow.vr.ap';

const mockTargetApp = (targetApp: string) =>
	injectable(FeatureGates, { ...FeatureGates, getTargetApp: () => targetApp });

export const JiraInlineCardWithoutSocialProof: typeof ColdCache = withDi(ColdCache, [
	mockTargetApp('jira_web'),
]);

export const AtlasInlineCardWithSocialProof: typeof Narrow = withDi(Narrow, [
	mockTargetApp('atlas_web'),
]);

export const ConfluenceInlineCardWithSocialProof: typeof Narrow = withDi(Narrow, [
	mockTargetApp('confluence_web'),
]);
