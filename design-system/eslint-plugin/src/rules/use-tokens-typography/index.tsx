import type { Rule } from 'eslint';
import type { Identifier } from 'estree';

import { getSourceCode } from '@atlaskit/eslint-utils/context-compat';
import { createFastRule } from '@atlaskit/eslint-utils/create-fast-rule';

import { createLintRule } from '../utils/create-lint-rule';
import { visitorBoundary } from '../utils/visitor-boundary';
import { getConfig } from './config/get-config';
import { ruleSchema } from './config/rule-schema';
import type { RuleConfig } from './config/types';
import { BannedProperties } from './transformers/banned-properties';
import { FontFamily } from './transformers/font-family';
import { FontWeight } from './transformers/font-weight';
import { RestrictedCapitalisation } from './transformers/restricted-capitalisation';
import { StyleObject } from './transformers/style-object';
import { UntokenizedProperties } from './transformers/untokenized-properties';

// The transformer of an identifier in a property of an object, such as fontWeight in css({ fontWeight: 600 })
const transformers = new Map([
	['fontWeight', FontWeight],
	['fontFamily', FontFamily],
	['font', UntokenizedProperties],
	['lineHeight', BannedProperties],
	['letterSpacing', BannedProperties],
	['textTransform', RestrictedCapitalisation],
]);

type State = { config: RuleConfig };

const rule: Rule.RuleModule = createLintRule(
	createFastRule({
		meta: {
			name: 'use-tokens-typography',
			type: 'suggestion',
			fixable: 'code',
			hasSuggestions: true,
			docs: {
				description:
					'Enforces usage of design tokens for typography properties rather than hard-coded values.',
				recommended: true,
				severity: 'warn',
			},
			messages: {
				noRawTypographyValues:
					"Use Text or Heading for semantic text, or replace the font-size/line-height combination with font: token('font.body') or an appropriate font.heading.* token from @atlaskit/tokens.",
				noFontSizeTypographyToken:
					'Move this font.body or font.heading.* token from fontSize to the CSS font property; these tokens provide the complete font declaration.',
				noRawFontWeightValues:
					"Replace the raw fontWeight with the matching font.weight.* token using token() from @atlaskit/tokens, or use the Text primitive's weight prop when appropriate.",
				noRawFontFamilyValues:
					'Replace the raw fontFamily with the matching font.family.* token using token() from @atlaskit/tokens; use a text primitive when it provides the intended typography.',
				noUntokenizedProperties:
					'Replace the raw {{property}} value with the matching font.* token using token() from @atlaskit/tokens; font.body and font.heading.* tokens belong on the CSS font property.',
				noBannedProperties:
					'Remove the separate {{property}} override. Select the intended typography through Text/Heading or a complete font.body or font.heading.* token so its metrics stay consistent.',
				noRestrictedCapitalisation:
					"Remove textTransform: 'uppercase' and keep the text's intended casing; forcing all caps reduces readability.",
			},
			schema: ruleSchema,
		},
		// Every report needs an identifier named fontSize or one of the transformers, which a unicode escape can also spell
		file: (context): State | false => {
			if (!/font|lineHeight|letterSpacing|textTransform|\\u/.test(getSourceCode(context).text)) {
				return false;
			}
			// TODO: JFP-2823 - this type cast was added due to Jira's ESLint v9 migration
			return { config: getConfig(context.options[0] as unknown as Partial<RuleConfig>) };
		},
		visit: {
			// const styles = css({ fontSize: '14px', ... }), styled.div({ fontSize: 14, ... })
			ObjectExpression: visitorBoundary((node: Rule.Node, { config }, context) =>
				StyleObject.lint(node, { context, config }),
			),
			// const styles = css({ fontWeight: 600, fontFamily: 'Arial', font: 'bold 36px Arial', lineHeight: 1.2, textTransform: 'uppercase' })
			Identifier: visitorBoundary(
				(node: Identifier & Rule.NodeParentExtension, { config }, context) => {
					const transformer = transformers.get(node.name);
					if (
						transformer &&
						node.parent.type === 'Property' &&
						node.parent.parent.type === 'ObjectExpression'
					) {
						transformer.lint(node.parent, { context, config });
					}
				},
			),
		},
	}),
);

export default rule;
