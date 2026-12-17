import React, { StrictMode } from 'react';

import { __internal } from 'relay-runtime';

import { setBooleanFeatureFlagResolver } from '@atlaskit/platform-feature-flags/setBooleanFeatureFlagResolver';
import { cleanup } from '@atlassian/testing-library/cleanup';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';
import { within } from '@atlassian/testing-library/within';

import Example from '../../examples/rovo-agent-selector-interactive';

const hostFetch = window.fetch;

function getHostFlags(): { booleanResolver?: unknown } {
	const flags: unknown =
		'__PLATFORM_FEATURE_FLAGS__' in window ? window.__PLATFORM_FEATURE_FLAGS__ : undefined;
	if (typeof flags !== 'object' || flags === null || !('booleanResolver' in flags)) {
		throw new Error('Expected the platform feature flag resolver to be initialized');
	}

	return flags;
}

const hostFlags = getHostFlags();
let previousResolver: unknown;

beforeEach(() => {
	previousResolver = hostFlags.booleanResolver;
	__internal.withProvidedVariables.tests_only_resetDebugCache?.();
});

afterEach(() => {
	cleanup();
	hostFlags.booleanResolver = previousResolver;
	expect(window.fetch).toBe(hostFetch);
	expect(fetch).not.toHaveBeenCalled();
});

it('renders standalone with an empty, mounted status region', async () => {
	render(<Example />);
	expect(screen.getByRole('status', { name: 'Agent selection' })).toBeEmptyDOMElement();
	expect(await screen.findByRole('combobox', { name: 'Select agent' })).toBeVisible();
	expect(screen.getByText('Select a Rovo agent')).toBeVisible();
});

it('searches fixture data and keeps the selected agent after another search', async () => {
	render(<Example />);
	const status = screen.getByRole('status', { name: 'Agent selection' });
	expect(status).toBeEmptyDOMElement();
	const input = await screen.findByRole('combobox', { name: 'Select agent' });
	await userEvent.type(input, 'Support');
	expect(await screen.findByRole('option', { name: /Support helper/ })).toBeVisible();
	await waitFor(() =>
		expect(screen.queryByRole('option', { name: /Knowledge guide/ })).not.toBeInTheDocument(),
	);
	await userEvent.click(await screen.findByRole('option', { name: /Support helper/ }));
	expect(status).toHaveTextContent('Selected Support helper.');
	expect(screen.getByRole('status', { name: 'Agent selection' })).toBe(status);
	expect(screen.getByRole('img', { name: 'Support helper' })).toBeVisible();
	await userEvent.type(input, 'Knowledge');
	expect(await screen.findByRole('option', { name: /Knowledge guide/ })).toBeVisible();
	await waitFor(() =>
		expect(screen.queryByRole('option', { name: /Support helper/ })).not.toBeInTheDocument(),
	);
	await userEvent.keyboard('{Escape}');
	expect(screen.getByRole('img', { name: 'Support helper' })).toBeVisible();
	expect(status).toHaveTextContent('Selected Support helper.');
});

it('selects by keyboard', async () => {
	render(<Example />);
	const input = await screen.findByRole('combobox', { name: 'Select agent' });
	await userEvent.tab();
	expect(input).toHaveFocus();
	await userEvent.keyboard('{ArrowDown}{Enter}');
	expect(screen.getByRole('status', { name: 'Agent selection' })).toHaveTextContent(
		'Selected Support helper.',
	);
	expect(screen.getByRole('img', { name: 'Support helper' })).toBeVisible();
});

it('shows the component empty result and recovers when the search is cleared', async () => {
	render(<Example />);
	const input = await screen.findByRole('combobox', { name: 'Select agent' });
	await userEvent.type(input, 'no-matching-agent');
	expect(await screen.findByText('No agents found')).toBeVisible();
	expect(
		screen.queryByRole('option', { name: /Support helper|Knowledge guide/ }),
	).not.toBeInTheDocument();
	expect(screen.getByRole('status', { name: 'Agent selection' })).toBeEmptyDOMElement();
	await userEvent.clear(input);
	expect(await screen.findByRole('option', { name: /Support helper/ })).toBeVisible();
});

it('renders and searches under StrictMode', async () => {
	render(
		<StrictMode>
			<Example />
		</StrictMode>,
	);
	await userEvent.type(await screen.findByRole('combobox'), 'Knowledge');
	await waitFor(() =>
		expect(screen.queryByRole('option', { name: /Support helper/ })).not.toBeInTheDocument(),
	);
	await userEvent.click(await screen.findByRole('option', { name: /Knowledge guide/ }));
	expect(screen.getByRole('status', { name: 'Agent selection' })).toHaveTextContent(
		'Selected Knowledge guide.',
	);
	expect(screen.getByRole('img', { name: 'Knowledge guide' })).toBeVisible();
});

function createHostResolver(creationFixEnabled: boolean) {
	const gates = new Map([
		['hubs_management_rovo_agent_creation_fix', creationFixEnabled],
		['rovo_agent_support_a2a_avatar', true],
	]);

	return (key: string) => gates.get(key) ?? false;
}

it.each([false, true])(
	'preserves the host resolver with the creation fix set to %s',
	async (enabled) => {
		const resolver = createHostResolver(enabled);
		setBooleanFeatureFlagResolver(resolver);
		render(<Example />);
		await userEvent.click(await screen.findByRole('combobox'));
		await userEvent.click(await screen.findByRole('option', { name: /Support helper/ }));
		expect(screen.getByRole('status', { name: 'Agent selection' })).toHaveTextContent(
			'Selected Support helper.',
		);
		expect(screen.getByRole('img', { name: 'Support helper' })).toBeVisible();
		expect(hostFlags.booleanResolver).toBe(resolver);
	},
);

function otherInstance(instance: 'first' | 'second') {
	return instance === 'first' ? 'second' : 'first';
}

it.each(['first', 'second'] as const)(
	'keeps instances independent when %s unmounts first',
	async (removed) => {
		const instances = { first: render(<Example />), second: render(<Example />) };
		const first = within(instances.first.container);
		const second = within(instances.second.container);
		await userEvent.click(await first.findByRole('combobox'));
		await userEvent.click(await first.findByRole('option', { name: /Support helper/ }));
		await userEvent.click(await second.findByRole('combobox'));
		await userEvent.click(await second.findByRole('option', { name: /Knowledge guide/ }));
		expect(first.getByRole('status', { name: 'Agent selection' })).toHaveTextContent(
			'Selected Support helper.',
		);
		expect(second.getByRole('status', { name: 'Agent selection' })).toHaveTextContent(
			'Selected Knowledge guide.',
		);

		instances[removed].unmount();
		const survivorName = otherInstance(removed);
		const survivor = within(instances[survivorName].container);
		const selected = { first: 'Support helper', second: 'Knowledge guide' };
		const input = survivor.getByRole('combobox');
		await userEvent.type(input, 'no-matching-agent');
		expect(await survivor.findByText('No agents found')).toBeVisible();
		await userEvent.clear(input);
		expect(await survivor.findByRole('option', { name: /Support helper/ })).toBeVisible();
		await userEvent.keyboard('{Escape}');
		expect(survivor.getByRole('img', { name: selected[survivorName] })).toBeVisible();
		expect(survivor.getByRole('status', { name: 'Agent selection' })).toHaveTextContent(
			`Selected ${selected[survivorName]}.`,
		);
		instances[survivorName].unmount();
	},
);
