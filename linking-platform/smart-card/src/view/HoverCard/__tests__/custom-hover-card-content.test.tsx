import React from 'react';

import { act, fireEvent, render, screen } from '@testing-library/react';

import AnalyticsListener from '@atlaskit/analytics-next/AnalyticsListener';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import type {
	LinkProviderCustomHoverPlugin,
	LinkProviderCustomHoverProps,
	LinkProviderHoverResource,
} from '@atlaskit/link-provider/types';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { CustomHoverCardContent } from '../components/CustomHoverCardContent';

const resource: LinkProviderHoverResource = {
	url: 'https://example.com/project',
	response: {
		meta: { access: 'granted', visibility: 'public' },
		data: {
			'@type': 'Object',
			'@context': {
				'@vocab': 'https://www.w3.org/ns/activitystreams#',
				atlassian: 'https://schema.atlassian.com/ns/vocabulary#',
				schema: 'http://schema.org/',
			},
			name: 'Project',
		},
	},
};

const renderPreview = (plugin?: LinkProviderCustomHoverPlugin, shouldFocus = false) => {
	const onDismiss = jest.fn();
	const onLayoutChange = jest.fn();
	const onInteraction = jest.fn();
	const onAnalytics = jest.fn();
	const plugins = { resolve: () => ({ customHover: plugin }) };
	const preview = (currentResource = resource, currentOnLayoutChange = onLayoutChange) => (
		<AnalyticsListener channel="media" onEvent={onAnalytics}>
			<SmartCardProvider plugins={plugins}>
				<CustomHoverCardContent
					loading={<span>Loading preview</span>}
					resource={currentResource}
					onDismiss={onDismiss}
					onLayoutChange={currentOnLayoutChange}
					onInteraction={onInteraction}
					shouldFocus={shouldFocus}
				>
					<span>Standard preview</span>
				</CustomHoverCardContent>
			</SmartCardProvider>
		</AnalyticsListener>
	);
	return { ...render(preview()), preview, onDismiss, onLayoutChange, onInteraction, onAnalytics };
};

it('reports hover render success only after readiness and once per resource session', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = ({ onReady }: LinkProviderCustomHoverProps) => (
		<button onClick={onReady}>Ready</button>
	);
	const { onAnalytics, rerender, preview } = renderPreview({ getRenderer: () => Preview });
	expect(onAnalytics).not.toHaveBeenCalled();
	fireEvent.click(screen.getByRole('button', { name: 'Ready' }));
	fireEvent.click(screen.getByRole('button', { name: 'Ready' }));
	rerender(preview());
	expect(onAnalytics).toHaveBeenCalledTimes(1);
	expect(onAnalytics.mock.calls[0][0].payload).toMatchObject({
		actionSubject: 'smartLink',
		action: 'renderSuccess',
		eventType: 'ui',
		attributes: { display: 'hoverCardPreview' },
	});
	rerender(preview({ ...resource, url: 'https://example.com/another-project' }));
	expect(onAnalytics).toHaveBeenCalledTimes(1);
	fireEvent.click(screen.getByRole('button', { name: 'Ready' }));
	expect(onAnalytics).toHaveBeenCalledTimes(2);
});

it('preserves the standard preview without invoking a plugin when the gate is off', () => {
	failGate('rovo_smartlink_enable_inferred_project_hover');
	const getRenderer = jest.fn();
	renderPreview({ getRenderer });
	expect(screen.getByText('Standard preview')).toBeVisible();
	expect(getRenderer).not.toHaveBeenCalled();
});

it('uses the standard preview when the host has no custom capability', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	renderPreview();
	expect(screen.getByText('Standard preview')).toBeVisible();
});

it('renders the selected component and forwards dismissal and layout callbacks', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = ({ onDismiss, onLayoutChange }: LinkProviderCustomHoverProps) => (
		<>
			<button onClick={onDismiss}>Dismiss</button>
			<button onClick={onLayoutChange}>Expand</button>
		</>
	);
	const { onDismiss, onLayoutChange } = renderPreview({ getRenderer: () => Preview });
	fireEvent.click(screen.getByRole('button', { name: 'Dismiss' }));
	fireEvent.click(screen.getByRole('button', { name: 'Expand' }));
	expect(onDismiss).toHaveBeenCalledTimes(1);
	expect(onLayoutChange).toHaveBeenCalled();
	expect(screen.queryByText('Standard preview')).not.toBeInTheDocument();
});

it('contains selector exceptions without breaking the standard hover', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	renderPreview({
		getRenderer: () => {
			throw new Error('selector unavailable');
		},
	});
	expect(screen.getByText('Standard preview')).toBeVisible();
});

it('retains asynchronous fallback for this opening and retries for another resource', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = ({ onUnavailable }: LinkProviderCustomHoverProps) => (
		<button onClick={onUnavailable}>Unavailable</button>
	);
	const getRenderer = jest.fn(() => Preview);
	const { rerender, preview } = renderPreview({ getRenderer });
	fireEvent.click(screen.getByRole('button', { name: 'Unavailable' }));
	rerender(preview());
	expect(screen.getByText('Standard preview')).toBeVisible();
	expect(getRenderer).toHaveBeenCalledTimes(1);
	rerender(preview({ ...resource, url: 'https://example.com/another-project' }));
	expect(screen.getByRole('button', { name: 'Unavailable' })).toBeVisible();
});

it('clears custom interaction on unavailability and ignores fallback interactions', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = ({ onUnavailable }: LinkProviderCustomHoverProps) => (
		<button onClick={onUnavailable}>Unavailable</button>
	);
	const { onInteraction } = renderPreview({ getRenderer: () => Preview });
	fireEvent.pointerDown(screen.getByRole('button', { name: 'Unavailable' }));
	expect(onInteraction).toHaveBeenLastCalledWith(true);
	fireEvent.click(screen.getByRole('button', { name: 'Unavailable' }));
	expect(onInteraction).toHaveBeenLastCalledWith(false);
	onInteraction.mockClear();
	fireEvent.pointerDown(screen.getByText('Standard preview'));
	fireEvent.focus(screen.getByText('Standard preview'));
	expect(onInteraction).not.toHaveBeenCalled();
});

it('does not record interactions with a pending lazy preview fallback', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Pending = React.lazy(() => new Promise<{ default: React.ComponentType }>(() => {}));
	const { onInteraction } = renderPreview({ getRenderer: () => Pending }, true);
	expect(onInteraction).toHaveBeenLastCalledWith(false);
	onInteraction.mockClear();
	expect(screen.queryByText('Standard preview')).not.toBeInTheDocument();
	fireEvent.pointerDown(screen.getByText('Loading preview'));
	fireEvent.focus(screen.getByText('Loading preview'));
	expect(onInteraction).not.toHaveBeenCalled();
});

it('shows loading until a lazy renderer resolves without mounting the standard preview', async () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	let resolve!: (value: { default: React.ComponentType }) => void;
	const Pending = React.lazy(
		() =>
			new Promise<{ default: React.ComponentType }>((done) => {
				resolve = done;
			}),
	);
	renderPreview({ getRenderer: () => Pending });
	expect(screen.getByText('Loading preview')).toBeVisible();
	expect(screen.queryByText('Standard preview')).not.toBeInTheDocument();
	await act(async () => resolve({ default: () => <span>Custom preview</span> }));
	expect(screen.getByText('Custom preview')).toBeVisible();
	expect(screen.queryByText('Loading preview')).not.toBeInTheDocument();
	expect(screen.queryByText('Standard preview')).not.toBeInTheDocument();
});

it('forwards loading content for a renderer’s data hydration', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = ({ loading }: LinkProviderCustomHoverProps) => <>{loading}</>;
	const { onInteraction } = renderPreview({ getRenderer: () => Preview });
	expect(screen.getByText('Loading preview')).toBeVisible();
	expect(screen.queryByText('Standard preview')).not.toBeInTheDocument();
	onInteraction.mockClear();
	fireEvent.pointerDown(screen.getByText('Loading preview'));
	expect(onInteraction).not.toHaveBeenCalled();
});

it('does not record interactions when the renderer explicitly supplies its fallback', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = ({ fallback }: LinkProviderCustomHoverProps) => <>{fallback}</>;
	const { onInteraction } = renderPreview({ getRenderer: () => Preview });
	expect(onInteraction).toHaveBeenLastCalledWith(false);
	onInteraction.mockClear();
	fireEvent.pointerDown(screen.getByText('Standard preview'));
	fireEvent.focus(screen.getByText('Standard preview'));
	expect(onInteraction).not.toHaveBeenCalled();
});

it('does not recursively invoke custom renderers inside another custom preview', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Nested = (props: LinkProviderCustomHoverProps) => (
		<CustomHoverCardContent {...props}>
			<span>Nested standard preview</span>
		</CustomHoverCardContent>
	);
	const getRenderer = jest.fn(() => Nested);
	renderPreview({ getRenderer });
	expect(screen.getByText('Nested standard preview')).toBeVisible();
	expect(getRenderer).toHaveBeenCalledTimes(1);
});

it('leaves passive hover focus alone', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = () => <span>Custom preview</span>;
	renderPreview({ getRenderer: () => Preview });
	expect(screen.getByRole('group', { name: 'Project' })).not.toHaveFocus();
});

it('focuses custom content only for keyboard opening and reports interactions', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = () => <button>Promote</button>;
	const { onInteraction } = renderPreview({ getRenderer: () => Preview }, true);
	expect(screen.getByRole('group', { name: 'Project' })).toHaveFocus();
	fireEvent.focus(screen.getByRole('button', { name: 'Promote' }));
	expect(onInteraction).toHaveBeenCalled();
});

it('preserves focused controls when the layout callback or resource changes', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = () => <button>Promote</button>;
	const { rerender, preview } = renderPreview({ getRenderer: () => Preview }, true);
	const promote = screen.getByRole('button', { name: 'Promote' });
	act(() => promote.focus());

	const nextOnLayoutChange = jest.fn();
	rerender(preview(resource, nextOnLayoutChange));
	expect(nextOnLayoutChange).toHaveBeenCalled();
	expect(promote).toHaveFocus();

	rerender(preview({ ...resource, response: { ...resource.response } }, nextOnLayoutChange));
	expect(promote).toHaveFocus();
});

it('does not reclaim focus when the selected renderer changes during an opening', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = () => <button>Promote</button>;
	const UpdatedPreview = () => <button>View project</button>;
	const getRenderer = jest.fn(() => Preview);
	const { rerender, preview } = renderPreview({ getRenderer }, true);
	const outsideButton = document.createElement('button');
	outsideButton.textContent = 'Outside hover';
	document.body.appendChild(outsideButton);
	try {
		act(() => outsideButton.focus());
		getRenderer.mockReturnValue(UpdatedPreview);
		rerender(preview({ ...resource }));
		expect(screen.getByRole('button', { name: 'View project' })).toBeVisible();
		expect(outsideButton).toHaveFocus();
	} finally {
		outsideButton.remove();
	}
});

it('focuses custom content again when another resource opens a new session', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	const Preview = () => <button>Promote</button>;
	const { rerender, preview } = renderPreview({ getRenderer: () => Preview }, true);
	act(() => screen.getByRole('button', { name: 'Promote' }).focus());
	rerender(preview({ ...resource, url: 'https://example.com/another-project' }));
	expect(screen.getByRole('group', { name: 'Project' })).toHaveFocus();
});

afterEach(() => jest.restoreAllMocks());

it('falls back when a selected component throws during rendering', () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	jest.spyOn(console, 'error').mockImplementation(() => undefined);
	const Broken = (): React.JSX.Element => {
		throw new Error('render failed');
	};
	renderPreview({ getRenderer: () => Broken });
	expect(screen.getByText('Standard preview')).toBeVisible();
});

it('falls back when a lazy preview module cannot be loaded', async () => {
	passGate('rovo_smartlink_enable_inferred_project_hover');
	jest.spyOn(console, 'error').mockImplementation(() => undefined);
	const Broken = React.lazy(() => Promise.reject(new Error('chunk failed')));
	await act(async () => {
		renderPreview({ getRenderer: () => Broken });
	});
	expect(screen.getByText('Standard preview')).toBeVisible();
});
