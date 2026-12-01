import React from 'react';

import { renderToString } from 'react-dom/server';

import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';

import { NativeEmbedAncestorStyles } from '../ancestor-styles';

const GATE = 'native_embeds_static_ancestor_styles';

// Emotion's dev mode puts each rule in its own sheet, so count rules, not sheets.
const countRulesWith = (selector: string) =>
	Array.from(document.styleSheets)
		.flatMap((sheet) => Array.from(sheet.cssRules))
		.filter((rule) => rule.cssText.includes(selector)).length;

const alignmentSelector = '.extension-container:not(:has([data-native-tabs]))';
const inlineWidthSelector = '.inline-extension-renderer:has(';

describe('NativeEmbedAncestorStyles', () => {
	describe.each([
		['on', passGate],
		['off', failGate],
	])('with %s gate', (_, setGate) => {
		beforeEach(() => setGate(GATE));

		it('installs only the alignment rules for other embeds', () => {
			render(<NativeEmbedAncestorStyles shouldFillInlineWidth={false} />);

			expect(countRulesWith(alignmentSelector)).toBeGreaterThan(0);
			expect(countRulesWith(inlineWidthSelector)).toBe(0);
		});

		it('installs the inline width rules while they are needed', () => {
			const { rerender } = render(<NativeEmbedAncestorStyles shouldFillInlineWidth />);
			expect(countRulesWith(inlineWidthSelector)).toBeGreaterThan(0);

			rerender(<NativeEmbedAncestorStyles shouldFillInlineWidth={false} />);
			expect(countRulesWith(inlineWidthSelector)).toBe(0);
		});

		it('removes every rule when the embed unmounts', () => {
			const { unmount } = render(<NativeEmbedAncestorStyles shouldFillInlineWidth />);

			unmount();

			expect(countRulesWith(alignmentSelector)).toBe(0);
			expect(countRulesWith(inlineWidthSelector)).toBe(0);
		});
	});

	it('renders the rules as static style elements next to the embed when the gate is on', () => {
		passGate(GATE);

		render(<NativeEmbedAncestorStyles shouldFillInlineWidth />);

		expect(document.body.querySelectorAll('style')).toHaveLength(2);
	});

	it('leaves the rules to Emotion when the gate is off', () => {
		failGate(GATE);

		render(<NativeEmbedAncestorStyles shouldFillInlineWidth />);

		expect(document.body.querySelectorAll('style')).toHaveLength(0);
	});

	it('keeps child combinators intact in server HTML when the gate is on', () => {
		passGate(GATE);

		const html = renderToString(<NativeEmbedAncestorStyles shouldFillInlineWidth />);

		expect(html).toContain(
			'[data-native-embed-alignment="center"] > [data-testid="native-embed-initial-placeholder"]',
		);
		expect(html).not.toContain('&gt;');
	});
});
