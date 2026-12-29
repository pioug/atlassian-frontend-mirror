import React from 'react';

import Button from '@atlaskit/button/default/button';
import { Checkbox } from '@atlaskit/checkbox/checkbox';
import { CheckboxField } from '@atlaskit/form/checkbox-field';
import Field from '@atlaskit/form/field';
import Form from '@atlaskit/form/form';
import { FormFooter } from '@atlaskit/form/form-footer';
import { FormHeader } from '@atlaskit/form/form-header';
import { useFormState } from '@atlaskit/form/use-form-state';
import TextField from '@atlaskit/textfield/text-field';

type AccountValues = {
	username: string;
	terms: string[];
};

async function submitExampleAccount({
	username,
}: AccountValues): Promise<void | { username: string }> {
	await new Promise<void>((resolve) => setTimeout(resolve, 300));

	return username.trim().toLowerCase() === 'demo-admin'
		? { username: 'This username is already taken.' }
		: undefined;
}

export default function CreateAccountForm(): React.JSX.Element {
	return (
		<Form<AccountValues> onSubmit={submitExampleAccount}>
			<FormHeader title="Create account" />
			<Field<string>
				name="username"
				label="Username"
				helperMessage={'Try "demo-admin" to see a submission error.'}
				isRequired
				validate={(value) =>
					value && value.trim().length < 3 ? 'Username must be at least 3 characters' : undefined
				}
				component={({ fieldProps }) => <TextField {...fieldProps} />}
			/>
			<CheckboxField name="terms" value="terms" isRequired>
				{({ fieldProps }) => <Checkbox {...fieldProps} label="I accept the terms" />}
			</CheckboxField>
			<FormFooter>
				<SubmitButton />
			</FormFooter>
		</Form>
	);
}

function SubmitButton(): React.JSX.Element {
	const formState = useFormState({ submitting: true });

	return (
		<Button type="submit" appearance="primary" isLoading={formState?.submitting}>
			Create account
		</Button>
	);
}
