import type { Node as PMNode, Schema } from '@atlaskit/editor-prosemirror/model';
import { Fragment } from '@atlaskit/editor-prosemirror/model';

import { AC_XMLNS, default as encodeCxhtml } from './encode-cxhtml';
import {
	parseMacro,
	createCodeFragment,
	getAcTagNode,
	getMacroAttribute,
	getMacroParameters,
	getExtensionMacroParams,
	mapPanelTypeToPm,
} from './utils';

const WORD_CHARS_END_REGEX = /\w+$/u;

/**
 * Converts an `ac:structured-macro` element into a ProseMirror node or fragment.
 */
export function convertConfluenceMacro(
	schema: Schema,
	node: Element,
	parseDomNode: (schema: Schema, dom: Element) => Fragment | PMNode,
): Fragment | PMNode | null | undefined {
	const { macroName, macroId, params, properties } = parseMacro(node);
	const richBodyNode = getAcTagNode(node, 'ac:rich-text-body');
	const richTextBody = richBodyNode ? parseDomNode(schema, richBodyNode).content : null;
	const plainTextBody = properties['ac:plain-text-body'] || '';
	const schemaVersion = node.getAttributeNS(AC_XMLNS, 'schema-version');

	switch (macroName.toUpperCase()) {
		case 'CODE':
			const { language, title } = params;
			return createCodeFragment(schema, plainTextBody, language, title);

		case 'WARNING':
		case 'INFO':
		case 'NOTE':
		case 'TIP':
			const panelTitle = params.title;
			let panelBody: Array<PMNode | Fragment> = [];

			if (panelTitle) {
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				panelBody.push(schema.nodes.heading.createChecked({ level: 3 }, schema.text(panelTitle)));
			}

			if (richTextBody) {
				panelBody = panelBody.concat(richTextBody);
			} else {
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				panelBody.push(schema.nodes.paragraph.createChecked({}));
			}
			// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
			return schema.nodes.panel.createChecked(
				{ panelType: mapPanelTypeToPm(macroName) },
				// TODO: ED-5048 - Fix any, potential issue.
				// Ignored via go/ees005
				// eslint-disable-next-line @typescript-eslint/no-explicit-any
				panelBody as any,
			);

		case 'PANEL':
			// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
			return schema.nodes.panel.createChecked(
				{ panelType: 'note' },
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				richTextBody || [schema.nodes.paragraph.createChecked()],
			);

		case 'JIRA':
			const { key: issueKey } = params;

			// if this is an issue list, render it as unsupported node
			// @see https://product-fabric.atlassian.net/browse/ED-1193?focusedCommentId=26672&page=com.atlassian.jira.plugin.system.issuetabpanels:comment-tabpanel#comment-26672
			if (!issueKey) {
				// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
				return schema.nodes.confluenceUnsupportedInline.createChecked({
					cxhtml: encodeCxhtml(node),
				});
			}

			return schema.text(issueKey);
	}

	if (plainTextBody) {
		// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
		return schema.nodes.codeBlock.createChecked({ language: null }, schema.text(plainTextBody));
	}

	switch (properties['fab:display-type']) {
		case 'INLINE':
			// @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
			return schema.nodes.inlineExtension.createChecked({
				extensionType: 'com.atlassian.confluence.macro.core',
				extensionKey: macroName,
				parameters: {
					macroParams: getExtensionMacroParams(params),
					macroMetadata: {
						macroId: { value: macroId },
						schemaVersion: { value: schemaVersion },
						placeholder: [
							{
								data: { url: properties['fab:placeholder-url'] },
								type: 'image',
							},
						],
					},
				},
			});
		case 'BLOCK':
			const attrs = {
				extensionType: 'com.atlassian.confluence.macro.core',
				extensionKey: macroName,
				parameters: {
					macroParams: getExtensionMacroParams(params),
					macroMetadata: {
						macroId: { value: macroId },
						schemaVersion: { value: schemaVersion },
						placeholder: [
							{
								data: { url: properties['fab:placeholder-url'] },
								type: 'image',
							},
						],
					},
				},
			};
			return richTextBody
				? // @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.bodiedExtension.createChecked(attrs, Fragment.from(richTextBody))
				: // @ts-expect-error TS18048: noUncheckedIndexedAccess flags this pre-existing access assumption.
					schema.nodes.extension.createChecked(attrs);
	}

	return null;
}

/**
 * Converts a WYSIWYG macro placeholder. Only the CODE and NOFORMAT macros are supported.
 */
export function convertWYSIWYGMacro(
	schema: Schema,
	node: Element,
): Fragment | PMNode | null | undefined {
	const name = getMacroAttribute(node, 'name').toUpperCase();

	switch (name) {
		case 'CODE':
		case 'NOFORMAT':
			// Ignored via go/ees005
			// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
			const codeContent = node.querySelector('pre')!.textContent || ' ';
			const { language, title } = getMacroParameters(node);
			return createCodeFragment(schema, codeContent, language, title);
	}

	return null;
}

/**
 * Converts a code block as it is rendered in Confluence view mode.
 */
export function convertCodeFromView(
	schema: Schema,
	node: Element,
): Fragment | PMNode | null | undefined {
	const container = node.querySelector('.container');

	let content = '';
	if (container) {
		const { childNodes } = container;
		for (let i = 0, len = childNodes.length; i < len; i++) {
			// @ts-expect-error TS2532: noUncheckedIndexedAccess flags this pre-existing access assumption.
			content += childNodes[i].textContent + (i === len - 1 ? '' : '\n');
		}
	}

	let language;
	if (node.className) {
		language = (node.className.match(WORD_CHARS_END_REGEX) || [''])[0];
	}

	return createCodeFragment(schema, content, language);
}

/**
 * Converts a noformat block as it is rendered in Confluence view mode.
 */
export function convertNoFormatFromView(
	schema: Schema,
	node: Element,
): Fragment | PMNode | null | undefined {
	// Ignored via go/ees005
	// eslint-disable-next-line @typescript-eslint/no-non-null-assertion
	const codeContent = node.querySelector('pre')!.textContent || ' ';
	return createCodeFragment(schema, codeContent);
}
