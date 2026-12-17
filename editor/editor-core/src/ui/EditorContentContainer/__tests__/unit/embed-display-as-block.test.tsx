import React from 'react';

import { renderToStaticMarkup } from 'react-dom/server';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { resetAllExperiments } from '@atlassian/experiment-test-utils/reset-all-experiments';

import EditorContentContainer from '../../EditorContentContainer';

const renderContainer = (allowEmbedDisplayAsBlock: boolean | undefined) => {
	const markup = renderToStaticMarkup(
		<EditorContentContainer allowEmbedDisplayAsBlock={allowEmbedDisplayAsBlock}>
			<div data-testid="editor-content" />
		</EditorContentContainer>,
	);
	const container = document.createElement('div');
	container.innerHTML = markup;
	return container;
};

const getAttribute = (container: HTMLElement) =>
	container
		.querySelector('[data-testid="editor-content-container"]')
		?.getAttribute('data-embed-display-as-block');

describe('when platform_editor_add_allow_embed_display_as_block is on', () => {
	beforeEach(() => {
		mockExpEnabled('platform_editor_add_allow_embed_display_as_block');
	});

	it('keeps responsive styles when the legacy experiment is disabled', () => {
		mockExpEnabled('platform_editor_preview_panel_responsiveness');
		const legacyEnabled = renderContainer(true);
		resetAllExperiments();
		mockExpEnabled('platform_editor_add_allow_embed_display_as_block');
		mockExpDisabled('platform_editor_preview_panel_responsiveness');
		const legacyDisabled = renderContainer(true);

		expect(getAttribute(legacyDisabled)).toBe('true');
		expect(
			legacyDisabled.querySelector('[data-testid="editor-content-container"]')?.className,
		).toBe(legacyEnabled.querySelector('[data-testid="editor-content-container"]')?.className);
	});

	it.each([true, false, undefined])(
		'includes the embed display option in initial server markup (%s)',
		(allowEmbedDisplayAsBlock) => {
			const container = renderContainer(allowEmbedDisplayAsBlock);
			expect(getAttribute(container)).toBe(allowEmbedDisplayAsBlock ? 'true' : null);
			expect(container.querySelector('[data-testid="editor-content"]')).not.toHaveAttribute(
				'data-embed-display-as-block',
			);
		},
	);
});

describe('when platform_editor_add_allow_embed_display_as_block is off', () => {
	beforeEach(() => {
		mockExpDisabled('platform_editor_add_allow_embed_display_as_block');
	});

	it('does not include the embed display attribute even when the option is set', () => {
		expect(getAttribute(renderContainer(true))).toBeNull();
	});
});
