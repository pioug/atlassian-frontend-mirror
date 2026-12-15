import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import EditorContentContainer from '../../EditorContentContainer';

// The appearance resolves platform_editor_advanced_layouts_opt_in into allowAdvancedLayouts, and
// gate off always resolves to true, so the container only needs the prop in both states.
const renderSelectedLayout = (allowAdvancedLayouts: boolean) => {
	render(
		<EditorContentContainer appearance="full-page" allowAdvancedLayouts={allowAdvancedLayouts}>
			Document
		</EditorContentContainer>,
	);
	const owner = screen.getByTestId('editor-content-container');
	owner.innerHTML = `<div class="ProseMirror"><div class="layoutSectionView-content-wrap ak-editor-selected-node"><div data-layout-section="true" data-testid="layout-section"></div></div></div>`;
	return screen.getByTestId('layout-section');
};

const matches = (element: Element, selector: string) => {
	try {
		return element.matches(selector);
	} catch {
		return false;
	}
};

// Rules from layoutSelectedStylesAdvancedFix: a section-level inset shadow for the selected layout
const hasSectionSelectionShadow = (element: Element) =>
	Array.from(document.styleSheets)
		.flatMap((sheet) => Array.from(sheet.cssRules))
		.some(
			(rule) =>
				rule instanceof CSSStyleRule &&
				/inset.*--ds-border-selected/u.test(rule.style.getPropertyValue('box-shadow')) &&
				matches(element, rule.selectorText),
		);

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage -- asserts emitted styles only
describe('EditorContentContainer layout selection styles', () => {
	it('draws the section selection shadow with advanced layouts', () => {
		expect(hasSectionSelectionShadow(renderSelectedLayout(true))).toBe(true);
	});

	it('does not draw the section selection shadow without advanced layouts', () => {
		expect(hasSectionSelectionShadow(renderSelectedLayout(false))).toBe(false);
	});
});
