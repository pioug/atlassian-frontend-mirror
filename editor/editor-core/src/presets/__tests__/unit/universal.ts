import { datePlugin } from '@atlaskit/editor-plugins/date';
import * as date from '@atlaskit/editor-plugins/date';
import { quickInsertPlugin } from '@atlaskit/editor-plugins/quick-insert';
import * as quickInsert from '@atlaskit/editor-plugins/quick-insert';
import { tablesPlugin } from '@atlaskit/editor-plugins/table';
import * as table from '@atlaskit/editor-plugins/table';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import createUniversalPreset from '../../universal';

jest.mock('@atlaskit/editor-plugins/table', () => ({
	__esModule: true,
	...jest.requireActual('@atlaskit/editor-plugins/table'),
}));

jest.mock('@atlaskit/editor-plugins/date', () => ({
	__esModule: true,
	...jest.requireActual('@atlaskit/editor-plugins/date'),
}));

jest.mock('@atlaskit/editor-plugins/quick-insert', () => ({
	__esModule: true,
	...jest.requireActual('@atlaskit/editor-plugins/quick-insert'),
}));

describe('createUniversalPreset', () => {
	afterEach(() => {
		jest.resetAllMocks();
	});

	it('should be default have all the plugins', () => {
		const preset = createUniversalPreset({
			appearance: 'full-page',
			props: { paste: {} },
			featureFlags: {},
		});
		const plugins = preset.build();

		// Ignored via go/ees007
		// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
		// TODO: We need to uncomment the modules here in https://product-fabric.atlassian.net/browse/ED-16575
		// This is because we should allow these modules by default in this ticket for this preset.

		const defaultPluginNames = [
			'paste',
			'clipboard',
			'base',
			'blockType',
			'placeholder',
			'clearMarksOnEmptyDoc',
			'hyperlink',
			'textFormatting',
			'width',
			'quickInsert',
			'typeAhead',
			'unsupportedContent',
			'editorDisabled',
			'submitEditor',
			'floatingToolbar',
			'selection',
			'codeBlock',
			'dataConsumer',
			'list',
			'contextPanel',
			'scrollIntoView',
			'toolbarListsIndentation',
			'insertBlock',
			// 'table',
			// 'breakout',
			// 'alignment',
			// 'textColor',
			// 'rule',
			// 'expand',
			// 'grid',
			// 'media',
			// 'caption',
			// 'taskDecision',
			// 'feedbackDialog',
			// 'helpDialog',
			// 'confluenceJiraIssue',
			// 'panel',
			// 'extension',
			// 'date',
			// 'layout',
			// 'placeholderText',
			// 'status',
			// 'indentation',
			// 'findReplace',
			// 'fragmentPlugin',
		];
		expect(plugins).toEqual(
			expect.arrayContaining(defaultPluginNames.map((name) => expect.objectContaining({ name }))),
		);
		expect(plugins.length).toBeGreaterThanOrEqual(defaultPluginNames.length);
	});

	describe('quick insert', () => {
		it('merges the initial plugin configuration with existing Quick Insert options', () => {
			jest.spyOn(quickInsert, 'quickInsertPlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: {
					paste: {},
					quickInsert: { disableDefaultItems: true },
				},
				featureFlags: {},
				initialPluginConfiguration: {
					quickInsertPlugin: { blockControlButtonEnabled: false },
				},
			});

			preset.build();

			expect(quickInsertPlugin).toHaveBeenCalledWith({
				config: expect.objectContaining({
					blockControlButtonEnabled: false,
					disableDefaultItems: true,
				}),
			});
		});

		it('maps the deprecated quickInsertButtonEnabled: false with registry fixes', () => {
			mockExpEnabled('platform_editor_block_controls_registry_fixes');
			jest.spyOn(quickInsert, 'quickInsertPlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {} },
				featureFlags: {},
				initialPluginConfiguration: {
					blockControlsPlugin: { quickInsertButtonEnabled: false },
				},
			});

			preset.build();

			expect(quickInsertPlugin).toHaveBeenCalledWith({
				config: expect.objectContaining({ blockControlButtonEnabled: false }),
			});
		});

		it('lets the Quick Insert plugin configuration override the deprecated option', () => {
			mockExpEnabled('platform_editor_block_controls_registry_fixes');
			jest.spyOn(quickInsert, 'quickInsertPlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {} },
				featureFlags: {},
				initialPluginConfiguration: {
					blockControlsPlugin: { quickInsertButtonEnabled: false },
					quickInsertPlugin: { blockControlButtonEnabled: true },
				},
			});

			preset.build();

			expect(quickInsertPlugin).toHaveBeenCalledWith({
				config: expect.objectContaining({ blockControlButtonEnabled: true }),
			});
		});
	});

	describe('table', () => {
		beforeEach(() => {
			jest.mock('@atlaskit/editor-plugins/table');
		});

		it('should add tablePlugin if allowTables is true', () => {
			// Ignored via go/ees007
			// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
			// TODO: We need to remove the allowTables prop passed here in https://product-fabric.atlassian.net/browse/ED-16575
			// This is because we should be allow tables by default
			jest.spyOn(table, 'tablesPlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {}, allowTables: true },
				featureFlags: {},
			});
			expect(tablesPlugin).toHaveBeenCalledTimes(0);
			preset.build();
			expect(tablesPlugin).toHaveBeenCalledTimes(1);
			expect(tablesPlugin).toHaveBeenCalledWith({
				config: expect.objectContaining({
					fullWidthEnabled: false,
					wasFullWidthEnabled: undefined,
				}),
			});
		});

		it('should add tablePlugin if allowTables is true where previous appearance was full-width', () => {
			// Ignored via go/ees007
			// eslint-disable-next-line @atlaskit/editor/enforce-todo-comment-format
			// TODO: We need to remove the allowTables prop passed here in https://product-fabric.atlassian.net/browse/ED-16575
			// This is because we should be allow tables by default
			jest.spyOn(table, 'tablesPlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {}, allowTables: true },
				featureFlags: {},
				prevAppearance: 'full-width',
			});
			expect(tablesPlugin).toHaveBeenCalledTimes(0);
			preset.build();
			expect(tablesPlugin).toHaveBeenCalledTimes(1);
			expect(tablesPlugin).toHaveBeenCalledWith({
				config: expect.objectContaining({
					fullWidthEnabled: false,
					wasFullWidthEnabled: true,
				}),
			});
		});
	});

	describe('date', () => {
		beforeEach(() => {
			jest.mock('@atlaskit/editor-plugins/date');
		});

		it('should add datePlugin if allowDate is true', () => {
			jest.spyOn(date, 'datePlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {}, allowDate: true },
				featureFlags: {},
			});
			expect(datePlugin).toHaveBeenCalledTimes(0);
			preset.build();
			expect(datePlugin).toHaveBeenCalledTimes(1);
		});

		it('should NOT add datePlugin if allowDate is false', () => {
			jest.spyOn(date, 'datePlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {}, allowDate: false },
				featureFlags: {},
			});
			expect(datePlugin).toHaveBeenCalledTimes(0);
			preset.build();
			expect(datePlugin).toHaveBeenCalledTimes(0);
		});

		it('should add datePlugin if allowDate is is an object with weekStartDay', () => {
			jest.spyOn(date, 'datePlugin');
			const preset = createUniversalPreset({
				appearance: 'full-page',
				props: { paste: {}, allowDate: { weekStartDay: 0 } },
				featureFlags: {},
			});
			expect(datePlugin).toHaveBeenCalledTimes(0);
			preset.build();
			expect(datePlugin).toHaveBeenCalledTimes(1);
			expect(datePlugin).toHaveBeenCalledWith(
				expect.objectContaining({
					config: {
						weekStartDay: 0,
					},
				}),
			);
		});
	});
});
