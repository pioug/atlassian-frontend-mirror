import type { Rule } from 'eslint';
import type {
	JSXAttribute,
	JSXIdentifier,
	JSXMemberExpression,
	JSXSpreadAttribute,
} from 'estree-jsx';

const conversationAssistantNames = [
	'ConversationAssistant',
	'AsyncConversationAssistant',
	'MemoizedConversationAssistant',
	'ConversationAssistantConfigurer',
];

const getFullComponentName = (name: JSXIdentifier | JSXMemberExpression): string =>
	name.type === 'JSXIdentifier'
		? name.name
		: `${getFullComponentName(name.object)}.${name.property.name}`;

const hasOverridingChildrenProperty = (argument: JSXSpreadAttribute['argument']): boolean => {
	if (argument.type !== 'ObjectExpression') {
		return false;
	}

	return argument.properties.some((property) => {
		if (property.type === 'SpreadElement') {
			return hasOverridingChildrenProperty(property.argument);
		}

		return (
			(!property.computed &&
				property.key.type === 'Identifier' &&
				property.key.name === 'overridingChildren') ||
			(property.key.type === 'Literal' && property.key.value === 'overridingChildren')
		);
	});
};

const rule: Rule.RuleModule = {
	meta: {
		type: 'problem',
		docs: {
			description:
				'Require skipChatUI whenever overridingChildren is passed to Conversation Assistant',
		},
		messages: {
			missingSkipChatUI:
				'Pass skipChatUI explicitly after any prop spreads whenever overridingChildren is used. Set it to true to render only the overriding children, or false to render the default chat UI.',
		},
		schema: [
			{
				type: 'object',
				properties: {
					componentNames: {
						type: 'array',
						items: { type: 'string', minLength: 1 },
						uniqueItems: true,
					},
				},
				additionalProperties: false,
			},
		],
	},
	create(context) {
		const componentNames = new Set<string>([
			...conversationAssistantNames,
			...(context.options[0]?.componentNames ?? []),
		]);

		return {
			JSXOpeningElement(node: Rule.Node) {
				if (node.type !== 'JSXOpeningElement') {
					return;
				}

				const elementName = node.name;
				if (elementName.type === 'JSXNamespacedName') {
					return;
				}

				const componentName =
					elementName.type === 'JSXIdentifier' ? elementName.name : elementName.property.name;

				if (
					!componentNames.has(componentName) &&
					!componentNames.has(getFullComponentName(elementName))
				) {
					return;
				}

				let overridingChildrenNode: JSXAttribute | JSXSpreadAttribute | undefined;
				let hasExplicitSkipChatUI = false;
				for (const attribute of node.attributes) {
					if (attribute.type === 'JSXSpreadAttribute') {
						hasExplicitSkipChatUI = false;
						if (hasOverridingChildrenProperty(attribute.argument)) {
							overridingChildrenNode ??= attribute;
						}
					} else if (attribute.name.type === 'JSXIdentifier') {
						if (attribute.name.name === 'overridingChildren') {
							overridingChildrenNode ??= attribute;
						} else if (attribute.name.name === 'skipChatUI') {
							hasExplicitSkipChatUI = true;
						}
					}
				}

				if (overridingChildrenNode && !hasExplicitSkipChatUI) {
					context.report({
						node: overridingChildrenNode,
						messageId: 'missingSkipChatUI',
					});
				}
			},
		};
	},
};

export default rule;
