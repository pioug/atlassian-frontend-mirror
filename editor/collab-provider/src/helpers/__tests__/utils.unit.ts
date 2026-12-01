/* eslint-disable
  @atlaskit/design-system/no-to-match-snapshot,
  @atlaskit/design-system/no-unsafe-inline-snapshot
  -- TODO(IND-4952): existing snapshot tests will be removed in a follow-up cleanup PR.
  See https://hello.atlassian.net/wiki/spaces/afm/pages/7146174189/LDR+Unit+Tests+-+Ban+Snapshot+tests+in+Platform
  and raise concerns in https://atlassian.enterprise.slack.com/archives/C0BD4K40BLH
*/

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import { isGoogleCloudPlatform } from '@atlaskit/atlassian-context/cloud-provider';
import type { SafePlugin } from '@atlaskit/editor-common/safe-plugin';
import { ReplaceStep } from '@atlaskit/editor-prosemirror/transform';
import { Step as ProseMirrorStep } from '@atlaskit/editor-prosemirror/transform-override';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { createEditorState } from '@atlaskit/editor-test-helpers/create-editor-state';
// eslint-disable-next-line import/no-extraneous-dependencies -- Removed import for fixing circular dependencies
import { doc, p } from '@atlaskit/editor-test-helpers/doc-builder';
import { collab as collabPlugin, sendableSteps } from '@atlaskit/prosemirror-collab';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import {
	getAgentProviderId,
	getRestBaseUrl,
	getStepUGCFreeDetails,
	isAIProviderID,
	isGCPtenant,
	logObfuscatedSteps,
	normalizeAgentId,
} from '../utils';
import step from './__fixtures__/clean-step-for-empty-doc.json';

jest.mock('@atlaskit/atlassian-context/cloud-provider', () => ({
	isGoogleCloudPlatform: jest.fn(),
}));

jest.mock<typeof import('@atlaskit/prosemirror-collab')>('@atlaskit/prosemirror-collab', () => {
	const originPC = jest.requireActual<typeof import('@atlaskit/prosemirror-collab')>(
		'@atlaskit/prosemirror-collab',
	);
	return {
		...originPC,
		sendableSteps: jest.fn(),
	};
});

describe('Utils unit tests', () => {
	it('strips UGC from a step', () => {
		const proseMirrorStep = ProseMirrorStep.fromJSON(getSchemaBasedOnStage('stage0'), step);
		expect(getStepUGCFreeDetails(proseMirrorStep)).toEqual({
			contentTypes: 'text',
			type: 'replace',
			stepSizeInBytes: 87,
		});
	});

	it('correctly returns if an id belongs to an agent', () => {
		expect(isAIProviderID('agent:test')).toBe(true);
		expect(isAIProviderID('test')).toBe(false);
		expect(isAIProviderID('test:agent')).toBe(false);
		expect(isAIProviderID('test:agent:')).toBe(false);
	});

	describe('normalizeAgentId', () => {
		it('unwraps an identity user ARI to the bare AAID', () => {
			expect(
				normalizeAgentId('ari:cloud:identity::user/712020:e7a5fef1-25cd-4943-9bff-c725bf3f9804'),
			).toBe('712020:e7a5fef1-25cd-4943-9bff-c725bf3f9804');
		});
		it('returns a bare AAID unchanged', () => {
			expect(normalizeAgentId('712020:e7a5fef1-25cd-4943-9bff-c725bf3f9804')).toBe(
				'712020:e7a5fef1-25cd-4943-9bff-c725bf3f9804',
			);
		});
	});

	describe('getAgentProviderId', () => {
		it('returns undefined for a non-agent step (no agentType)', () => {
			expect(getAgentProviderId({ agentId: '712020:abc' })).toBeUndefined();
			expect(getAgentProviderId({})).toBeUndefined();
		});
		it('keys on the AAID (normalised) when agentId is present', () => {
			expect(getAgentProviderId({ agentType: 'mcp', agentId: '712020:abc' })).toBe(
				'agent:712020:abc',
			);
			expect(
				getAgentProviderId({ agentType: 'mcp', agentId: 'ari:cloud:identity::user/712020:abc' }),
			).toBe('agent:712020:abc');
		});
		it('falls back to the agent type when agentId is absent', () => {
			expect(getAgentProviderId({ agentType: 'mcp' })).toBe('agent:mcp');
			expect(getAgentProviderId({ agentType: 'twg' })).toBe('agent:twg');
		});
	});

	it('returns obfuscated steps', async () => {
		const newState = createEditorState(
			doc(p('Hello New World')),
			collabPlugin({ clientID: 3771180701 }) as SafePlugin<unknown>,
		);
		const oldState = createEditorState(
			doc(p('Hello Old World')),
			collabPlugin({ clientID: 3771180701 }) as SafePlugin<unknown>,
		);

		(sendableSteps as jest.Mock)
			.mockReturnValueOnce({
				steps: [new ReplaceStep(1, 1, oldState.doc.slice(1, oldState.doc.content.size))],
			})
			.mockReturnValueOnce({
				steps: [new ReplaceStep(1, 1, newState.doc.slice(1, newState.doc.content.size))],
			});
		const assert = await logObfuscatedSteps(oldState, newState);

		expect(assert).toHaveProperty('stepsFromOldState');
		expect(assert).toHaveProperty('stepsFromNewState');
		if (assert instanceof Error) {
			throw assert;
		}
		expect(assert).toEqual({
			stepsFromNewState:
				'[{"stepType":{"type":"replace","contentTypes":"paragraph"},"stepContent":[{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Lorem Ips Umdol"}],"attrs":{"localId":null}}]}],"stepPositions":{"from":1,"to":1}}]',
			stepsFromOldState:
				'[{"stepType":{"type":"replace","contentTypes":"paragraph"},"stepContent":[{"type":"doc","content":[{"type":"paragraph","content":[{"type":"text","text":"Lorem Ips Umdol"}],"attrs":{"localId":null}}]}],"stepPositions":{"from":1,"to":1}}]',
		});
	});

	describe('isGCPtenant', () => {
		afterEach(() => {
			jest.restoreAllMocks();
		});

		it.each([
			{ cookies: 'Atl-Ctx-Cloud-Service-Provider=GCP', bifrostGcp: false, expected: true },
			{ cookies: 'Atl-Ctx-Cloud-Service-Provider=GCP', bifrostGcp: true, expected: true },
			{ cookies: 'Atl-Ctx-Cloud-Service-Provider=AWS', bifrostGcp: true, expected: true },
			{ cookies: 'Atl-Ctx-Cloud-Service-Provider=AWS', bifrostGcp: false, expected: false },
			{ cookies: '', bifrostGcp: true, expected: true },
			{ cookies: '', bifrostGcp: false, expected: false },
			{ cookies: 'Atl-Ctx-Cloud-Service-Provider=unknown', bifrostGcp: true, expected: true },
			{ cookies: 'Atl-Ctx-Cloud-Service-Provider=unknown', bifrostGcp: false, expected: false },
			{
				cookies: 'unrelated=value; Atl-Ctx-Cloud-Service-Provider=GCP; another=value',
				bifrostGcp: false,
				expected: true,
			},
			{ cookies: 'Bifrost-Atl-Ctx-Cloud-Service-Provider=GCP', bifrostGcp: false, expected: false },
		])(
			'returns $expected for "$cookies" with Bifrost GCP=$bifrostGcp',
			({ cookies, bifrostGcp, expected }) => {
				jest.spyOn(document, 'cookie', 'get').mockReturnValue(cookies);
				jest.mocked(isGoogleCloudPlatform).mockReturnValue(bifrostGcp);

				expect(isGCPtenant()).toBe(expected);
			},
		);

		it('falls back to the shared detector when cookie access throws', () => {
			jest.spyOn(document, 'cookie', 'get').mockImplementation(() => {
				throw new Error('Cookie access unavailable');
			});
			jest.mocked(isGoogleCloudPlatform).mockReturnValue(true);

			expect(isGCPtenant()).toBe(true);
		});

		it('retains the GCP staging hostname fallback when cloud cookies are unavailable', () => {
			jest.spyOn(document, 'cookie', 'get').mockReturnValue('');
			jest.mocked(isGoogleCloudPlatform).mockReturnValue(false);

			expect(isGCPtenant('test-tenant-cdp-bb0.jira-dev.com')).toBe(true);
			expect(isGCPtenant('test-tenant-gcp.jira-dev.com')).toBe(false);
			expect(isGCPtenant('tenant.atlassian.net')).toBe(false);
		});

		it('recognizes a GCP staging hostname even when the Edge cookie says AWS', () => {
			jest.spyOn(document, 'cookie', 'get').mockReturnValue('Atl-Ctx-Cloud-Service-Provider=AWS');
			jest.mocked(isGoogleCloudPlatform).mockReturnValue(false);

			expect(isGCPtenant('test-tenant-cdp-bb0.jira-dev.com')).toBe(true);
		});
	});
});

describe('getRestBaseUrl', () => {
	const path = '/ncs/cloud-id/activ-id/confluence';

	it('returns the url when path is not set', () => {
		passGate('platform_editor_collab_rest_via_pmr');
		expect(getRestBaseUrl({ url: 'https://tenant.atlassian.net/ccollab' })).toBe(
			'https://tenant.atlassian.net/ccollab',
		);
	});

	it('returns the url when the gate is off', () => {
		failGate('platform_editor_collab_rest_via_pmr');
		expect(getRestBaseUrl({ url: 'https://tenant.atlassian.net/ccollab', path })).toBe(
			'https://tenant.atlassian.net/ccollab',
		);
	});

	describe('when the gate is on and path is set', () => {
		beforeEach(() => {
			passGate('platform_editor_collab_rest_via_pmr');
		});

		it('inserts the path between the origin and the pathname', () => {
			expect(getRestBaseUrl({ url: 'https://tenant.atlassian.net/ccollab', path })).toBe(
				'https://tenant.atlassian.net/ncs/cloud-id/activ-id/confluence/ccollab',
			);
		});

		it('keeps the port of the origin', () => {
			expect(getRestBaseUrl({ url: 'http://localhost:8080/ccollab', path })).toBe(
				'http://localhost:8080/ncs/cloud-id/activ-id/confluence/ccollab',
			);
		});

		it('keeps a trailing slash and a query string of the url', () => {
			expect(getRestBaseUrl({ url: 'https://tenant.atlassian.net/ccollab/?a=1', path })).toBe(
				'https://tenant.atlassian.net/ncs/cloud-id/activ-id/confluence/ccollab/?a=1',
			);
		});

		it('does not duplicate the slash when path ends with a slash', () => {
			expect(
				getRestBaseUrl({ url: 'https://tenant.atlassian.net/ccollab', path: `${path}/` }),
			).toBe('https://tenant.atlassian.net/ncs/cloud-id/activ-id/confluence/ccollab');
		});

		it('supports a url with an origin only', () => {
			expect(getRestBaseUrl({ url: 'https://tenant.atlassian.net', path })).toBe(
				'https://tenant.atlassian.net/ncs/cloud-id/activ-id/confluence',
			);
		});

		it('supports a relative url', () => {
			expect(getRestBaseUrl({ url: '/ccollab', path })).toBe(
				'/ncs/cloud-id/activ-id/confluence/ccollab',
			);
		});
	});
});
