import outdent from 'outdent';

import { typescriptEslintTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule, { useCheckboxFieldMessage, useRangeFieldMessage } from '../index';

// @ts-expect-error -- `rule` doesn't work with `typescriptEslintTester`
tester.run('use-correct-field', rule, {
	valid: [
		// Should pass for a generic field
		`
			import { Field } from '@atlaskit/form';
			import Textfield from '@atlaskit/textfield';

			<Field<boolean> name="remember" defaultValue={false} label="Remember me">
				{({ fieldProps }) => <Textfield {...fieldProps} />}
			</Field>
		`,
		// Should pass for normal field
		`
			import { Field } from '@atlaskit/form';
			import Textfield from '@atlaskit/textfield';

			<Field aria-required={true} name="username" defaultValue="" label="Username" isRequired>
				{({ fieldProps }) => <TextField {...fieldProps} />}
			</Field>
		`,
		// Should pass for nested normal field
		`
			import { Field } from '@atlaskit/form';
			import Textfield from '@atlaskit/textfield';

			<Field aria-required={true} name="username" defaultValue="" label="Username" isRequired>
				{({ fieldProps }) => {
					<Bing>
						<TextField {...fieldProps} />
					</Bing>
				}}
			</Field>
		`,
		// Should pass for normal field and other imports
		`
			import { Field } from '@atlaskit/form';
			import Checkbox from '@foo/bar';

			<Field aria-required={true} name="username" defaultValue="" label="Username" isRequired>
				{({ fieldProps }) => <Checkbox {...fieldProps} />}
			</Field>
		`,
		// Should pass for checkbox field
		`
			import { CheckboxField } from '@atlaskit/form';
			import Checkbox from '@atlaskit/checkbox';

			<CheckboxField>
				{({ fieldProps }) => <Checkbox {...fieldProps} />}
			</CheckboxField>
		`,
		// Should pass for range field
		`
			import { RangeField } from '@atlaskit/form';
			import Range from '@atlaskit/range';

			<RangeField>
				{({ fieldProps }) => <Range {...fieldProps} />}
			</RangeField>
		`,
		// Should pass for toggle with checkbox field
		`
			import { CheckboxField } from '@atlaskit/form';
			import Toggle from '@atlaskit/toggle';

			<CheckboxField>
				{({ fieldProps }) => <Toggle {...fieldProps} />}
			</CheckboxField>
		`,
		// Should pass for debarrelled field imports
		`
			import CheckboxField from '@atlaskit/form/checkbox-field';
			import Checkbox from '@atlaskit/checkbox/checkbox';

			<CheckboxField>
				{({ fieldProps }) => <Checkbox {...fieldProps} />}
			</CheckboxField>
		`,
	],
	invalid: [
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import Checkbox from '@atlaskit/checkbox';

				<Field<boolean> name="remember" isRequired>
					{({ fieldProps }) => <Checkbox {...fieldProps} label="Remember me" />}
				</Field>
			`,
			errors: [
				{
					messageId: 'useCheckboxField',
					suggestions: [
						{
							desc: useCheckboxFieldMessage,
							output: outdent`
								import { CheckboxField, Field } from '@atlaskit/form';
								import Checkbox from '@atlaskit/checkbox';

								<CheckboxField<boolean> name="remember" isRequired>
									{({ fieldProps }) => <Checkbox {...fieldProps} label="Remember me" />}
								</CheckboxField>
							`,
						},
					],
				},
			],
		},
		// Should not pass if checkbox in normal field
		{
			code: outdent`
				import Field from '@atlaskit/form/field';
				import Checkbox from '@atlaskit/checkbox/checkbox';

				<Field name="remember" isRequired>
					{({ fieldProps }) => <Checkbox {...fieldProps} label="Remember me" />}
				</Field>
			`,
			errors: [
				{
					messageId: 'useCheckboxField',
				},
			],
		},
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import Checkbox from '@atlaskit/checkbox';

				<Field name="remember" isRequired>
					{({ fieldProps }) => <Checkbox {...fieldProps} label="Remember me" />}
				</Field>
    `,
			errors: [
				{
					messageId: 'useCheckboxField',
					suggestions: [
						{
							desc: useCheckboxFieldMessage,
							output: outdent`
								import { CheckboxField, Field } from '@atlaskit/form';
								import Checkbox from '@atlaskit/checkbox';

								<CheckboxField name="remember" isRequired>
									{({ fieldProps }) => <Checkbox {...fieldProps} label="Remember me" />}
								</CheckboxField>
							`,
						},
					],
				},
			],
		},
		// Should not pass if checkbox in nested normal field
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import Checkbox from '@atlaskit/checkbox';

				<Field name="remember" isRequired>
					{({ fieldProps }) => {
						<Bing>
							<Checkbox {...fieldProps} label="Remember me" />
						</Bing>
					}}
				</Field>
    `,
			errors: [
				{
					messageId: 'useCheckboxField',
					suggestions: [
						{
							desc: useCheckboxFieldMessage,
							output: outdent`
								import { CheckboxField, Field } from '@atlaskit/form';
								import Checkbox from '@atlaskit/checkbox';

								<CheckboxField name="remember" isRequired>
									{({ fieldProps }) => {
										<Bing>
											<Checkbox {...fieldProps} label="Remember me" />
										</Bing>
									}}
								</CheckboxField>
							`,
						},
					],
				},
			],
		},
		// Should not pass if checkbox in nested fragment normal field
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import Checkbox from '@atlaskit/checkbox';

				<Field name="remember" isRequired>
					{({ fieldProps }) => {
						<>
							<Checkbox {...fieldProps} label="Remember me" />
						</>
					}}
				</Field>
    `,
			errors: [
				{
					messageId: 'useCheckboxField',
					suggestions: [
						{
							desc: useCheckboxFieldMessage,
							output: outdent`
								import { CheckboxField, Field } from '@atlaskit/form';
								import Checkbox from '@atlaskit/checkbox';

								<CheckboxField name="remember" isRequired>
									{({ fieldProps }) => {
										<>
											<Checkbox {...fieldProps} label="Remember me" />
										</>
									}}
								</CheckboxField>
							`,
						},
					],
				},
			],
		},
		// Should not pass if checkbox in normal field with different name
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import AkCheckbox from '@atlaskit/checkbox';

				<Field name="remember" isRequired>
					{({ fieldProps }) => <AkCheckbox {...fieldProps} label="Remember me" />}
				</Field>
    `,
			errors: [
				{
					messageId: 'useCheckboxField',
					suggestions: [
						{
							desc: useCheckboxFieldMessage,
							output: outdent`
								import { CheckboxField, Field } from '@atlaskit/form';
								import AkCheckbox from '@atlaskit/checkbox';

								<CheckboxField name="remember" isRequired>
									{({ fieldProps }) => <AkCheckbox {...fieldProps} label="Remember me" />}
								</CheckboxField>
							`,
						},
					],
				},
			],
		},
		// Should not pass if range in normal field
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import Range from '@atlaskit/range';

				<Field name="remember" isRequired>
					{({ fieldProps }) => <Range {...fieldProps} label="Remember me" />}
				</Field>
    `,
			errors: [
				{
					messageId: 'useRangeField',
					suggestions: [
						{
							desc: useRangeFieldMessage,
							output: outdent`
								import { RangeField, Field } from '@atlaskit/form';
								import Range from '@atlaskit/range';

								<RangeField name="remember" isRequired>
									{({ fieldProps }) => <Range {...fieldProps} label="Remember me" />}
								</RangeField>
							`,
						},
					],
				},
			],
		},
		// Should not pass if toggle in normal field
		{
			code: outdent`
				import { Field } from '@atlaskit/form';
				import Toggle from '@atlaskit/toggle';

				<Field name="remember" isRequired>
					{({ fieldProps }) => <Toggle {...fieldProps} label="Remember me" />}
				</Field>
    `,
			errors: [
				{
					messageId: 'useCheckboxFieldForToggle',
					suggestions: [
						{
							desc: useCheckboxFieldMessage,
							output: outdent`
								import { CheckboxField, Field } from '@atlaskit/form';
								import Toggle from '@atlaskit/toggle';

								<CheckboxField name="remember" isRequired>
									{({ fieldProps }) => <Toggle {...fieldProps} label="Remember me" />}
								</CheckboxField>
							`,
						},
					],
				},
			],
		},
	],
});
