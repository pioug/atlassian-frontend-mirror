import type { NodeSerializerOpts } from '../../interfaces';
import { styles as strongStyles } from '../../marks/strong';
import { styles as underlineStyles } from '../../marks/underline';
import { styles as panelStyles } from '../../nodes/panel';
import { styles as paragraphStyles } from '../../nodes/paragraph';
import { styles as tableStyles } from '../../nodes/table';
import combinedStyles from '../../styles';
import {
	codeFontFamily,
	commonStyle,
	fontFamily,
	fontSize,
	fontWeight,
	lineHeight,
} from '../../styles/common';
import {
	CS_CONTENT_PREFIX,
	MEDIA_PREVIEW_IMAGE_HEIGHT,
	MEDIA_PREVIEW_IMAGE_WIDTH,
	createClassName,
	getInlineImageSizeFromParentNode,
	headingSizes,
} from '../../styles/util';

const createOpts = (parent?: { name: string; attrs?: { level?: number } }): NodeSerializerOpts =>
	({
		attrs: {},
		marks: [],
		node: {},
		parent: parent ? { type: { name: parent.name }, attrs: parent.attrs || {} } : undefined,
	}) as unknown as NodeSerializerOpts;

describe('styles/util', () => {
	describe('constants', () => {
		it('should expose the class name prefix', () => {
			expect(CS_CONTENT_PREFIX).toBe('csg');
		});

		it('should expose the media preview image size', () => {
			expect(MEDIA_PREVIEW_IMAGE_WIDTH).toBe(162);
			expect(MEDIA_PREVIEW_IMAGE_HEIGHT).toBe(108);
		});

		it('should expose the heading sizes', () => {
			expect(headingSizes).toEqual({
				h900: { size: 35, lineHeight: 40 },
				h800: { size: 29, lineHeight: 32 },
				h700: { size: 24, lineHeight: 28 },
				h600: { size: 20, lineHeight: 24 },
				h500: { size: 16, lineHeight: 20 },
				h400: { size: 14, lineHeight: 16 },
				h300: { size: 12, lineHeight: 16 },
				h200: { size: 12, lineHeight: 16 },
				h100: { size: 11, lineHeight: 16 },
			});
		});
	});

	describe('createClassName', () => {
		it('should prefix the name with csg', () => {
			expect(createClassName('table')).toBe('csg-table');
		});

		it('should handle an empty name', () => {
			expect(createClassName('')).toBe('csg-');
		});
	});

	describe('getInlineImageSizeFromParentNode', () => {
		it('should return the default size when there is no parent', () => {
			expect(getInlineImageSizeFromParentNode(createOpts())).toEqual({ size: 20, shift: 5 });
		});

		it('should return the default size for a non-heading parent', () => {
			expect(getInlineImageSizeFromParentNode(createOpts({ name: 'paragraph' }))).toEqual({
				size: 20,
				shift: 5,
			});
		});

		it.each([
			[1, { size: 29, shift: 4 }],
			[2, { size: 24, shift: 4 }],
			[3, { size: 20, shift: 4 }],
			[4, { size: 16, shift: 3 }],
			[5, { size: 14, shift: 2 }],
			[6, { size: 12, shift: 2 }],
		])('should return the size for a heading of level %s', (level, expected) => {
			expect(
				getInlineImageSizeFromParentNode(createOpts({ name: 'heading', attrs: { level } })),
			).toEqual(expected);
		});

		it('should return the default size for a heading with an unknown level', () => {
			expect(
				getInlineImageSizeFromParentNode(createOpts({ name: 'heading', attrs: { level: 7 } })),
			).toEqual({ size: 20, shift: 5 });
		});

		it('should return the default size for a heading without a level', () => {
			expect(getInlineImageSizeFromParentNode(createOpts({ name: 'heading' }))).toEqual({
				size: 20,
				shift: 5,
			});
		});
	});
});

describe('styles/common', () => {
	it('should export the font family stack starting with the system font', () => {
		expect(fontFamily.startsWith('-apple-system, BlinkMacSystemFont,')).toBe(true);
		expect(fontFamily.endsWith('sans-serif')).toBe(true);
	});

	it('should export the code font family stack ending with monospace', () => {
		expect(codeFontFamily).toContain("'SFMono-Medium'");
		expect(codeFontFamily.endsWith('monospace')).toBe(true);
	});

	it('should export the base font size, line height and weight', () => {
		expect(fontSize).toBe('14px');
		expect(lineHeight).toBe('24px');
		expect(fontWeight).toBe('400');
	});

	it('should build commonStyle from the exported constants', () => {
		expect(commonStyle).toEqual({
			'font-family': fontFamily,
			'font-size': fontSize,
			'font-weight': 400,
			'line-height': lineHeight,
		});
	});

	it('should keep the commonStyle font weight as a number', () => {
		expect(typeof commonStyle['font-weight']).toBe('number');
		expect(typeof fontWeight).toBe('string');
	});
});

describe('styles', () => {
	it('should export a non-empty string as the default export', () => {
		expect(typeof combinedStyles).toBe('string');
		expect(combinedStyles.length).toBeGreaterThan(0);
	});

	it('should define the wrapper class with the common font settings', () => {
		expect(combinedStyles).toContain('.csg-wrapper {');
		expect(combinedStyles).toContain(`font-family: ${fontFamily};`);
		expect(combinedStyles).toContain(`font-size: ${fontSize};`);
		expect(combinedStyles).toContain(`font-weight: ${fontWeight};`);
		expect(combinedStyles).toContain(`line-height: ${lineHeight};`);
		expect(combinedStyles).toContain('vertical-align: baseline;');
	});

	it.each([
		['strong mark', strongStyles],
		['underline mark', underlineStyles],
		['panel node', panelStyles],
		['paragraph node', paragraphStyles],
		['table node', tableStyles],
	])('should include the styles of the %s', (_name, styles) => {
		expect(styles.trim().length).toBeGreaterThan(0);
		expect(combinedStyles).toContain(styles);
	});

	it('should hide the diff image overlay inside the wrapper', () => {
		expect(combinedStyles).toContain('.csg-wrapper span.diff-image-overlay {');
		expect(combinedStyles).toContain('display: none;');
	});

	it('should hide removed diff images in panels and task item icons', () => {
		expect(combinedStyles).toContain('.csg-panel > span.diff-image-container.diff-removed');
		expect(combinedStyles).toContain('.csg-taskItem-iconTd');
	});

	it('should not contain unresolved template placeholders', () => {
		expect(combinedStyles).not.toContain('undefined');
		expect(combinedStyles).not.toContain('${');
	});
});
