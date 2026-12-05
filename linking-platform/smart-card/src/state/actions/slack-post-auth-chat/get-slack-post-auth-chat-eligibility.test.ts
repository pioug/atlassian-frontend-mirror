import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { wasExperimentExposed } from '@atlassian/experiment-test-utils/was-experiment-exposed';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { getSlackPostAuthChatEligibility } from './get-slack-post-auth-chat-eligibility';

const gate = 'platform_sl_slack_post_auth_chat_open_fg';
const experiment = 'platform_sl_slack_post_auth_chat_open_exp';
const candidate = {
	phase: 'post-auth' as const,
	status: 'unauthorized' as const,
	extensionKey: 'slack-object-provider',
	url: 'https://example.slack.com/archives/C123ABC/p1234567890123456?thread_ts=1234567890.123456',
	isRovoChatEnabled: true,
};
const resolved = { ...candidate, phase: 'post-resolution' as const, status: 'resolved' as const };

describe('Slack post-auth chat audience', () => {
	it.each(['slack-object-provider', 'slack-object-provider-vnext'])(
		'identifies %s after auth without exposing the experiment',
		(extensionKey) => {
			passGate(gate);
			expect(getSlackPostAuthChatEligibility({ ...candidate, extensionKey })).toBe('candidate');
			expect(wasExperimentExposed(experiment)).toBe(false);
		},
	);

	it.each([candidate, resolved])('excludes the $phase audience when the gate is off', (context) => {
		failGate(gate);
		expect(getSlackPostAuthChatEligibility(context)).toBe('ineligible');
		expect(wasExperimentExposed(experiment)).toBe(false);
	});

	it.each([
		['channel-only URL', { url: 'https://example.slack.com/archives/C123ABC' }],
		['file URL', { url: 'https://example.slack.com/files/U123/F123/document' }],
		['untrusted host', { url: 'https://example.slack.com.example.org/archives/C123ABC/p1234' }],
		['HTTP URL', { url: 'http://example.slack.com/archives/C123ABC/p1234' }],
		['invalid URL', { url: 'not a URL' }],
		['different provider', { extensionKey: 'google-object-provider' }],
		['missing provider', { extensionKey: undefined }],
		['Rovo unavailable', { isRovoChatEnabled: false }],
	] as const)(
		'excludes %s in both phases without exposing the experiment',
		(_reason, overrides) => {
			passGate(gate);
			expect(getSlackPostAuthChatEligibility({ ...candidate, ...overrides })).toBe('ineligible');
			expect(getSlackPostAuthChatEligibility({ ...resolved, ...overrides })).toBe('ineligible');
			expect(wasExperimentExposed(experiment)).toBe(false);
		},
	);

	it.each(['forbidden', 'pending', 'resolved'] as const)(
		'does not treat an initially %s card as an auth candidate',
		(status) => {
			passGate(gate);
			expect(getSlackPostAuthChatEligibility({ ...candidate, status })).toBe('ineligible');
			expect(wasExperimentExposed(experiment)).toBe(false);
		},
	);

	it.each(['unauthorized', 'forbidden', 'pending', 'errored'] as const)(
		'does not expose the experiment when the refreshed card is %s',
		(status) => {
			passGate(gate);
			expect(getSlackPostAuthChatEligibility({ ...resolved, status })).toBe('ineligible');
			expect(wasExperimentExposed(experiment)).toBe(false);
		},
	);

	it.each(['control', 'treatment'] as const)(
		'exposes the %s cohort only after the initiating link resolves',
		(cohort) => {
			passGate(gate);
			if (cohort === 'treatment') {
				mockExpEnabled(experiment);
			} else {
				mockExpDisabled(experiment);
			}
			expect(getSlackPostAuthChatEligibility(candidate)).toBe('candidate');
			expect(wasExperimentExposed(experiment)).toBe(false);
			expect(getSlackPostAuthChatEligibility(resolved)).toBe(cohort);
			expect(wasExperimentExposed(experiment)).toBe(true);
		},
	);
});
