import React from 'react';

import Button from '@atlaskit/button/default/button';
import __noop from '@atlaskit/ds-lib/noop';
import TextField from '@atlaskit/textfield/text-field';
import { passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { fireEvent, render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import Field from '../../field';
import Form from '../../form';

const testId = 'test';

describe('Form', () => {
	const user = userEvent.setup();

	it('should add fall-through props to form and not overwrite existing ones', () => {
		// This prop is just one example of many, but demonstrates the purpose
		const id = 'id';
		const notId = 'notId';
		render(
			<Form onSubmit={__noop} id={id}>
				{({ formProps }) => <form id={notId} data-testid={testId} {...formProps}></form>}
			</Form>,
		);

		const form = screen.getByTestId(testId);
		expect(form).not.toHaveAttribute('id', notId);
		expect(form).toHaveAttribute('id', id);
	});

	it('should call `onSubmit` when submitted using mouse', async () => {
		const handleSubmit = jest.fn();
		render(
			<Form onSubmit={(values) => handleSubmit(values)}>
				{({ formProps }) => (
					<form {...formProps}>
						<Field name="username" label="Username" defaultValue="Charlie">
							{({ fieldProps }) => <TextField {...fieldProps} testId="Username" />}
						</Field>
						<Button type="submit" testId="SubmitButton">
							Submit
						</Button>
					</form>
				)}
			</Form>,
		);

		expect(handleSubmit).not.toHaveBeenCalled();
		await user.click(screen.getByTestId('SubmitButton'));
		expect(handleSubmit).toHaveBeenCalled();
	});

	it('should call `onSubmit` when sub mitted using `enter`', async () => {
		const handleSubmit = jest.fn();
		render(
			<Form onSubmit={(values) => handleSubmit(values)}>
				{({ formProps }) => (
					<form {...formProps}>
						<Field name="username" label="Username" defaultValue="Charlie">
							{({ fieldProps }) => <TextField {...fieldProps} testId="Username" />}
						</Field>
						<Button type="submit" testId="SubmitButton">
							Submit
						</Button>
					</form>
				)}
			</Form>,
		);

		expect(handleSubmit).not.toHaveBeenCalled();
		await user.type(screen.getByTestId('Username'), '{Enter}');
		expect(handleSubmit).toHaveBeenCalled();
	});

	it('should update the onSubmit prop when it was updated', async () => {
		const handleSubmit = jest.fn();
		render(
			<Form onSubmit={(values) => handleSubmit(values)}>
				{({ formProps }) => (
					<form {...formProps}>
						<Field name="username" label="Username" defaultValue="">
							{({ fieldProps }) => <TextField {...fieldProps} testId="Username" />}
						</Field>
						<Button type="submit" testId="SubmitButton">
							Submit
						</Button>
					</form>
				)}
			</Form>,
		);

		await user.keyboard(`{Tab}charlie`);
		await user.click(screen.getByTestId('SubmitButton'));

		expect(handleSubmit).toHaveBeenCalledWith({
			username: 'charlie',
		});
	});

	it('should not blow up when calling onSubmit programatically', () => {
		const onSubmit = jest.fn();

		expect(() => {
			render(
				<Form onSubmit={onSubmit}>
					{({ formProps }) => {
						formProps.onSubmit();
						return null;
					}}
				</Form>,
			);
		}).not.toThrow();
	});

	it('should reset the form when the reset function is triggered', async () => {
		const handleSubmit = jest.fn();
		render(
			<Form onSubmit={(values) => handleSubmit(values)}>
				{({ formProps, reset }) => (
					<form {...formProps}>
						<Field name="username" label="Username" defaultValue="">
							{({ fieldProps }) => <TextField {...fieldProps} testId="Username" />}
						</Field>
						<Field name="email" label="Email" defaultValue="foo@atlassian.com">
							{({ fieldProps }) => <TextField {...fieldProps} testId="Email" />}
						</Field>
						<Button appearance="subtle" onClick={() => reset()} testId="ResetButton">
							Reset form
						</Button>
						<Button type="submit" testId="SubmitButton">
							Submit
						</Button>
					</form>
				)}
			</Form>,
		);

		const emailInput = screen.getByTestId('Email');
		const submitButton = screen.getByTestId('SubmitButton');
		const resetButton = screen.getByTestId('ResetButton');

		await user.keyboard(`{Tab}charlie`);
		await user.clear(emailInput);
		await user.keyboard(`bar@atlassian.com`);
		await user.click(submitButton);

		expect(handleSubmit).toHaveBeenCalledWith({
			username: 'charlie',
			email: 'bar@atlassian.com',
		});

		await user.click(resetButton);
		await user.click(submitButton);

		expect(handleSubmit).toHaveBeenCalledTimes(2);
		expect(handleSubmit).toHaveBeenCalledWith({
			username: '',
			email: 'foo@atlassian.com',
		});
	});

	it('should be able to update form state imperatively', async () => {
		const handleSubmit = jest.fn();
		render(
			<Form onSubmit={(values) => handleSubmit(values)}>
				{({ formProps, setFieldValue }) => (
					<form {...formProps}>
						<Field name="username" label="Username" defaultValue="">
							{({ fieldProps }) => (
								<TextField
									{...fieldProps}
									onChange={(e) => {
										e.currentTarget.value;
										setFieldValue('slug', `${e.currentTarget.value}-brown`);
										fieldProps.onChange(e);
									}}
									testId="Username"
								/>
							)}
						</Field>
						<Field name="slug" label="Slug" defaultValue="">
							{({ fieldProps }) => <TextField {...fieldProps} />}
						</Field>
						<Button type="submit" testId="SubmitButton">
							Submit
						</Button>
					</form>
				)}
			</Form>,
		);

		await user.keyboard(`{Tab}charlie`);
		await user.click(screen.getByTestId('SubmitButton'));

		expect(handleSubmit).toHaveBeenCalledWith({
			username: 'charlie',
			slug: 'charlie-brown',
		});
	});

	describe('formProps/non-functional `children`', () => {
		it('should render a `form` element if children is not a function', () => {
			render(
				<Form onSubmit={__noop} formProps={{ 'data-testid': testId }}>
					<p>Test!</p>
				</Form>,
			);

			expect(screen.getByTestId(testId).tagName).toBe('FORM');
		});

		it('should add `onSubmit` to internally rendered `form`', async () => {
			const onSubmit = jest.fn();

			render(
				<Form onSubmit={onSubmit}>
					<input type="submit" value="Submit" />
				</Form>,
			);

			const submitButton = screen.getByRole('button');
			expect(onSubmit).not.toHaveBeenCalled();
			await user.click(submitButton);
			expect(onSubmit).toHaveBeenCalled();
		});

		it('should spread formProps on internal HTML `form` element', () => {
			const key = 'foo';
			const attr = { [key]: 'bar' };
			render(
				<Form onSubmit={__noop} formProps={{ [key]: attr[key], 'data-testid': testId }}>
					<p>Test!</p>
				</Form>,
			);

			expect(screen.getByTestId(testId)).toHaveAttribute(key, attr[key]);
		});

		it('should add ref to underlying form element if passed in', () => {
			const ref = jest.fn();
			expect(ref).not.toHaveBeenCalled();

			render(
				<Form onSubmit={__noop} ref={ref}>
					<p>Test!</p>
				</Form>,
			);

			expect(ref).toHaveBeenCalled();
		});
	});

	it('should be able to reset field state', async () => {
		const handleSubmit = jest.fn();
		render(
			<Form onSubmit={(values) => handleSubmit(values)}>
				{({ formProps, resetFieldState }) => (
					<form {...formProps}>
						<Field name="username" label="Username" defaultValue="">
							{({ fieldProps, meta: { touched } }) => {
								return (
									<div>
										<TextField {...fieldProps} testId="Username" />
										{touched ? (
											<div data-testid="not-pristine">This field is not pristine</div>
										) : null}
									</div>
								);
							}}
						</Field>
						<Button
							onClick={() => {
								resetFieldState?.('username');
							}}
						>
							Reset
						</Button>
					</form>
				)}
			</Form>,
		);

		(await screen.findByTestId('Username')).focus();
		(await screen.findByTestId('Username')).blur();
		expect(await screen.findByTestId('not-pristine')).toBeVisible();
		await user.click(screen.getByRole('button', { name: 'Reset' }));
		expect(screen.queryByTestId('not-pristine')).not.toBeInTheDocument();
	});

	describe('non-functional `children`, on the top layer', () => {
		it('should call `onSubmit` once when submitted', async () => {
			passGate('platform-dst-top-layer');
			const onSubmit = jest.fn();
			render(
				<Form onSubmit={onSubmit}>
					<input type="submit" value="Submit" />
				</Form>,
			);

			await user.click(screen.getByRole('button'));

			expect(onSubmit).toHaveBeenCalledTimes(1);
		});

		it('should not submit when a form inside it is submitted', async () => {
			passGate('platform-dst-top-layer');
			const onOuterSubmit = jest.fn();
			const onInnerSubmit = jest.fn();
			render(
				<Form onSubmit={onOuterSubmit}>
					<Form onSubmit={onInnerSubmit}>
						<input type="submit" value="Submit" />
					</Form>
				</Form>,
			);

			await user.click(screen.getByRole('button'));

			expect(onInnerSubmit).toHaveBeenCalledTimes(1);
			expect(onOuterSubmit).not.toHaveBeenCalled();
		});

		it('should submit on a `submit` event from an element inside the form', () => {
			passGate('platform-dst-top-layer');
			const onSubmit = jest.fn();
			render(
				<Form onSubmit={onSubmit}>
					<input type="submit" value="Submit" />
				</Form>,
			);

			fireEvent.submit(screen.getByRole('button'));

			expect(onSubmit).toHaveBeenCalledTimes(1);
		});
	});
});
