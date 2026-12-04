import FeatureGates from '@atlaskit/feature-gate-js-client/feature-gates';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { shouldUseInsetViewer } from '../../../shouldUseInsetViewer';

const GATE = 'cc_comments_inset_media_viewer';
const EXPERIMENT = 'cc_comments_media_viewer_sidebar';

const mockTargetApp = (targetApp: string | undefined) =>
	jest.spyOn(FeatureGates, 'getTargetApp').mockReturnValue(targetApp);

describe('shouldUseInsetViewer', () => {
	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('should be false with the feature gate off, even when useInsetViewer is true or the target app would default it on', () => {
		failGate(GATE);
		mockExpEnabled(EXPERIMENT);
		mockTargetApp('confluence_web');

		expect(shouldUseInsetViewer({ useInsetViewer: true })).toBe(false);
		expect(shouldUseInsetViewer()).toBe(false);
	});

	describe('with the feature gate on', () => {
		beforeEach(() => {
			passGate(GATE);
		});

		// Each row sets the target app and experiment so they would give the opposite answer.
		it.each([
			{ useInsetViewer: true, targetApp: 'jira_web', mockExp: mockExpDisabled },
			{ useInsetViewer: false, targetApp: 'confluence_web', mockExp: mockExpEnabled },
		])(
			'should return useInsetViewer $useInsetViewer when it is set, over the $targetApp default',
			({ useInsetViewer, targetApp, mockExp }) => {
				mockExp(EXPERIMENT);
				mockTargetApp(targetApp);

				expect(shouldUseInsetViewer({ useInsetViewer })).toBe(useInsetViewer);
			},
		);

		it.each(['confluence_web', 'canvas_web', 'cc-databases_web'])(
			'should default to inset in %s with the experiment on, without an exposure',
			(targetApp) => {
				mockExpEnabled(EXPERIMENT);
				mockTargetApp(targetApp);

				expect(shouldUseInsetViewer()).toBe(true);
				expect(shouldUseInsetViewer({})).toBe(true);
				expect(wasExperimentExposed(EXPERIMENT)).toBe(false);
			},
		);

		it('should not default to inset in a target app with the experiment off', () => {
			mockExpDisabled(EXPERIMENT);
			mockTargetApp('confluence_web');

			expect(shouldUseInsetViewer()).toBe(false);
		});

		it.each(['jira_web', undefined])(
			'should not default to inset in %s with the experiment on',
			(targetApp) => {
				mockExpEnabled(EXPERIMENT);
				mockTargetApp(targetApp);

				expect(shouldUseInsetViewer()).toBe(false);
			},
		);
	});
});
