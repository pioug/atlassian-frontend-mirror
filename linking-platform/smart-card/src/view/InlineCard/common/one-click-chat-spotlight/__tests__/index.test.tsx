import React, { useMemo, useRef } from 'react';

import { cleanup } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { StorageClient } from '@atlaskit/frontend-utilities/StorageClient';
import {
	createChoreographedContent,
	type ChoreographerHook,
} from '@atlaskit/link-provider/create-choreographed-content';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { mockSimpleIntersectionObserver } from '@atlaskit/link-test-helpers/intersection-observer';
import { mockExp } from '@atlassian/experiment-test-utils/mock-exp';
import { passGate, failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { act } from '@atlassian/testing-library/act';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { userEvent } from '@atlassian/testing-library/user-event';
import { waitFor } from '@atlassian/testing-library/wait-for';

import mockDocument from '../../../../../__fixtures__/document-entity';
import { CardAction } from '../../../../../constants';
import useInvokeClientAction from '../../../../../state/hooks/use-invoke-client-action';
import * as suppression from '../../../../../state/hooks/use-one-click-chat-spotlight-eligibility/suppression';
import useRovoChat from '../../../../../state/hooks/use-rovo-chat';
import useRovoConfig from '../../../../../state/hooks/use-rovo-config';
import { useSmartCardState } from '../../../../../state/store';
import type { InternalCardActionOptions } from '../../../../Card/types';
import { HoverCardComponent } from '../../../../HoverCard/components/HoverCardComponent';
import { InlineRovoActionButton } from '../../rovo-actions-cta';

const mockFire = jest.fn();
const mockCreateEvent = jest.fn(
	(_payload: { action: string; actionSubjectId?: string; attributes: Record<string, string> }) => ({
		context: [],
		clone: () => null,
		fire: mockFire,
	}),
);
const spotlightEvents = () =>
	mockCreateEvent.mock.calls
		.map(([event]) => event)
		.filter((event) => event.actionSubjectId === 'oneClickChatSpotlightV2');
const mockNavigate = jest.fn();
jest.mock('@atlaskit/analytics-next/useAnalyticsEvents', () => ({
	useAnalyticsEvents: () => ({ createAnalyticsEvent: mockCreateEvent }),
}));
jest.mock('../../../../../state/hooks/use-rovo-config');
jest.mock('../../../../../state/hooks/use-rovo-chat');
jest.mock('../../../../../state/hooks/use-invoke-client-action');
jest.mock('../../../../../state/store');
// Keep the exports distinct instead of resolving both PNGs to the shared file mock.
jest.mock('../assets/rovo-snapshot-illustration@2x.png', () => 'spotlight-light.png', {
	virtual: true,
});
jest.mock('../assets/rovo-snapshot-illustration-dark@2x.png', () => 'spotlight-dark.png', {
	virtual: true,
});
jest.mock('../../../../../state/renderers', () => ({ useSmartLinkRenderers: () => ({}) }));
jest.mock('../../../../../state/actions', () => ({
	useSmartCardActions: () => ({ loadMetadata: jest.fn(), register: jest.fn() }),
}));
jest.mock('../../../../HoverCard/components/HoverCardContent', () => ({
	__esModule: true,
	default: () => <div data-testid="preview-content">Preview</div>,
}));

let delivery: 'grant' | 'blocked' | 'pending' = 'grant';
let deliverPending: (() => void) | undefined;
const released = jest.fn();
const useChoreographer: ChoreographerHook = (_messageId, callbacks) => {
	const latest = useRef(callbacks);
	latest.current = callbacks;
	return useMemo(
		() => ({
			startMessage: (attempt: unknown) =>
				new Promise<string>((resolve) => {
					const offer = () => resolve(latest.current.start(attempt) ? 'started' : 'canceled');
					if (delivery === 'pending') deliverPending = offer;
					else if (delivery === 'blocked') resolve('blocked');
					else offer();
				}),
			stopMessage: async () => {
				released();
				latest.current.stop();
				return 'stopped';
			},
		}),
		[],
	);
};

const TestChoreographer = createChoreographedContent(useChoreographer);

const gate = 'platform_sl_one_click_chat_spotlight_v2_fg';
const experiment = 'platform_sl_one_click_chat_spotlight_v2_exp';
const url = 'https://private.example/secret-document';
const mockInvoke = jest.fn();
const sendPromptMessage = jest.fn();

beforeEach(() => {
	delivery = 'grant';
	deliverPending = undefined;
	released.mockClear();
	mockSimpleIntersectionObserver();
	mockCreateEvent.mockClear();
	mockFire.mockClear();
	mockInvoke.mockClear();
	sendPromptMessage.mockClear();
	mockNavigate.mockClear();
	jest.mocked(useRovoChat).mockReturnValue({ isRovoChatEnabled: true, sendPromptMessage });
	jest.mocked(useInvokeClientAction).mockReturnValue(mockInvoke);
	jest.spyOn(suppression, 'getSuppressionStore').mockReturnValue({
		read: () => ({ impressions: [] }),
		impress: () => true,
		dismiss: () => true,
	});
});
afterEach(async () => {
	cleanup();
	await act(async () => {});
	jest.restoreAllMocks();
});

function renderAction(
	provider = 'google-object-provider',
	product: 'CONFLUENCE' | 'JSW' = 'CONFLUENCE',
	actionOptions: InternalCardActionOptions = { hide: false, rovoChatAction: { optIn: true } },
	useAnchor = false,
	withHover = false,
) {
	jest.mocked(useRovoConfig).mockReturnValue({
		product,
		rovoOptions: {
			isRovoEnabled: true,
			isRovoLLMEnabled: true,
		},
	});
	jest.mocked(useSmartCardState).mockReturnValue({
		status: 'resolved',
		details: { ...mockDocument, meta: { ...mockDocument.meta, key: provider } },
	});
	const Wrapper = useAnchor ? 'a' : 'span';
	const action = (
		<Wrapper
			href={useAnchor ? url : undefined}
			role={useAnchor ? undefined : 'presentation'}
			onClick={mockNavigate}
			onKeyPress={mockNavigate}
		>
			<InlineRovoActionButton testId="action" url={url} actionOptions={actionOptions} />
		</Wrapper>
	);
	return render(
		<SmartCardProvider choreographer={TestChoreographer}>
			<IntlProvider locale="en">
				{withHover ? <HoverCardComponent url={url}>{action}</HoverCardComponent> : action}
			</IntlProvider>
		</SmartCardProvider>,
	);
}

it('updates the illustration when the theme changes without recording another impression', async () => {
	const previousMode = document.documentElement.getAttribute('data-color-mode');
	try {
		document.documentElement.setAttribute('data-color-mode', 'light');
		passGate(gate);
		mockExp(experiment, { isEnabled: true });
		renderAction();
		const illustration = await screen.findByTestId('one-click-chat-spotlight-v2-illustration');
		expect(illustration).toHaveAttribute('src', 'spotlight-light.png');
		await act(async () => {
			document.documentElement.setAttribute('data-color-mode', 'dark');
		});
		expect(illustration).toHaveAttribute('src', 'spotlight-dark.png');
		expect(illustration).toHaveAttribute('srcset', 'spotlight-dark.png 2x');
		await act(async () => {
			document.documentElement.setAttribute('data-color-mode', 'light');
		});
		expect(illustration).toHaveAttribute('src', 'spotlight-light.png');
		expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']);
	} finally {
		cleanup();
		if (previousMode === null) {
			document.documentElement.removeAttribute('data-color-mode');
		} else {
			document.documentElement.setAttribute('data-color-mode', previousMode);
		}
	}
});

it.each([
	['google-object-provider', 'CONFLUENCE', 'summarize-document'],
	['github-object-provider', 'JSW', 'explain-code'],
] as const)(
	'invokes the existing %s action from the spotlight',
	async (provider, product, prompt) => {
		passGate(gate);
		mockExp(experiment, { isEnabled: true });
		renderAction(provider, product);
		await screen.findByTestId('one-click-chat-spotlight-v2');
		expect(screen.getByRole('dialog', { name: 'Get the gist from this link' })).toBeInTheDocument();
		expect(
			screen.getByRole('heading', { name: 'Get the gist from this link', level: 2 }),
		).toBeInTheDocument();
		const illustration = screen.getByTestId('one-click-chat-spotlight-v2-illustration');
		expect(illustration).toHaveAttribute('alt', '');
		expect(illustration).toHaveAttribute('aria-hidden', 'true');
		expect(screen.getByRole('button', { name: 'Dismiss spotlight' })).toBeInTheDocument();
		expect(screen.getByText('See key insights, context, and next steps.')).toBeInTheDocument();
		await waitFor(() =>
			expect(mockCreateEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'viewed' })),
		);
		fireEvent.click(screen.getByRole('button', { name: 'See takeaways' }));
		expect(mockInvoke).toHaveBeenCalledTimes(1);
		expect(mockInvoke).toHaveBeenCalledWith(
			expect.objectContaining({
				prompt,
				actionSubjectId: 'rovoChatPrompt',
				interactionSource: 'spotlightCta',
			}),
		);
		await mockInvoke.mock.calls[0][0].actionFn();
		expect(sendPromptMessage).toHaveBeenCalled();
		const events = spotlightEvents();
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(events[1].attributes.interactionSource).toBe('spotlightCta');
		expect(events.map((event) => event.action)).toEqual(['viewed', 'clicked']);
		for (const event of events) {
			expect(Object.keys(event.attributes).sort()).toEqual([
				'appearance',
				'cohort',
				...(event.action === 'clicked' ? ['interactionSource'] : []),
				'product',
				'provider',
				'variant',
			]);
			expect(JSON.stringify(event)).not.toMatch(/secret-document|https:|prompt|title|content/);
		}
		expect(mockFire).toHaveBeenCalledWith('media');
		expect(mockNavigate).not.toHaveBeenCalled();
	},
);

it('emits one dismissal when the spotlight is closed', async () => {
	passGate(gate);
	mockExp(experiment, { isEnabled: true });
	renderAction();
	await screen.findByTestId('one-click-chat-spotlight-v2');
	await waitFor(() =>
		expect(mockCreateEvent).toHaveBeenCalledWith(expect.objectContaining({ action: 'viewed' })),
	);
	fireEvent.click(screen.getByRole('button', { name: 'Dismiss spotlight' }));
	expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed', 'dismissed']);
	expect(mockInvoke).not.toHaveBeenCalled();
	expect(mockNavigate).not.toHaveBeenCalled();
});

it.each([false, null])('leaves the existing action intact for cohort %s', async (value) => {
	passGate(gate);
	mockExp(experiment, { isEnabled: value });
	renderAction();
	await waitFor(() => expect(suppression.getSuppressionStore).toHaveBeenCalled());
	expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
	fireEvent.click(screen.getByTestId('action'));
	expect(mockInvoke).toHaveBeenCalledTimes(1);
	expect(mockInvoke).toHaveBeenCalledWith(
		expect.objectContaining({ interactionSource: 'inlineAction' }),
	);
	expect(spotlightEvents()).toEqual([]);
});

it.each([
	['google-object-provider', 'summarize-document'],
	['github-object-provider', 'explain-code'],
] as const)(
	'preserves the gate-off %s action and link event handling',
	async (provider, prompt) => {
		failGate(gate);
		mockExp(experiment, { isEnabled: true });
		renderAction(provider, 'CONFLUENCE', undefined, true);
		expect(fireEvent.click(screen.getByTestId('action'))).toBe(false);
		expect(mockInvoke).toHaveBeenCalledTimes(1);
		expect(mockInvoke).toHaveBeenCalledWith(expect.objectContaining({ prompt }));
		await mockInvoke.mock.calls[0][0].actionFn();
		expect(sendPromptMessage).toHaveBeenCalledTimes(1);
		expect(mockNavigate).not.toHaveBeenCalled();
		expect(suppression.getSuppressionStore).not.toHaveBeenCalled();
		expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
		expect(spotlightEvents()).toEqual([]);
	},
);

it.each([false, true])('does not invoke an unavailable Rovo action with gate %s', (enabled) => {
	(enabled ? passGate : failGate)(gate);
	jest.mocked(useRovoChat).mockReturnValue({ isRovoChatEnabled: false, sendPromptMessage });
	renderAction();
	fireEvent.click(screen.getByTestId('action'));
	expect(mockInvoke).not.toHaveBeenCalled();
	expect(suppression.getSuppressionStore).not.toHaveBeenCalled();
	expect(spotlightEvents()).toEqual([]);
});

it('preserves the highlighted action and counts its click once', async () => {
	passGate(gate);
	mockExp(experiment, { isEnabled: true });
	renderAction();
	await screen.findByTestId('one-click-chat-spotlight-v2');
	await waitFor(() => expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']));
	fireEvent.click(screen.getByTestId('action'));
	expect(mockInvoke).toHaveBeenCalledTimes(1);
	expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed', 'clicked']);
	expect(mockNavigate).not.toHaveBeenCalled();
	// @ts-expect-error - TS2532 - Object is possibly undefined.
	expect(spotlightEvents()[1].attributes.interactionSource).toBe('inlineAction');
	expect(mockInvoke).toHaveBeenCalledWith(
		expect.objectContaining({ interactionSource: 'inlineAction' }),
	);
	fireEvent.click(screen.getByTestId('action'));
	expect(spotlightEvents()).toHaveLength(2);
});

it('dismisses with Escape exactly once', async () => {
	passGate(gate);
	mockExp(experiment, { isEnabled: true });
	renderAction();
	await screen.findByTestId('one-click-chat-spotlight-v2');
	await waitFor(() => expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']));
	fireEvent.keyDown(screen.getByRole('button', { name: 'Dismiss spotlight' }), { key: 'Escape' });
	fireEvent.keyDown(document, { key: 'Escape' });
	expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed', 'dismissed']);
	expect(mockInvoke).not.toHaveBeenCalled();
});

it.each([false, true])(
	'keeps the visible spotlight accessible with top layer %s',
	async (topLayer) => {
		(topLayer ? passGate : failGate)('platform-dst-top-layer');
		passGate(gate);
		mockExp(experiment, { isEnabled: true });
		renderAction();
		await screen.findByTestId('one-click-chat-spotlight-v2');
		await expect(document.body).toBeAccessible();
	},
);

it.each(['See takeaways', 'Dismiss spotlight', 'Escape'] as const)(
	'keeps %s working for the same delivery across midnight without another impression',
	async (interaction) => {
		jest.useFakeTimers();
		jest.setSystemTime(new Date(2026, 8, 17, 23, 59));
		const storage = new StorageClient(`spotlight-midnight-${interaction}`);
		const store = suppression.createSuppressionStore(storage);
		jest.mocked(suppression.getSuppressionStore).mockReturnValue(store);
		passGate(gate);
		mockExp(experiment, { isEnabled: true });
		const view = renderAction();
		try {
			await screen.findByTestId('one-click-chat-spotlight-v2');
			await waitFor(() =>
				expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']),
			);
			const impressions = store.read()?.impressions;
			expect(impressions).toHaveLength(1);
			expect(impressions?.[0]).toBeLessThan(new Date(2026, 8, 18).getTime());
			const card = screen.getByTestId('one-click-chat-spotlight-v2');
			act(() => {
				jest.advanceTimersByTime(60_000);
			});
			expect(screen.getByTestId('one-click-chat-spotlight-v2')).toBe(card);
			expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']);
			expect(store.read()?.impressions).toEqual(impressions);
			if (interaction === 'Escape') {
				fireEvent.keyDown(screen.getByRole('button', { name: 'Dismiss spotlight' }), {
					key: 'Escape',
				});
			} else {
				fireEvent.click(screen.getByRole('button', { name: interaction }));
			}
			const interactedAt = Date.now();
			// The spotlight unmounts after its exit animation, which moves the fake clock on.
			await waitFor(() =>
				expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument(),
			);
			expect(spotlightEvents().map((event) => event.action)).toEqual([
				'viewed',
				interaction === 'See takeaways' ? 'clicked' : 'dismissed',
			]);
			expect(mockInvoke).toHaveBeenCalledTimes(interaction === 'See takeaways' ? 1 : 0);
			expect(store.read()).toEqual({
				impressions,
				...(interaction === 'See takeaways' ? {} : { dismissedAt: interactedAt }),
			});
		} finally {
			view.unmount();
			storage.removeItem('history');
			jest.useRealTimers();
		}
	},
);

it.each<[string, InternalCardActionOptions]>([
	['hidden', { hide: true, rovoChatAction: { optIn: true } }],
	[
		'excluded',
		{ hide: false, exclude: [CardAction.RovoChatAction], rovoChatAction: { optIn: true } },
	],
])('does not offer a spotlight for a host-%s action', (_reason, options) => {
	passGate(gate);
	mockExp(experiment, { isEnabled: true });
	renderAction('google-object-provider', 'CONFLUENCE', options);
	expect(screen.getByTestId('action')).toBeInTheDocument();
	expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
	expect(suppression.getSuppressionStore).not.toHaveBeenCalled();
	expect(spotlightEvents()).toEqual([]);
});

it.each([false, true])(
	'prevents popup text navigating its enclosing link with top layer %s',
	async (topLayer) => {
		passGate(gate);
		(topLayer ? passGate : failGate)('platform-dst-top-layer');
		mockExp(experiment, { isEnabled: true });
		renderAction('google-object-provider', 'CONFLUENCE', undefined, true);
		await screen.findByTestId('one-click-chat-spotlight-v2');
		const heading = screen.getByText('See key insights, context, and next steps.');
		if (topLayer) {
			expect(heading.closest('a')).toHaveAttribute('href', url);
		}
		// A cancelled native click cannot activate the enclosing hyperlink.
		expect(fireEvent.click(heading)).toBe(false);
		expect(fireEvent.click(screen.getByText('See key insights, context, and next steps.'))).toBe(
			false,
		);
		expect(mockNavigate).not.toHaveBeenCalled();
		expect(mockInvoke).not.toHaveBeenCalled();
		expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']);
	},
);

// The parent Smart Link handles keypress; Escape must still reach Popup's keydown listener.
it.each([false, true])(
	'isolates keyboard activation and preserves Escape with top layer %s',
	async (topLayer) => {
		passGate(gate);
		(topLayer ? passGate : failGate)('platform-dst-top-layer');
		mockExp(experiment, { isEnabled: true });
		renderAction('google-object-provider', 'CONFLUENCE', undefined, true);
		await screen.findByTestId('one-click-chat-spotlight-v2');
		const dismiss = screen.getByRole('button', { name: 'Dismiss spotlight' });
		fireEvent.keyPress(dismiss, { key: 'Enter', code: 'Enter', charCode: 13 });
		fireEvent.keyPress(dismiss, { key: ' ', code: 'Space', charCode: 32 });
		expect(mockNavigate).not.toHaveBeenCalled();
		fireEvent.keyDown(dismiss, { key: 'Escape' });
		await waitFor(() =>
			expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument(),
		);
		expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed', 'dismissed']);
		expect(mockInvoke).not.toHaveBeenCalled();
	},
);

it.each([false, true])(
	'keeps See takeaways actionable inside a hover preview with top layer %s',
	async (topLayer) => {
		passGate(gate);
		(topLayer ? passGate : failGate)('platform-dst-top-layer');
		mockExp(experiment, { isEnabled: true });
		renderAction('google-object-provider', 'CONFLUENCE', undefined, true, true);
		const button = await screen.findByRole('button', { name: 'See takeaways' });
		const user = userEvent.setup();
		await user.hover(button);
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 650));
		});

		expect(screen.queryByTestId('preview-content')).not.toBeInTheDocument();
		await user.click(button);
		expect(mockInvoke).toHaveBeenCalledTimes(1);
		expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed', 'clicked']);
		expect(mockNavigate).not.toHaveBeenCalled();
		await user.unhover(button);
		await user.hover(screen.getByTestId('action'));
		await screen.findByTestId('preview-content');
	},
);

it.each([false, true])(
	'preserves normal hover previews with spotlight gate %s and control cohort',
	async (enabled) => {
		(enabled ? passGate : failGate)(gate);
		mockExp(experiment, { isEnabled: false });
		renderAction('google-object-provider', 'CONFLUENCE', undefined, true, true);
		if (enabled) await waitFor(() => expect(suppression.getSuppressionStore).toHaveBeenCalled());
		const user = userEvent.setup();
		await user.hover(screen.getByTestId('action'));
		await screen.findByTestId('preview-content');
		expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
		await user.click(screen.getByTestId('action'));
		expect(mockInvoke).toHaveBeenCalledTimes(1);
		expect(spotlightEvents()).toEqual([]);
	},
);

it('cancels a pending hover preview when a spotlight claims the page', async () => {
	passGate(gate);
	mockExp(experiment, { isEnabled: false });
	renderAction('google-object-provider', 'CONFLUENCE', undefined, true, true);
	await waitFor(() => expect(suppression.getSuppressionStore).toHaveBeenCalled());
	const user = userEvent.setup();
	await user.hover(screen.getByTestId('action'));
	const owner = Symbol('visible-spotlight');
	expect(suppression.claimSpotlight(owner)).toBe(true);
	try {
		await act(async () => {
			await new Promise((resolve) => setTimeout(resolve, 650));
		});
		expect(screen.queryByTestId('preview-content')).not.toBeInTheDocument();
	} finally {
		suppression.releaseSpotlight(owner);
	}
	await user.unhover(screen.getByTestId('action'));
	await user.hover(screen.getByTestId('action'));
	await screen.findByTestId('preview-content');
});

// Keep the real Popup and Popover in these tests: native top-layer auto popovers can disappear
// on an outside click even when a consumer ignores onClose.
describe.each([false, true])('explicit dismissal with top layer %s', (topLayer) => {
	it.each(['See takeaways', 'Dismiss spotlight', 'Escape', 'inline action'] as const)(
		'ignores outside clicks, then handles %s exactly once',
		async (interaction) => {
			passGate(gate);
			(topLayer ? passGate : failGate)('platform-dst-top-layer');
			mockExp(experiment, { isEnabled: true });
			const storage = new StorageClient(`spotlight-outside-${topLayer}-${interaction}`);
			const store = suppression.createSuppressionStore(storage);
			jest.mocked(suppression.getSuppressionStore).mockReturnValue(store);
			const outsideClick = jest.fn();
			const outside = render(<button onClick={outsideClick}>Outside action</button>);
			const view = renderAction('google-object-provider', 'CONFLUENCE', undefined, true);
			try {
				const spotlight = await screen.findByTestId('one-click-chat-spotlight-v2');
				await waitFor(() =>
					expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']),
				);
				const history = store.read();
				expect(history?.impressions).toHaveLength(1);
				if (topLayer) {
					expect(screen.getByRole('dialog')).toHaveAttribute('popover', 'manual');
				}
				const user = userEvent.setup();
				await user.click(screen.getByRole('button', { name: 'Outside action' }));
				await user.click(document.body);
				expect(outsideClick).toHaveBeenCalledTimes(1);
				expect(spotlight).toBeVisible();
				expect(store.read()).toEqual(history);
				expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']);
				expect(mockInvoke).not.toHaveBeenCalled();

				if (interaction === 'Escape') {
					await user.click(screen.getByText('See key insights, context, and next steps.'));
					screen.getByRole('button', { name: 'Dismiss spotlight' }).focus();
					await user.keyboard('{Escape}');
				} else {
					await user.click(
						interaction === 'inline action'
							? screen.getByTestId('action')
							: screen.getByRole('button', { name: interaction }),
					);
				}
				await waitFor(() =>
					expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument(),
				);
				const isDismiss = interaction === 'Dismiss spotlight' || interaction === 'Escape';
				expect(spotlightEvents().map((event) => event.action)).toEqual([
					'viewed',
					isDismiss ? 'dismissed' : 'clicked',
				]);
				expect(mockInvoke).toHaveBeenCalledTimes(isDismiss ? 0 : 1);
				expect(store.read()?.impressions).toEqual(history?.impressions);
				if (isDismiss) expect(store.read()?.dismissedAt).toEqual(expect.any(Number));
				else expect(store.read()?.dismissedAt).toBeUndefined();
				expect(mockNavigate).not.toHaveBeenCalled();
			} finally {
				view.unmount();
				outside.unmount();
				storage.removeItem('history');
			}
		},
	);
});

describe.each([false, true])('choreography with top layer %s', (topLayer) => {
	beforeEach(() => {
		passGate(gate);
		(topLayer ? passGate : failGate)('platform-dst-top-layer');
		mockExp(experiment, { isEnabled: true });
	});

	it('keeps the inline action working when another message blocks the spotlight', async () => {
		delivery = 'blocked';
		renderAction();
		await act(async () => {});
		expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
		expect(spotlightEvents()).toEqual([]);
		expect(suppression.isSpotlightActive()).toBe(false);
		fireEvent.click(screen.getByTestId('action'));
		expect(mockInvoke).toHaveBeenCalledTimes(1);
	});

	it('waits for permission before showing or recording an impression', async () => {
		delivery = 'pending';
		renderAction();
		await waitFor(() => expect(deliverPending).toBeDefined());
		expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
		expect(spotlightEvents()).toEqual([]);
		await act(async () => deliverPending?.());
		await screen.findByTestId('one-click-chat-spotlight-v2');
		expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']);
		fireEvent.click(screen.getByRole('button', { name: 'Dismiss spotlight' }));
		await waitFor(() => expect(released).toHaveBeenCalled());
	});

	it('cancels a pending spotlight when the inline action is used', async () => {
		delivery = 'pending';
		renderAction();
		await waitFor(() => expect(deliverPending).toBeDefined());
		fireEvent.click(screen.getByTestId('action'));
		expect(mockInvoke).toHaveBeenCalledTimes(1);
		await act(async () => deliverPending?.());
		expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument();
		expect(spotlightEvents()).toEqual([]);
		expect(suppression.isSpotlightActive()).toBe(false);
		await waitFor(() => expect(released).toHaveBeenCalled());
	});
});

it.each([false, true])(
	'follows anchor movement without resize or scroll with top layer %s',
	async (topLayer) => {
		passGate(gate);
		(topLayer ? passGate : failGate)('platform-dst-top-layer');
		mockExp(experiment, { isEnabled: true });
		const frames = new Map<number, FrameRequestCallback>();
		let nextFrame = 0;
		jest.spyOn(window, 'requestAnimationFrame').mockImplementation((callback) => {
			frames.set(++nextFrame, callback);
			return nextFrame;
		});
		jest.spyOn(window, 'cancelAnimationFrame').mockImplementation((id) => frames.delete(id));
		const advanceFrame = async () => {
			await act(async () => {
				const pending = [...frames.values()];
				frames.clear();
				pending.forEach((callback) => callback(0));
			});
		};
		const { unmount } = renderAction();
		await screen.findByTestId('one-click-chat-spotlight-v2');
		const dialog = screen.getByRole('dialog', { name: 'Get the gist from this link' });
		const caret = dialog.querySelector('span[aria-hidden="true"]')!;
		const surface = caret.parentElement!;
		const anchor = screen.getByTestId('action').closest('[role="none"]')!;
		const rect = (left: number, top: number, width: number, height: number): DOMRect => ({
			x: left,
			y: top,
			left,
			top,
			width,
			height,
			right: left + width,
			bottom: top + height,
			toJSON: () => ({}),
		});
		const measureSurface = jest
			.spyOn(surface, 'getBoundingClientRect')
			.mockReturnValue(rect(100, 100, 296, 140));
		const measureAnchor = jest
			.spyOn(anchor, 'getBoundingClientRect')
			.mockReturnValue(rect(160, 60, 60, 24));
		await advanceFrame();
		expect(caret).toHaveStyle({ left: '82px' });

		// Opening the nav translates the button without changing its size.
		measureAnchor.mockReturnValue(rect(240, 60, 60, 24));
		await advanceFrame();
		expect(caret).toHaveStyle({ left: '162px' });
		// The popup then follows the button; the caret follows the new popup bounds too.
		measureSurface.mockReturnValue(rect(180, 100, 296, 140));
		await advanceFrame();
		expect(caret).toHaveStyle({ left: '82px' });
		// Closing the nav restores the original layout.
		measureAnchor.mockReturnValue(rect(160, 60, 60, 24));
		measureSurface.mockReturnValue(rect(100, 100, 296, 140));
		await advanceFrame();
		expect(caret).toHaveStyle({ left: '82px' });
		expect(screen.getByTestId('one-click-chat-spotlight-v2')).toBeInTheDocument();
		expect(spotlightEvents().map((event) => event.action)).toEqual(['viewed']);
		expect(released).not.toHaveBeenCalled();

		fireEvent.click(screen.getByRole('button', { name: 'Dismiss spotlight' }));
		await waitFor(() =>
			expect(screen.queryByTestId('one-click-chat-spotlight-v2')).not.toBeInTheDocument(),
		);
		measureSurface.mockClear();
		await advanceFrame();
		expect(measureSurface).not.toHaveBeenCalled();

		unmount();
		measureSurface.mockClear();
		await advanceFrame();
		expect(measureSurface).not.toHaveBeenCalled();
	},
);
