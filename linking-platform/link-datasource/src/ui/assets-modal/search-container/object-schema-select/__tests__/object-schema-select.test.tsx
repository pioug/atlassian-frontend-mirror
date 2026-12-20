import React from 'react';

import {
	act,
	fireEvent,
	render,
	type RenderOptions,
	screen,
	waitFor,
} from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import Form from '@atlaskit/form/form';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';

import {
	type FetchObjectSchemasDetails,
	useObjectSchemas,
	type UseObjectSchemasState,
} from '../../../../../hooks/useObjectSchemas';
import { type ObjectSchema } from '../../../../../types/assets/types';
import { AssetsObjectSchemaSelect, SEARCH_DEBOUNCE_MS } from '../index';

jest.mock('../../../../../hooks/useObjectSchemas');

const onSubmitMock = jest.fn();

const formWrapper: RenderOptions<{}>['wrapper'] = ({ children }) => (
	<IntlProvider locale="en">
		<Form onSubmit={onSubmitMock} testId="object-schema-select-form">
			{({ formProps }) => <form {...formProps}>{children}</form>}
		</Form>
	</IntlProvider>
);

describe('AssetsObjectSchemaSelect', () => {
	// React Select does not work with testId
	const objectSchemaSelectButton = 'assets-datasource-modal--object-schema-select';
	const workspaceId = 'workspaceId';
	const mockFetchObjectSchemas = jest.fn();
	const mockUseObjectSchemas = asMock(useObjectSchemas);
	const getUseObjectSchemasDefaultHookState: UseObjectSchemasState = {
		objectSchemasError: undefined,
		objectSchemas: undefined,
		totalObjectSchemas: undefined,
		objectSchemasLoading: false,
		fetchObjectSchemas: mockFetchObjectSchemas,
	};

	const mockFetchObjectSchemasSuccess: FetchObjectSchemasDetails = {
		objectSchemas: [
			{
				id: '1',
				name: 'schemaOne',
			},
			{
				id: '2',
				name: 'schemaTwo',
			},
		],
		totalObjectSchemas: 2,
	};

	const renderDefaultObjectSchemaSelect = async (
		initialObjectSchemas?: ObjectSchema[],
		onSchemaChange?: jest.Mock,
	) => {
		let renderFunction = render;
		const renderComponent = () =>
			renderFunction(
				<AssetsObjectSchemaSelect
					workspaceId={workspaceId}
					initialObjectSchemas={initialObjectSchemas}
					value={undefined}
					onSchemaChange={onSchemaChange}
				/>,
				{ wrapper: formWrapper },
			);
		// Have to wrap in act due to state update on mount
		await act(async () => {
			renderComponent();
		});
		return;
	};

	beforeEach(() => {
		jest.resetAllMocks();
		jest.useFakeTimers();
		mockUseObjectSchemas.mockReturnValue(getUseObjectSchemasDefaultHookState);
		mockFetchObjectSchemas.mockResolvedValue(mockFetchObjectSchemasSuccess);
	});

	afterEach(() => {
		jest.clearAllTimers();
	});

	it('should not call fetchObjectSchemas on mount', async () => {
		await renderDefaultObjectSchemaSelect();
		await waitFor(() => {
			expect(mockFetchObjectSchemas).not.toHaveBeenCalled();
		});
	});

	it('should debounce fetching object schemas when searching', async () => {
		await renderDefaultObjectSchemaSelect();
		const schemaSelector = (await screen.findByTestId(objectSchemaSelectButton)).children[0];
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.click(schemaSelector);
		const selectInput = await screen.findByRole('combobox');
		fireEvent.change(selectInput, { target: { value: 'test' } });
		fireEvent.change(selectInput, { target: { value: 'test updated' } });
		expect(mockFetchObjectSchemas).toHaveBeenCalledTimes(0);
		jest.advanceTimersByTime(SEARCH_DEBOUNCE_MS);
		await waitFor(() => {
			expect(mockFetchObjectSchemas).toHaveBeenCalledTimes(1);
			expect(mockFetchObjectSchemas).toHaveBeenCalledWith('test updated');
		});
	});

	it('should call onSchemaChange with the selected option', async () => {
		const onSchemaChange = jest.fn();
		await renderDefaultObjectSchemaSelect(
			mockFetchObjectSchemasSuccess.objectSchemas,
			onSchemaChange,
		);
		const selectInput = (await screen.findByTestId(objectSchemaSelectButton)).children[0];
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.click(selectInput);

		const selectOption = await screen.findAllByText('schemaTwo');
		// @ts-expect-error - TS2345 - Value may be undefined.
		fireEvent.click(selectOption[0]);

		expect(onSchemaChange).toHaveBeenCalledTimes(1);
		expect(onSchemaChange).toHaveBeenCalledWith({ label: 'schemaTwo', value: '2' });
	});

	describe('field validation', () => {
		it('should call onSubmit when schema is valid', async () => {
			await renderDefaultObjectSchemaSelect(mockFetchObjectSchemasSuccess.objectSchemas);
			const selectInput = (await screen.findByTestId(objectSchemaSelectButton)).children[0];
			// @ts-expect-error - TS2345 - Value may be undefined.
			fireEvent.click(selectInput);

			const selectOption = await screen.findAllByText('schemaTwo');
			// @ts-expect-error - TS2345 - Value may be undefined.
			fireEvent.click(selectOption[0]);
			fireEvent.submit(screen.getByTestId('object-schema-select-form'));
			expect(onSubmitMock).toHaveBeenCalled();
		});

		it('should not call onSubmit when schema is empty', async () => {
			await renderDefaultObjectSchemaSelect();
			fireEvent.submit(screen.getByTestId('object-schema-select-form'));
			expect(onSubmitMock).not.toHaveBeenCalled();
		});
	});

	it('should capture and report a11y violations', async () => {
		const { container } = render(
			<AssetsObjectSchemaSelect
				workspaceId={workspaceId}
				initialObjectSchemas={undefined}
				value={undefined}
			/>,
			{ wrapper: formWrapper },
		);

		await expect(container).toBeAccessible();
	});
});
