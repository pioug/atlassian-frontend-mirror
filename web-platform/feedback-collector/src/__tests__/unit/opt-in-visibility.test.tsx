import { Buffer } from 'buffer';

import React from 'react';

import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';

import { fg } from '@atlaskit/platform-feature-flags/fg';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import FeedbackCollector, { type Props } from '../../components/FeedbackCollector';

const collector = (props: Partial<Props> = {}) => (
	<FeedbackCollector
		entrypointId="test-feedback-collector"
		showTypeField={false}
		customTextAreaLabel="Feedback"
		additionalFields={[]}
		{...props}
	/>
);

const contactCheckbox = () => screen.getByRole('checkbox', { name: /Atlassian teams can reply/ });
const researchCheckbox = () =>
	screen.getByRole('checkbox', { name: /I'd like to participate in product research/ });

const submitFeedback = async ({ contact = false, research = false } = {}) => {
	fireEvent.change(screen.getByRole('textbox', { name: 'Feedback' }), {
		target: { value: 'Synthetic feedback intercepted by the test' },
	});
	if (contact) fireEvent.click(contactCheckbox());
	if (research) fireEvent.click(researchCheckbox());
	fireEvent.click(screen.getByRole('button', { name: 'Send feedback' }));

	const post = await waitFor(() => {
		const posts = fetchMock.mock.calls.filter(([, options]) => options?.method === 'POST');
		expect(posts).toHaveLength(1);
		return posts[0]!;
	});
	const encoded = JSON.parse(String(post[1]?.body));
	const payload = JSON.parse(Buffer.from(encoded.data, 'base64').toString());
	return payload.feedback.fields;
};

describe('feedback opt-ins', () => {
	beforeEach(() => {
		fetchMock.resetMocks();
		fetchMock.mockResponse('{}');
	});

	it.each([true, false])(
		'shows unchecked opt-ins after delayed identity with the legacy gate %s',
		async (legacyGateEnabled) => {
			passGate('platform_feedback_collector_async_identity_fix');
			if (legacyGateEnabled) {
				passGate('platform.proforma-form-builder-feedback_hupaz');
			} else {
				failGate('platform.proforma-form-builder-feedback_hupaz');
			}
			// The enabled fix bypasses this gate; assert the legacy cohort before rendering.
			expect(fg('platform.proforma-form-builder-feedback_hupaz')).toBe(legacyGateEnabled);
			let resolveIdentity!: (value: string) => void;
			const identity = new Promise<string>((resolve) => {
				resolveIdentity = resolve;
			});
			fetchMock.mockResponse(() => identity);
			const { rerender } = render(collector({ anonymousFeedback: false }));
			const description = screen.getByRole('textbox', { name: 'Feedback' });
			fireEvent.change(description, { target: { value: 'Keep this feedback draft' } });
			description.focus();
			expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
			expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();

			await act(async () => {
				resolveIdentity(JSON.stringify({ account_id: 'test-account-id' }));
			});

			expect(contactCheckbox()).not.toBeChecked();
			expect(researchCheckbox()).not.toBeChecked();
			expect(screen.queryByRole('heading', { name: 'Anonymous feedback' })).not.toBeInTheDocument();
			expect(description).toHaveValue('Keep this feedback draft');
			expect(description).toHaveFocus();
			fireEvent.click(contactCheckbox());
			rerender(collector({ feedbackTitle: 'Updated feedback title' }));
			expect(contactCheckbox()).toBeChecked();
			expect(researchCheckbox()).not.toBeChecked();
			expect(description).toHaveValue('Keep this feedback draft');
			expect(fetchMock).toHaveBeenCalledTimes(1);
			await expect(document.body).toBeAccessible();
		},
	);

	it.each([true, false])(
		'uses a supplied account ID when lookup is %s',
		(shouldGetEntitlementDetails) => {
			passGate('platform_feedback_collector_async_identity_fix');
			render(collector({ atlassianAccountId: 'supplied-account-id', shouldGetEntitlementDetails }));
			expect(contactCheckbox()).not.toBeChecked();
			expect(researchCheckbox()).not.toBeChecked();
			expect(fetchMock).not.toHaveBeenCalled();
		},
	);

	it('honors explicitly anonymous feedback even with a supplied account ID', async () => {
		passGate('platform_feedback_collector_async_identity_fix');
		render(collector({ anonymousFeedback: true, atlassianAccountId: 'supplied-account-id' }));
		expect(await screen.findByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
	});

	it.each(['missing', 'failed'] as const)(
		'stays anonymous after a %s identity lookup even when anonymousFeedback is false',
		async (result) => {
			passGate('platform_feedback_collector_async_identity_fix');
			if (result === 'failed') {
				fetchMock.mockReject(new Error('Identity lookup failed'));
			}
			await act(async () => {
				render(collector({ anonymousFeedback: false }));
			});
			expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
			expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
			expect(fetchMock).toHaveBeenCalledTimes(1);
		},
	);

	it('includes the account ID in feedback context when submitted before the initial lookup finishes', async () => {
		passGate('platform_feedback_collector_async_identity_fix');
		let resolveInitialLookup!: (value: string) => void;
		const initialLookup = new Promise<string>((resolve) => {
			resolveInitialLookup = resolve;
		});
		fetchMock.mockResponseOnce(() => initialLookup);
		fetchMock.mockResponse(async (request) =>
			request.url.endsWith('/me') ? JSON.stringify({ account_id: 'submit-account-id' }) : '{}',
		);
		render(collector({ additionalFields: [{ id: 'customfield_10047', value: 'source: test' }] }));

		const fields = await submitFeedback();

		expect(fields).toContainEqual({
			id: 'customfield_10047',
			value: expect.stringContaining('atlassian-account-id: submit-account-id'),
		});
		expect(fields).toContainEqual({ id: 'aaidOrHash' });
		expect(fetchMock.mock.calls.filter(([url]) => url === '/gateway/api/me')).toHaveLength(2);

		await act(async () => {
			resolveInitialLookup(JSON.stringify({ account_id: 'test-account-id' }));
		});
	});

	it.each([
		[false, false],
		[true, false],
		[false, true],
		[true, true],
	])(
		'submits only the chosen consent values (contact %s, research %s)',
		async (contact, research) => {
			passGate('platform_feedback_collector_async_identity_fix');
			fetchMock.mockResponseOnce(JSON.stringify({ account_id: 'test-account-id' }));
			render(collector());
			await screen.findByRole('checkbox', { name: /Atlassian teams can reply/ });

			const fields = await submitFeedback({ contact, research });

			expect(fields).toEqual(
				expect.arrayContaining([
					{ id: 'customfield_10043', value: [{ id: contact ? '10109' : '10111' }] },
					{ id: 'customfield_10044', value: [{ id: research ? '10110' : '10112' }] },
					{ id: 'aaidOrHash', ...(contact ? { value: 'test-account-id' } : {}) },
				]),
			);
			expect(fetchMock.mock.calls.filter(([url]) => url === '/gateway/api/me')).toHaveLength(1);
		},
	);
});

describe('feedback opt-ins when identity props change', () => {
	beforeEach(() => {
		fetchMock.resetMocks();
		fetchMock.mockResponse(JSON.stringify({ account_id: 'test-account-id' }));
	});

	it('honors current anonymity and supplied identity without remounting', () => {
		passGate('platform_feedback_collector_async_identity_fix');
		const { rerender } = render(collector({ shouldGetEntitlementDetails: false }));
		expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();

		rerender(
			collector({ shouldGetEntitlementDetails: false, atlassianAccountId: 'supplied-account-id' }),
		);
		expect(contactCheckbox()).not.toBeChecked();
		expect(researchCheckbox()).not.toBeChecked();

		rerender(collector({ anonymousFeedback: true, atlassianAccountId: 'supplied-account-id' }));
		expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('does not treat a removed explicit ID as a successful identity lookup', async () => {
		passGate('platform_feedback_collector_async_identity_fix');
		const { rerender } = render(collector({ atlassianAccountId: 'supplied-account-id' }));
		expect(
			await screen.findByRole('checkbox', { name: /Atlassian teams can reply/ }),
		).not.toBeChecked();

		rerender(collector());

		expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
		expect(fetchMock).not.toHaveBeenCalled();
	});

	it.each([
		['lookup is disabled', { shouldGetEntitlementDetails: false }],
		['anonymous feedback is requested', { anonymousFeedback: true }],
	] as const)('stops using the resolved identity when %s', async (_, props) => {
		passGate('platform_feedback_collector_async_identity_fix');
		const { rerender } = render(collector());
		await screen.findByRole('checkbox', { name: /Atlassian teams can reply/ });

		rerender(collector(props));

		expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});

	it.each([
		['lookup is disabled', { shouldGetEntitlementDetails: false }],
		['anonymous feedback is requested', { anonymousFeedback: true }],
	] as const)('keeps opt-ins hidden when %s during identity lookup', async (_, props) => {
		passGate('platform_feedback_collector_async_identity_fix');
		let resolveIdentity!: (value: string) => void;
		fetchMock.mockResponse(
			() =>
				new Promise<string>((resolve) => {
					resolveIdentity = resolve;
				}),
		);
		const { rerender } = render(collector());
		rerender(collector(props));

		await act(async () => {
			resolveIdentity(JSON.stringify({ account_id: 'test-account-id' }));
		});

		expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
		expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
		expect(fetchMock).toHaveBeenCalledTimes(1);
	});
});

describe('feedback opt-ins when the async identity fix is disabled', () => {
	beforeEach(() => {
		fetchMock.resetMocks();
		fetchMock.mockResponse('{}');
	});

	it.each([true, false])(
		'preserves delayed identity behavior with the legacy gate %s',
		async (legacyGateEnabled) => {
			failGate('platform_feedback_collector_async_identity_fix');
			if (legacyGateEnabled) {
				passGate('platform.proforma-form-builder-feedback_hupaz');
			} else {
				failGate('platform.proforma-form-builder-feedback_hupaz');
			}
			let resolveIdentity!: (value: string) => void;
			const identity = new Promise<string>((resolve) => {
				resolveIdentity = resolve;
			});
			fetchMock.mockResponse(() => identity);
			render(collector({ anonymousFeedback: false }));
			expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
			expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();

			await act(async () => {
				resolveIdentity(JSON.stringify({ account_id: 'test-account-id' }));
			});

			if (legacyGateEnabled) {
				expect(contactCheckbox()).not.toBeChecked();
				expect(researchCheckbox()).not.toBeChecked();
				expect(
					screen.queryByRole('heading', { name: 'Anonymous feedback' }),
				).not.toBeInTheDocument();
			} else {
				expect(screen.getByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
				expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
			}
		},
	);

	it.each([true, false])(
		'preserves supplied identity behavior with the legacy gate %s',
		async (legacyGateEnabled) => {
			failGate('platform_feedback_collector_async_identity_fix');
			if (legacyGateEnabled) {
				passGate('platform.proforma-form-builder-feedback_hupaz');
			} else {
				failGate('platform.proforma-form-builder-feedback_hupaz');
			}
			render(collector({ atlassianAccountId: 'supplied-account-id' }));

			expect(
				await screen.findByRole('checkbox', { name: /Atlassian teams can reply/ }),
			).not.toBeChecked();
			expect(researchCheckbox()).not.toBeChecked();
			expect(fetchMock).not.toHaveBeenCalled();
		},
	);

	it.each([true, false])(
		'preserves explicitly anonymous feedback with the legacy gate %s',
		async (legacyGateEnabled) => {
			failGate('platform_feedback_collector_async_identity_fix');
			if (legacyGateEnabled) {
				passGate('platform.proforma-form-builder-feedback_hupaz');
			} else {
				failGate('platform.proforma-form-builder-feedback_hupaz');
			}
			render(collector({ anonymousFeedback: true, atlassianAccountId: 'supplied-account-id' }));

			expect(await screen.findByRole('heading', { name: 'Anonymous feedback' })).toBeVisible();
			expect(screen.queryByRole('checkbox')).not.toBeInTheDocument();
			expect(fetchMock).not.toHaveBeenCalled();
		},
	);
});
