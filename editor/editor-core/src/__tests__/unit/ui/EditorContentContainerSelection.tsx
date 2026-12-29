import React from 'react';

import { renderToString } from 'react-dom/server';

import { getBrowserInfo } from '@atlaskit/editor-common/browser';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import EditorContentContainer from '../../../ui/EditorContentContainer/EditorContentContainer';

jest.mock('@atlaskit/editor-common/browser', () => ({
	getBrowserInfo: jest.fn(),
}));

const mockGetBrowserInfo = jest.mocked(getBrowserInfo);

// Inspect only rules whose scoped class is applied to this container. Compiled can
// emit both variants into the stylesheet even when only one variant is active.
const getActiveSelectedNodeSelectors = (): string[] => {
	const container = screen.getByTestId('editor-content-container');
	return Array.from(document.querySelectorAll('style')).flatMap((style) => {
		const selectors: string[] = [];
		for (const match of (style.textContent ?? '').matchAll(/([^{}]+)\{[^{}]*\}/gu)) {
			// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
			const selector = match[1].trim();
			const scope = selector.match(/^\.([\w-]+)\s+\.ProseMirror/u);
			if (
				scope &&
				// @ts-expect-error TS2345: current noUncheckedIndexedAccess diagnostic.
				container.classList.contains(scope[1]) &&
				(selector.includes(':is(p,') || selector.includes(':is(ul,')) &&
				selector.includes('::selection')
			) {
				selectors.push(selector);
			}
		}
		return selectors;
	});
};

const editor = (
	<EditorContentContainer appearance="full-page" viewMode="edit">
		<p>Text with nested formatting</p>
	</EditorContentContainer>
);

describe('selected-node highlight inheritance', () => {
	afterEach(() => {
		jest.clearAllMocks();
	});

	const hydrateInChromium = (chromeVersion: number) => {
		const committedClasses: string[] = [];
		const onRender = () => {
			committedClasses.push(screen.getByTestId('editor-content-container').className);
		};
		const tree = (
			<React.Profiler id="editor" onRender={onRender}>
				{editor}
			</React.Profiler>
		);
		mockGetBrowserInfo.mockReturnValue({ chrome_version: 0 });
		const container = document.createElement('div');
		container.innerHTML = renderToString(tree);
		document.body.appendChild(container);
		const serverNode = screen.getByTestId('editor-content-container');
		const serverClasses = serverNode.className;

		mockGetBrowserInfo.mockReturnValue({ chrome_version: chromeVersion });
		const errors = jest.spyOn(console, 'error').mockImplementation();
		try {
			render(tree, { container, hydrate: true });
			expect(screen.getByTestId('editor-content-container')).toBe(serverNode);
			return { serverNode, serverClasses, committedClasses, errors: errors.mock.calls };
		} finally {
			errors.mockRestore();
		}
	};

	it('applies highlight inheritance after hydrating legacy markup in Chromium 134+', () => {
		mockExpEnabled('platform_editor_table_inp');
		const { serverNode, serverClasses, committedClasses, errors } = hydrateInChromium(134);

		expect(errors).toEqual([]);
		expect(committedClasses).toEqual([serverClasses, serverNode.className]);
		expect(serverNode.className).not.toBe(serverClasses);
		const selectors = getActiveSelectedNodeSelectors();
		expect(selectors.length).toBeGreaterThanOrEqual(2);
		expect(selectors.every((selector) => !/\s+(?:\*)?::selection/u.test(selector))).toBe(true);
	});

	it('keeps server classes without a second render in Chromium 134+ when disabled', () => {
		mockExpDisabled('platform_editor_table_inp');
		const { serverNode, serverClasses, committedClasses, errors } = hydrateInChromium(134);

		expect(serverNode.className).toBe(serverClasses);
		expect(committedClasses).toEqual([serverClasses]);
		// React 18 warns about the existing server/client class mismatch in control.
		for (const [message, prop, serverValue] of errors) {
			expect(message).toContain('Prop `%s` did not match');
			expect(prop).toBe('className');
			expect(serverValue).toBe(JSON.stringify(serverClasses));
		}
	});

	it('keeps descendant selection rules after hydration in Chromium 133 when enabled', () => {
		mockExpEnabled('platform_editor_table_inp');
		const { serverNode, serverClasses, committedClasses, errors } = hydrateInChromium(133);

		expect(errors).toEqual([]);
		expect(committedClasses).toEqual([serverClasses]);
		expect(serverNode.className).toBe(serverClasses);
		expect(getActiveSelectedNodeSelectors()).toEqual(
			expect.arrayContaining([expect.stringMatching(/\s+(?:\*)?::selection/u)]),
		);
	});

	it('uses legacy markup during server rendering even in Chromium 134+ when enabled', () => {
		mockExpEnabled('platform_editor_table_inp');
		mockGetBrowserInfo.mockReturnValue({ chrome_version: 133 });
		const legacyMarkup = renderToString(editor);
		mockGetBrowserInfo.mockReturnValue({ chrome_version: 134 });
		expect(renderToString(editor)).toBe(legacyMarkup);
	});

	it('preserves the browser check during server rendering with the experiment disabled', () => {
		mockExpDisabled('platform_editor_table_inp');
		mockGetBrowserInfo.mockReturnValue({ chrome_version: 133 });
		const legacyMarkup = renderToString(editor);
		mockGetBrowserInfo.mockReturnValue({ chrome_version: 134 });
		expect(renderToString(editor)).not.toBe(legacyMarkup);
	});

	it('keeps the parent highlight and omits descendant rules in Chromium 134+', async () => {
		mockGetBrowserInfo.mockReturnValue({ chrome_version: 134 });
		render(editor);

		const selectors = getActiveSelectedNodeSelectors();
		expect(selectors.length).toBeGreaterThanOrEqual(2);
		expect(selectors.every((selector) => !/\s+(?:\*)?::selection/u.test(selector))).toBe(true);
		await expect(document.body).toBeAccessible();
	});

	it.each([
		['older Chromium', { chrome_version: 133 }],
		['Firefox', { gecko: true, chrome_version: Number.NaN }],
		['Safari', { safari: true, chrome_version: Number.NaN }],
		['unknown browser / SSR', { chrome_version: 0 }],
	])('keeps descendant rules for %s', (_name, browser) => {
		mockExpEnabled('platform_editor_table_inp');
		mockGetBrowserInfo.mockReturnValue(browser);
		render(editor);

		expect(getActiveSelectedNodeSelectors()).toEqual(
			expect.arrayContaining([expect.stringMatching(/\s+(?:\*)?::selection/u)]),
		);
	});
});
