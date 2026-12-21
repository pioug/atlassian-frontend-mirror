import type { IntlShape, MessageDescriptor } from 'react-intl';

import type { Node as PMNode } from '@atlaskit/editor-prosemirror/model';

type UnsupportedContentMessage = MessageDescriptor & { defaultMessage: string };

/**
 * Resolves the label shown on an unsupported content node.
 */
export function getUnsupportedContent(
	message: UnsupportedContentMessage,
	prefix: string,
	node?: PMNode,
	intl?: IntlShape,
): string {
	const defaultLocale = 'en';
	let canTranslateToLocale = true;
	const locale = intl ? intl.locale : defaultLocale;
	let finalMessage = message.defaultMessage;

	if (node && locale.startsWith(defaultLocale)) {
		const { originalValue } = node.attrs;
		if (originalValue.text || (originalValue.attrs && originalValue.attrs.text)) {
			finalMessage = originalValue.text ? originalValue.text : originalValue.attrs.text;
			canTranslateToLocale = false;
		} else if (originalValue.type) {
			finalMessage = `${prefix} ${originalValue.type}`;
			canTranslateToLocale = false;
		}
	}

	if (intl && canTranslateToLocale) {
		return intl.formatMessage(message);
	}

	return finalMessage;
}
