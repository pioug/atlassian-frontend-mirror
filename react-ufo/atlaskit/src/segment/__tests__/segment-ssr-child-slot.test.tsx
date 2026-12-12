/** @jest-environment node */

jest.mock('../../config', () => ({
	getConfig: () => undefined,
	isUFOEnabled: jest.fn(),
}));

jest.mock('../../interaction-metrics', () => ({ getActiveInteraction: () => undefined }));

function renderSegment(ssr: boolean, enabled: boolean): string {
	const previous = process.env.REACT_SSR;
	process.env.REACT_SSR = ssr ? 'true' : '';
	try {
		let html = '';
		jest.isolateModules(() => {
			const React: typeof import('react') = require('react');
			const { renderToString }: typeof import('react-dom/server') = require('react-dom/server');
			const { isUFOEnabled } = require('../../config');
			const { default: UFOSegment }: typeof import('../segment') = require('../segment');
			jest.mocked(isUFOEnabled).mockReturnValue(enabled);

			function Child() {
				const id = React.useId();
				return React.createElement('span', { id }, id);
			}

			html = renderToString(
				React.createElement(UFOSegment, {
					name: 'issue',
					children: React.createElement(Child),
				}),
			);
		});
		return html;
	} finally {
		if (previous === undefined) {
			delete process.env.REACT_SSR;
		} else {
			process.env.REACT_SSR = previous;
		}
	}
}

it('keeps descendant IDs stable across the server, browser and disabled segment', () => {
	const server = renderSegment(true, true);
	expect(server).toMatch(/<span id="[^"]+">/);
	expect(renderSegment(false, true)).toBe(server);
	expect(renderSegment(true, false)).toBe(server);
	expect(renderSegment(false, false)).toBe(server);
});
