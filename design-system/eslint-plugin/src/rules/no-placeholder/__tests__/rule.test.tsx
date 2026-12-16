import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import { AFFECTED_ATLASKIT_PACKAGES } from '../affected-atlaskit-packages';
import { AFFECTED_HTML_ELEMENTS } from '../affected-html-elements';
import rule from '../index';

tester.run('no-placeholder', rule, {
	valid: [
		`
			// Ignore non-input HTML elements
      <p placeholder="foo">Hello</p>
    `,
		`
      // Ignore inputs without placeholders
      <input />
    `,
		`
			// Ignore non-DS inputs
			import Textfield from '@foo/textfield';

			<Textfield placeholder="foo" />
    `,
		`
			// Ignore DS input with no placeholder
			import Textfield from '@atlaskit/textfield';

			<Textfield />
    `,
		`
			// Ignore DS import from input package that is not one of the ones we are focusing on
			import { BingBongInput } from '@atlaskit/textfield';

			<BingBongInput placeholder="foo" />
    `,
		`
			// Ignore debarrelled DS input with no placeholder
			import Textfield from '@atlaskit/textfield/text-field';

			<Textfield />
		`,
	],
	invalid: [
		...AFFECTED_HTML_ELEMENTS.map((elementName) => [
			{
				code: `
				// HTML input with placeholder
				<${elementName} placeholder="foo" />
			`,
				errors: [
					{
						messageId: 'noPlaceholder',
					},
				],
			},
			{
				code: `
				// HTML input with placeholder and aria-describedby
				<>
					<${elementName} aria-describedby="bar" placeholder="foo" />
					<p id="bar">blah</p>
				</>
			`,
				errors: [
					{
						messageId: 'noPlaceholder',
					},
				],
			},
		]),
		...Object.keys(AFFECTED_ATLASKIT_PACKAGES)
			.map((packageName) => {
				const isolatedPackageName = packageName.split('/').slice(-1)[0];
				const defaultImportText =
					// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
					isolatedPackageName.charAt(0).toUpperCase() + isolatedPackageName.slice(1);

				// @ts-expect-error - FUN-1770 TS2532: noUncheckedIndexedAccess diagnostics at this line
				return AFFECTED_ATLASKIT_PACKAGES[packageName].map((importName) => [
					{
						code: `
					// DS input with placeholder
					import ${importName === 'default' ? defaultImportText : `{ ${importName} }`} from '${packageName}';
					<${importName === 'default' ? defaultImportText : importName} placeholder="foo" />
				`,
						errors: [
							{
								messageId: 'noPlaceholder',
							},
						],
					},
					{
						code: `
					// Renamed DS input with placeholder
					import ${importName === 'default' ? `Ak${defaultImportText}` : `{ ${importName} as Ak${importName} }`} from '${packageName}';
					<Ak${importName === 'default' ? defaultImportText : importName} placeholder="foo" />
				`,
						errors: [
							{
								messageId: 'noPlaceholder',
							},
						],
					},
					{
						code: `
					// DS input with placeholder inside of a simple field
					import { Field } from '@atlaskit/form';
					import ${importName === 'default' ? defaultImportText : `{ ${importName} }`} from '${packageName}';
					<Field component={(fieldProps) => <${importName === 'default' ? defaultImportText : importName} {...fieldProps} placeholder="foo" />} />
				`,
						errors: [
							{
								messageId: 'noPlaceholderOnSimpleField',
							},
						],
					},
					{
						code: `
					// DS input with placeholder inside of a complex field
					import { Field } from '@atlaskit/form';
					import ${importName === 'default' ? defaultImportText : `{ ${importName} }`} from '${packageName}';
					<Field>
						{(fieldProps) => <${importName === 'default' ? defaultImportText : importName} {...fieldProps} placeholder="foo" />}
					</Field>
				`,
						errors: [
							{
								messageId: 'noPlaceholderOnComplexField',
							},
						],
					},
				]);
			})
			.flat(),
		{
			code: `
					// Debarrelled textfield with placeholder inside of a simple field
					import Field from '@atlaskit/form/field';
					import Textfield from '@atlaskit/textfield/text-field';
					<Field component={(fieldProps) => <Textfield {...fieldProps} placeholder="foo" />} />
				`,
			errors: [
				{
					messageId: 'noPlaceholderOnSimpleField',
				},
			],
		},
		{
			code: `
					// Debarrelled textarea with placeholder
					import Textarea from '@atlaskit/textarea/text-area';
					<Textarea placeholder="foo" />
				`,
			errors: [
				{
					messageId: 'noPlaceholder',
				},
			],
		},
		{
			code: `
					// Debarrelled select with placeholder
					import Select from '@atlaskit/select/select';
					<Select placeholder="foo" />
				`,
			errors: [
				{
					messageId: 'noPlaceholder',
				},
			],
		},
		{
			code: `
					// DS input that is after other imports with placeholder
					import { Field } from '@atlaskit/form';
					import Default, { Foo, Bar, DatePicker } from '@atlaskit/datetime-picker';
					<Field>
						{(fieldProps) => <DatePicker {...fieldProps} placeholder="foo" />}
					</Field>
				`,
			errors: [
				{
					messageId: 'noPlaceholderOnComplexField',
				},
			],
		},
	].flat(),
});
