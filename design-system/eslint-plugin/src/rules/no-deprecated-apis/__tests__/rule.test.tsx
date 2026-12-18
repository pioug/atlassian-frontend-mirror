import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule, { name, noDeprecatedJSXAttributeMessageId } from '../index';
import defaultMeta from './__fixtures__/default.json';
import hasNamedSpecifiers from './__fixtures__/has-named-specifiers.json';

tester.run(name, rule, {
	valid: [
		{
			name: 'Heading size and semantics use separate supported props',
			code: `import Title from '@atlaskit/heading/heading'; <Title size="large" as="h2" />;`,
		},
		{
			name: 'cssFn 1',
			code: `
				import { SomeElement } from 'some-other-library';

				const Element = () => (
					<SomeElement cssFn={cssFn()} />
				);
			`,
		},
		{
			name: 'cssFn 2',
			code: `
				import { SomeElement } from 'some-other-library';

				const Element = () => (
					<SomeElement cssFn={cssFn()} />
				);
			`,
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'ButtonItem 1',
			code: `
				import { ButtonItem } from '@atlaskit/menu';

				const Element = () => (
					<ButtonItem />
				);
			`,
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'ButtonItem 1',
			code: `
				import { ButtonItem } from '@atlaskit/side-navigation';

				const Element = () => (
					<SomeUsage cssFn={cssFn()}>
						<ButtonItem />
					</SomeUsage>
				);
			`,
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'InlineMessage 1',
			code: `
				import InlineMessage from '@atlaskit/inline-message';

				const Element = () => (
					<InlineMessage appearance='connectivity' />
				);
			`,
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'InlineMessage 2',
			code: `
				import { Section } from '@atlaskit/inline-message';

				const Element = () => (
					<Section cssFn2={cssFn()} />
				);
			`,
			options: [{ deprecatedConfig: hasNamedSpecifiers }],
		},
	],

	invalid: [
		{
			name: 'Aliased Heading reports its import and a local migration route',
			code: `import Title from '@atlaskit/heading/heading'; <Title level="h700" />;`,
			errors: [
				{
					messageId: noDeprecatedJSXAttributeMessageId,
					data: {
						propName: 'level',
						componentName: 'Title',
						importSource: '@atlaskit/heading/heading',
						migrationHint:
							'Replace level with size using platform/packages/design-system/heading/examples/constellation/heading-migration.tsx (h700 becomes large); set as separately to preserve heading semantics.',
					},
				},
			],
		},
		{
			name: 'ButtonItem 1',
			code: `
				import { ButtonItem } from '@atlaskit/menu';

				const Element = () => (
					<ButtonItem cssFn={cssFn()} />
				);
			`,
			options: [{ deprecatedConfig: defaultMeta }],
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
		},
		{
			name: 'ButtonItem 2',
			code: `
				import { ButtonItem } from '@atlaskit/side-navigation';

				const Element = () => (
					<ButtonItem cssFn={cssFn()} />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'ButtonItem 3',
			code: `
				import { ButtonItem } from '@atlaskit/side-navigation';

				const Element = () => (
					<ButtonItem overrides={{ Item: { cssFn }}} />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'ButtonItem 4',
			code: `
				import { ButtonItem } from '@atlaskit/menu';

				const Element = () => (
					<ButtonItem overrides={{ Item: { cssFn }}} />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'ButtonItem 5',
			code: `
				import { ButtonItem } from '@atlaskit/menu';

				const Element = () => (
					<ButtonItem cssFn2={cssFn()} />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: hasNamedSpecifiers }],
		},
		{
			name: 'InlineMessage 1',
			code: `
				import InlineMessage from '@atlaskit/inline-message';

				const Element = () => (
					<InlineMessage type='connectivity' />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'MenuGroup',
			code: `
				import { MenuGroup } from '@atlaskit/menu';

				const Element = () => (
					<MenuGroup cssFn2={cssFn()} />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: hasNamedSpecifiers }],
		},
		{
			name: 'Heading',
			code: `
				import Heading from '@atlaskit/heading';

				const Element = () => (
					<Heading level="h700" />
				);
			`,
			errors: [{ messageId: noDeprecatedJSXAttributeMessageId }],
			options: [{ deprecatedConfig: defaultMeta }],
		},
		{
			name: 'Select imported after another import from the same package',
			code: `
				import type { OptionType } from '@atlaskit/select/types';
				import Select from '@atlaskit/select';

				const Element = () => (
					<Select aria-label="Choose a project" />
				);
			`,
			options: [{ deprecatedConfig: { 'aria-label': [{ moduleSpecifier: '@atlaskit/select' }] } }],
			errors: [
				{
					messageId: noDeprecatedJSXAttributeMessageId,
					data: {
						propName: 'aria-label',
						componentName: 'Select',
						importSource: '@atlaskit/select',
						migrationHint:
							"Check this package's supported props and migration examples for its replacement API, preserving the component's behavior.",
					},
				},
			],
		},
	],
});
