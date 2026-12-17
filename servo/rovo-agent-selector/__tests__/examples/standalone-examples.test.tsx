import React, { Fragment, StrictMode } from 'react';

import { cleanup } from '@atlassian/testing-library/cleanup';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';
import { waitFor } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import Basic from '../../examples/basic.vr.ap';
import CustomWidth from '../../examples/custom-width';
import Preview from '../../examples/preview/rovo-agent-selector';
import Selected from '../../examples/selected';

const hostFetch = window.fetch;

afterEach(() => {
	cleanup();
	jest.restoreAllMocks();
	expect(window.fetch).toBe(hostFetch);
	expect(fetch).not.toHaveBeenCalled();
});

it.each([
	['basic', Basic],
	['custom width', CustomWidth],
	['selected', Selected],
	['preview', Preview],
] as const)('renders the %s fixture standalone under StrictMode', async (_name, Example) => {
	render(
		<StrictMode>
			<Example />
		</StrictMode>,
	);
	await userEvent.click(await screen.findByRole('combobox', { name: 'Select agent' }));
	expect(await screen.findByRole('option', { name: /Agent 1/ })).toBeVisible();
	expect(document.querySelector('img[src]')).toBeNull();
});

it.each([
	['without StrictMode', Fragment],
	['under StrictMode', StrictMode],
] as const)('searches preview options on successive queries %s', async (_name, Wrapper) => {
	render(
		<Wrapper>
			<Preview />
		</Wrapper>,
	);
	const input = await screen.findByRole('combobox', { name: 'Select agent' });
	await userEvent.type(input, 'Agent 7');
	await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
	expect(screen.getByRole('option', { name: /Agent 7/ })).toBeVisible();

	await userEvent.clear(input);
	await userEvent.type(input, 'aGeNt 2');
	expect(await screen.findByRole('option', { name: /Agent 2/ })).toBeVisible();
	expect(screen.getAllByRole('option')).toHaveLength(1);
});

it.each([
	['without StrictMode', Fragment],
	['under StrictMode', StrictMode],
] as const)('keeps loaded preview options after a rerender %s', async (_name, Wrapper) => {
	const onFetch = jest.fn();
	const { rerender } = render(
		<Wrapper>
			<Preview onFetch={onFetch} />
		</Wrapper>,
	);
	await userEvent.type(await screen.findByRole('combobox', { name: 'Select agent' }), 'Agent 1');
	await waitFor(() => expect(screen.getAllByRole('option')).toHaveLength(1));
	expect(await screen.findByRole('option', { name: /Agent 1/ })).toBeVisible();

	const initialFetchCount = onFetch.mock.calls.length;
	expect(initialFetchCount).toBeGreaterThan(0);

	rerender(
		<Wrapper>
			<Preview onFetch={onFetch} />
		</Wrapper>,
	);

	expect(await screen.findByRole('option', { name: /Agent 1/ })).toBeVisible();
	expect(screen.getAllByRole('option')).toHaveLength(1);
	expect(onFetch).toHaveBeenCalledTimes(initialFetchCount);
});
