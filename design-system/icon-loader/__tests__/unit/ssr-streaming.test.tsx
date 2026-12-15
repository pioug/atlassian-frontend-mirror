import { PassThrough } from 'stream';

import React from 'react';

import { renderToPipeableStream } from 'react-dom/server';

import { LoadableIcon } from '../../src/entry-points/loadable-icon';

const streamToHtml = (element: React.ReactNode): Promise<string> =>
	new Promise((resolve, reject) => {
		let html = '';
		const destination = new PassThrough();
		destination.on('data', (chunk) => {
			html += chunk.toString();
		});
		destination.on('end', () => resolve(html));
		destination.on('error', reject);

		const { pipe } = renderToPipeableStream(element, {
			onAllReady() {
				pipe(destination);
			},
			onError: reject,
		});
	});

test.each([
	['work-item', 'Work item'],
	['ai-bot', 'AI bot'],
])('streaming SSR waits for and renders the requested icon chunk: %s', async (name, label) => {
	const html = await streamToHtml(
		<LoadableIcon
			fallback={<span data-testid="terminal-fallback">Missing icon</span>}
			label={label}
			loadingFallback={<span data-testid="loading-fallback">Loading icon</span>}
			name={name}
		/>,
	);

	expect(html).toContain('<svg');
	expect(html).toContain(label);
	expect(html).not.toContain('Loading icon');
	expect(html).not.toContain('Missing icon');
});
