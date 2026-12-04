import { type API, type FileInfo } from 'jscodeshift';

const INLINE_EDIT_ENTRY_POINT = '@atlaskit/inline-edit';

const renamedProps = new Map([
	['editButtonLabel', 'valueLabel'],
	['label', 'inputLabel'],
	['editLabel', 'editInstructionLabel'],
]);

export default function transformer(file: FileInfo, api: API): string {
	const j = api.jscodeshift;
	const source = j(file.source);
	const inlineEditIdentifiers = new Set<string>();

	source
		.find(j.ImportDeclaration)
		.filter(
			(path) =>
				typeof path.value.source.value === 'string' &&
				(path.value.source.value === INLINE_EDIT_ENTRY_POINT ||
					path.value.source.value.startsWith(`${INLINE_EDIT_ENTRY_POINT}/`)),
		)
		.forEach((path) => {
			path.value.specifiers?.forEach((specifier) => {
				if (specifier.type === 'ImportDefaultSpecifier') {
					if (specifier.local?.name) {
						inlineEditIdentifiers.add(specifier.local.name);
					}
				}
				if (
					specifier.type === 'ImportSpecifier' &&
					specifier.imported.type === 'Identifier' &&
					(specifier.imported.name === 'InlineEdit' ||
						specifier.imported.name === 'InlineEditableTextfield')
				) {
					inlineEditIdentifiers.add(specifier.local?.name ?? specifier.imported.name);
				}
			});
		});

	if (inlineEditIdentifiers.size === 0) {
		return file.source;
	}

	let hasChanges = false;
	source.find(j.JSXOpeningElement).forEach((path) => {
		if (
			path.value.name.type !== 'JSXIdentifier' ||
			!inlineEditIdentifiers.has(path.value.name.name)
		) {
			return;
		}

		for (const [deprecatedProp, replacementProp] of renamedProps) {
			const currentAttributes = path.value.attributes;
			if (!currentAttributes) {
				continue;
			}
			const deprecatedAttribute = currentAttributes.find(
				(attribute) =>
					attribute.type === 'JSXAttribute' &&
					attribute.name.type === 'JSXIdentifier' &&
					attribute.name.name === deprecatedProp,
			);
			if (!deprecatedAttribute || deprecatedAttribute.type !== 'JSXAttribute') {
				continue;
			}

			const replacementAlreadyExists = currentAttributes.some(
				(attribute) =>
					attribute.type === 'JSXAttribute' &&
					attribute.name.type === 'JSXIdentifier' &&
					attribute.name.name === replacementProp,
			);

			// When both props are present, leave them both in place. While
			// `platform_inline_edit_accessible_name` is off, InlineEdit gives the legacy prop
			// priority, so removing it here would change the accessible name consumers ship.
			if (replacementAlreadyExists) {
				continue;
			}
			deprecatedAttribute.name = j.jsxIdentifier(replacementProp);
			hasChanges = true;
		}
	});

	return hasChanges ? source.toSource({ quote: 'single' }) : file.source;
}
