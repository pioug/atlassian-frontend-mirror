import { babelRuleTester as tester } from '@atlassian/eslint-utils/test-utils/rule-testers';

import rule from '../index';

tester.run('require-field-error-message', rule, {
	valid: [
		`
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage="Enter a name" name="name" />;
`,
		`
import Field from '@atlaskit/form/field';

<Field component={TextField} errorMessage={message} name="name" />;
`,
		`
import Field from '@atlaskit/form/Field';

<Field component={TextField} errorMessage="Enter a name" name="name" />;
`,
		`
import { Field as AkField } from '@atlaskit/form';

<AkField component={TextField} errorMessage="Enter a name" name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field>{({ fieldProps }) => <input {...fieldProps} />}</Field>;
`,
		`
import { Field } from '@atlaskit/form';

<Field component={null} name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field component={false} name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field component={undefined} name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field {...{ component: TextField, errorMessage: 'Enter a name' }} name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field component={TextField} {...props} name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field component={TextField} validate={(value) => (value ? undefined : 'Enter a name')} name="name" />;
`,
		`
import { Field } from '@atlaskit/form';

<Field component={TextField} validate={validateName} name="name" />;
`,
		`
import Field from 'some-other-library';

<Field component={TextField} name="name" />;
`,
	],
	invalid: [
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field as AkField } from '@atlaskit/form';

<AkField component={TextField} errorMessage="" name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import Field from '@atlaskit/form/field';

<Field component={TextField} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field {...{ component: TextField }} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field {...{ component: TextField, errorMessage: null }} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage={undefined} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} validate={undefined} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field {...props} component={TextField} errorMessage={undefined} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage={null} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage={false} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage={true} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage={\`\`} name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
		{
			code: `
import { Field } from '@atlaskit/form';

<Field component={TextField} errorMessage="   " name="name" />;
`,
			errors: [{ messageId: 'missingErrorMessage' }],
		},
	],
});
