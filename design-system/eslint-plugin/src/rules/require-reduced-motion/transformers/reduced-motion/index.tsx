import type { Rule, Scope } from 'eslint';
import {
	type CallExpression,
	isNodeOfType,
	type ObjectExpression,
	type Property,
} from 'eslint-codemod-utils';

import { getScope } from '@atlaskit/eslint-utils/context-compat';

import { FunctionCall } from '../../../../ast-nodes/function-call';
import { ObjectEntry } from '../../../../ast-nodes/object-entry';
import motionTokens from './motion-tokens';
import movementProperties from './movement-idents';

const nonSpatialProperties = new Set(movementProperties.nonSpatial);
const spatialProperties = new Set(movementProperties.spatial);

function normaliseMediaQuery(key: string): string {
	return key
		.toLowerCase()
		.replace(/\s*:\s*/g, ':')
		.replace(/\s+/g, ' ')
		.trim();
}

const REDUCE_QUERY = normaliseMediaQuery('@media (prefers-reduced-motion: reduce)');
const NO_PREFERENCE_QUERY = normaliseMediaQuery('@media (prefers-reduced-motion: no-preference)');

const TRANSITION_KEYS = new Set(['transition', 'transitionProperty', 'transition-property']);
const TRANSITION_PROPERTY_KEYS = new Set(['transitionProperty', 'transition-property']);
const ANIMATION_KEYS = new Set(['animation', 'animationName', 'animation-name']);

type MessageId = 'requireReducedMotion' | 'preserveNonSpatialMotion';
type Channel = 'transition' | 'animation';

type Portion = {
	spatial: Set<string>;
	nonSpatial: Set<string>;
};

type Declaration = {
	node: Property;
	portion: Portion;
};

type Ref = {
	node: Property;
	messageIds: MessageId[];
};

type Check =
	| {
			success: false;
			ref: undefined;
	  }
	| {
			success: true;
			ref: Ref;
	  };

const EMPTY_PORTION: Portion = {
	spatial: new Set(),
	nonSpatial: new Set(),
};

export const RequireReducedMotion: {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void;
	_check(node: Rule.Node, context: Rule.RuleContext): Check;
	_report(ref: Ref, context: Rule.RuleContext): void;
} = {
	lint(node: Rule.Node, { context }: { context: Rule.RuleContext }): void {
		const { success, ref } = RequireReducedMotion._check(node, context);
		if (!success) {
			return;
		}

		RequireReducedMotion._report(ref, context);
	},

	_check(node: Rule.Node, context: Rule.RuleContext): Check {
		if (!isNodeOfType(node, 'Property')) {
			return { success: false, ref: undefined };
		}

		const key = ObjectEntry.getPropertyName(node);
		if (!key) {
			return { success: false, ref: undefined };
		}

		const channel = channelFor(key);
		if (!channel) {
			return { success: false, ref: undefined };
		}

		// Shorthand transitions other than `none`, and unknown animation names, are ignored.
		if (!readPortion(node, context)) {
			return { success: false, ref: undefined };
		}

		const styleObject = enclosingStyleObject(node);
		if (!styleObject) {
			return { success: false, ref: undefined };
		}

		const messageIds = messageIdsFor(node, channel, styleObject, context);
		if (messageIds.length === 0) {
			return { success: false, ref: undefined };
		}

		return { success: true, ref: { node, messageIds } };
	},

	_report(ref: Ref, context: Rule.RuleContext): void {
		for (const messageId of ref.messageIds) {
			context.report({ node: ref.node, messageId });
		}
	},
};

function channelFor(key: string): Channel | undefined {
	if (TRANSITION_KEYS.has(key)) {
		return 'transition';
	}

	if (ANIMATION_KEYS.has(key)) {
		return 'animation';
	}

	return undefined;
}

function messageIdsFor(
	node: Property,
	channel: Channel,
	styleObject: ObjectExpression,
	context: Rule.RuleContext,
): MessageId[] {
	const base = declarationOn(styleObject, channel, context);
	const reduceObject = mediaObject(styleObject, REDUCE_QUERY);
	const noPreferenceObject = mediaObject(styleObject, NO_PREFERENCE_QUERY);
	const reduce = reduceObject ? declarationOn(reduceObject, channel, context) : undefined;
	const noPreference = noPreferenceObject
		? declarationOn(noPreferenceObject, channel, context)
		: undefined;
	const reduced = reduce?.portion ?? base?.portion ?? EMPTY_PORTION;
	const full = noPreference?.portion ?? base?.portion ?? EMPTY_PORTION;
	const messageIds: MessageId[] = [];

	const reducedSource = reduce ?? base;
	if (reduced.spatial.size > 0 && reducedSource?.node === node) {
		messageIds.push('requireReducedMotion');
	}

	const losesNonSpatial = [...full.nonSpatial].some(
		(property) => !reduced.nonSpatial.has(property),
	);
	const preserveSource = reduce ?? noPreference ?? base;
	if (losesNonSpatial && preserveSource?.node === node) {
		messageIds.push('preserveNonSpatialMotion');
	}

	return messageIds;
}

function declarationOn(
	object: ObjectExpression,
	channel: Channel,
	context: Rule.RuleContext,
): Declaration | undefined {
	let declaration: Declaration | undefined;

	for (const entry of object.properties) {
		if (!isNodeOfType(entry, 'Property')) {
			continue;
		}

		if (isNodeOfType(entry.value, 'ObjectExpression')) {
			continue;
		}

		const key = ObjectEntry.getPropertyName(entry);
		if (!key) {
			continue;
		}

		if (channelFor(key) !== channel) {
			continue;
		}

		const portion = readPortion(entry, context);
		if (!portion) {
			continue;
		}

		declaration = { node: entry, portion };
	}

	return declaration;
}

function mediaObject(object: ObjectExpression, query: string): ObjectExpression | undefined {
	for (const entry of object.properties) {
		if (!isNodeOfType(entry, 'Property')) {
			continue;
		}

		const name = ObjectEntry.getPropertyName(entry);
		if (!name || normaliseMediaQuery(name) !== query) {
			continue;
		}

		if (!isNodeOfType(entry.value, 'ObjectExpression')) {
			return undefined;
		}

		return entry.value;
	}

	return undefined;
}

function enclosingStyleObject(property: Property): ObjectExpression | undefined {
	const parent = (property as Rule.Node).parent;
	if (parent?.type !== 'ObjectExpression') {
		return undefined;
	}

	const parentEntry = parent.parent;
	if (parentEntry?.type !== 'Property') {
		return parent;
	}

	const parentKey = ObjectEntry.getPropertyName(parentEntry as Property);
	const normalisedKey = parentKey ? normaliseMediaQuery(parentKey) : undefined;
	if (normalisedKey !== REDUCE_QUERY && normalisedKey !== NO_PREFERENCE_QUERY) {
		return parent;
	}

	const styleObject = parentEntry.parent;
	if (styleObject?.type !== 'ObjectExpression') {
		return undefined;
	}

	return styleObject;
}

function readPortion(property: Property, context: Rule.RuleContext): Portion | undefined {
	const key = ObjectEntry.getPropertyName(property);
	if (!key) {
		return undefined;
	}

	const value = property.value;
	if (isNodeOfType(value, 'Literal') && typeof value.value === 'string') {
		if (value.value.trim() === 'none') {
			return EMPTY_PORTION;
		}

		if (!TRANSITION_PROPERTY_KEYS.has(key)) {
			return undefined;
		}

		return portionFromProperties(value.value.split(',').map((part) => part.trim()));
	}

	if (isNodeOfType(value, 'CallExpression')) {
		const token = tokenName(value);
		if (token) {
			const properties = motionTokens[token];
			if (!properties) {
				return undefined;
			}

			return portionFromProperties(properties);
		}

		return portionFromKeyframesCall(value);
	}

	if (!ANIMATION_KEYS.has(key)) {
		return undefined;
	}

	if (!isNodeOfType(value, 'Identifier')) {
		return undefined;
	}

	return portionFromIdentifier(value.name, value as Rule.Node, context);
}

function portionFromProperties(properties: string[]): Portion | undefined {
	const portion: Portion = { spatial: new Set(), nonSpatial: new Set() };

	for (const property of properties) {
		// `all` animates every property, including transform and layout.
		if (property === 'all') {
			for (const name of spatialProperties) {
				portion.spatial.add(name);
			}
			for (const name of nonSpatialProperties) {
				portion.nonSpatial.add(name);
			}
			continue;
		}

		if (nonSpatialProperties.has(property)) {
			portion.nonSpatial.add(property);
		} else if (spatialProperties.has(property)) {
			portion.spatial.add(property);
		}
	}

	if (portion.spatial.size === 0 && portion.nonSpatial.size === 0) {
		return undefined;
	}

	return portion;
}

function tokenName(node: CallExpression): string | undefined {
	if (FunctionCall.getName(node) !== 'token') {
		return undefined;
	}

	const argument = FunctionCall.getArgumentAtPos(node, 0);
	if (argument?.type === 'Literal') {
		return argument.value;
	}

	const first = node.arguments[0];
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	if (!isNodeOfType(first, 'TemplateLiteral')) {
		return undefined;
	}

	if (first.expressions.length !== 0) {
		return undefined;
	}

	if (!first.quasis[0]) {
		return undefined;
	}

	return first.quasis[0].value.cooked ?? first.quasis[0].value.raw;
}

function portionFromKeyframesCall(node: CallExpression): Portion | undefined {
	if (FunctionCall.getName(node) !== 'keyframes') {
		return undefined;
	}

	const argument = FunctionCall.getArgumentAtPos(node, 0);
	if (argument?.type !== 'ObjectExpression') {
		return undefined;
	}

	const properties: string[] = [];
	for (const stop of argument.value.properties) {
		if (!isNodeOfType(stop, 'Property')) {
			continue;
		}

		if (!isNodeOfType(stop.value, 'ObjectExpression')) {
			continue;
		}

		for (const declaration of stop.value.properties) {
			if (!isNodeOfType(declaration, 'Property')) {
				continue;
			}

			const name = ObjectEntry.getPropertyName(declaration);
			if (!name) {
				continue;
			}

			properties.push(name.replace(/[A-Z]/g, (character) => `-${character.toLowerCase()}`));
		}
	}

	return portionFromProperties(properties);
}

function portionFromIdentifier(
	name: string,
	identifier: Rule.Node,
	context: Rule.RuleContext,
): Portion | undefined {
	const variable = findVariable(context, identifier, name);
	if (!variable) {
		return undefined;
	}

	for (const definition of variable.defs) {
		if (definition.node.type !== 'VariableDeclarator') {
			continue;
		}

		const init = (definition.node as { init?: Rule.Node | null }).init;
		if (!init) {
			continue;
		}

		if (!isNodeOfType(init, 'CallExpression')) {
			continue;
		}

		const token = tokenName(init);
		if (token) {
			const properties = motionTokens[token];
			if (!properties) {
				return undefined;
			}

			return portionFromProperties(properties);
		}

		return portionFromKeyframesCall(init);
	}

	return undefined;
}

function findVariable(
	context: Rule.RuleContext,
	node: Rule.Node,
	name: string,
): Scope.Variable | undefined {
	let scope: Scope.Scope | null = getScope(context, node);
	while (scope) {
		const variable = scope.set.get(name);
		if (variable) {
			return variable;
		}
		scope = scope.upper;
	}

	return undefined;
}
