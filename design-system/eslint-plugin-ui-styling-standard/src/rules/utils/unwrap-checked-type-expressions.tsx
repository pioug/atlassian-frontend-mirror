import type { Node } from 'estree';

import { isTypeWrapper } from './is-type-wrapper';

type TypeAnnotation = {
	type: string;
	typeName?: { type: string; name: string };
	types?: TypeAnnotation[];
};

type TypeExpression = {
	type: string;
	expression: Node;
	typeAnnotation?: TypeAnnotation;
};

function hasUncheckedType(annotation: TypeAnnotation): boolean {
	return (
		annotation.type === 'TSAnyKeyword' ||
		annotation.type === 'TSUnknownKeyword' ||
		((annotation.type === 'TSUnionType' || annotation.type === 'TSIntersectionType') &&
			annotation.types?.some(hasUncheckedType) === true)
	);
}

export function unwrapCheckedTypeExpressions(node: Node, allowConstAssertion = true): Node {
	let value = node;
	while (isTypeWrapper(value)) {
		const { type, typeAnnotation, expression } = value as unknown as TypeExpression;
		const isConstAssertion =
			allowConstAssertion &&
			type === 'TSAsExpression' &&
			typeAnnotation?.type === 'TSTypeReference' &&
			typeAnnotation.typeName?.type === 'Identifier' &&
			typeAnnotation.typeName.name === 'const';
		const isSatisfies =
			type === 'TSSatisfiesExpression' &&
			typeAnnotation !== undefined &&
			!hasUncheckedType(typeAnnotation);
		if (!isConstAssertion && !isSatisfies) {
			break;
		}
		value = expression;
	}
	return value;
}
