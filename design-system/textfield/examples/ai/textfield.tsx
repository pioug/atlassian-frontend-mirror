import React from 'react';

import { Label } from '@atlaskit/form/label/default';
import TextField from '@atlaskit/textfield/text-field';

const Examples = (): React.JSX.Element => (
	<>
		<Label htmlFor="ai-textfield-name">Name</Label>
		<TextField id="ai-textfield-name" label="Name" aria-describedby="ai-textfield-name-hint" />
		<p id="ai-textfield-name-hint">Enter your name</p>
		<Label htmlFor="ai-textfield-email">Email</Label>
		<TextField
			id="ai-textfield-email"
			label="Email"
			type="email"
			aria-describedby="ai-textfield-email-hint"
			isRequired
			autoComplete="email"
		/>
		<p id="ai-textfield-email-hint">Enter your email address</p>
		<Label htmlFor="ai-textfield-password">Password</Label>
		<TextField
			id="ai-textfield-password"
			label="Password"
			type="password"
			aria-describedby="ai-textfield-password-hint"
			isRequired
		/>
		<p id="ai-textfield-password-hint">Enter your password</p>
	</>
);
export default Examples;
