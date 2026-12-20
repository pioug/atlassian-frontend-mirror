import React from 'react';

import { fireEvent, render, screen, within } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { useDatasourceClientExtension } from '@atlaskit/link-client-extension/use-data-source-client-extension';
import CardClient from '@atlaskit/link-provider/client';
import { SmartCardProvider } from '@atlaskit/link-provider/smart-card-provider';
import { asMock } from '@atlaskit/link-test-helpers/jest/as-mock';
import type { DatasourceResponseSchemaProperty } from '@atlaskit/linking-types/datasource';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';

import { aboveModal } from '../../../../../common/zindex';
import { DatasourceExperienceIdProvider } from '../../../../../contexts/datasource-experience-id/datasource-experience-id-provider';
import { renderAssetsReferenceAttributeHeader } from '../../../reference-attribute-header';
import { RenderAssetsContent, type RenderAssetsContentProps } from '../index';

jest.mock('@atlaskit/link-client-extension/use-data-source-client-extension', () => ({
	...jest.requireActual('@atlaskit/link-client-extension/use-data-source-client-extension'),
	useDatasourceClientExtension: jest.fn(),
}));

describe('AssetsConfigModal', () => {
	const getDatasourceDetails = jest.fn();

	beforeEach(() => {
		jest.clearAllMocks();
		asMock(useDatasourceClientExtension).mockReturnValue({ getDatasourceDetails });
		getDatasourceDetails.mockResolvedValue({
			meta: { access: 'granted' },
			data: { schema: { properties: [] } },
		});
	});

	const setup = (props: Partial<RenderAssetsContentProps> = {}) => {
		const mockOnNextPage = jest.fn();
		const mockLoadDatasourceDetails = jest.fn().mockResolvedValue(undefined);
		const mockOnVisibleColumnKeysChange = jest.fn((visibleColumnKeys: string[]) => {});
		const component = render(
			<DatasourceExperienceIdProvider>
				<IntlProvider locale="en">
					<SmartCardProvider client={new CardClient()}>
						<RenderAssetsContent
							isFetchingInitialData={props.isFetchingInitialData ?? false}
							status="resolved"
							responseItemIds={['some-id1', 'some-id2']}
							responseItems={[
								{
									myColumn: { data: 'some-value' },
									otherColumn: { data: 'other-column-value' },
									myId: { data: 'some-id1' },
								},
								{
									myColumn: { data: 'other-value' },
									otherColumn: { data: 'other-column-other-value' },
									myId: { data: 'some-id2' },
								},
							]}
							visibleColumnKeys={['myColumn', 'otherColumn', 'myId']}
							datasourceId="testing"
							aql="name like a"
							schemaId="testing"
							onNextPage={mockOnNextPage}
							hasNextPage={false}
							loadDatasourceDetails={mockLoadDatasourceDetails}
							columns={
								props.columns !== undefined
									? []
									: [
											{ key: 'myColumn', title: 'My Column', type: 'string' },
											{
												key: 'otherColumn',
												title: 'My Other Column',
												type: 'string',
											},
											{ key: 'myId', title: 'ID', type: 'string' },
										]
							}
							defaultVisibleColumnKeys={['myColumn', 'otherColumn', 'myId']}
							onVisibleColumnKeysChange={mockOnVisibleColumnKeysChange}
							{...props}
						/>
					</SmartCardProvider>
				</IntlProvider>
			</DatasourceExperienceIdProvider>,
		);

		return { ...component };
	};

	it('Should display initial view with link when the status is empty', async () => {
		const { queryByTestId, getByRole } = setup({ status: 'empty' });
		expect(queryByTestId('assets-aql-datasource-modal--initial-state-view')).toBeInTheDocument();
		expect(getByRole('link', { name: 'Find out more about searching with AQL' })).toHaveAttribute(
			'href',
			'https://support.atlassian.com/jira-service-management-cloud/docs/use-assets-query-language-aql/',
		);
	});

	it('Should display loading view when isFetchingInitialData', async () => {
		const { queryByTestId } = setup({ isFetchingInitialData: true });
		expect(queryByTestId('assets-aql-datasource-modal--loading-state')).toBeInTheDocument();
	});

	it('Should display loading view when the status is loading', async () => {
		const { queryByTestId } = setup({ status: 'loading', columns: [] });
		expect(queryByTestId('assets-aql-datasource-modal--loading-state')).toBeInTheDocument();
	});

	it('Should display error view when the status is rejected', async () => {
		const { queryByTestId } = setup({ status: 'rejected' });
		expect(queryByTestId('datasource-modal--loading-error')).toBeInTheDocument();
	});

	it('Should display access required view when the status is unauthorized', async () => {
		const { queryByTestId } = setup({ status: 'unauthorized' });
		expect(queryByTestId('datasource--access-required')).toBeInTheDocument();
	});

	it('Should display IssueLikeDataTableView when the status is resolved', async () => {
		const { queryByTestId } = setup({ status: 'resolved' });
		expect(queryByTestId('asset-datasource-table')).toBeInTheDocument();
	});

	describe('reference attribute headers', () => {
		const referenceColumns = [
			{
				key: 'trainer',
				title: 'Trainer',
				type: 'string',
				nestedPropertiesAvailable: true,
				referencedObjectTypes: [{ id: 'coach', name: 'Coach' }],
			},
			{
				key: 'trainer.Name',
				title: 'trainer.Name',
				childTitle: 'Name',
				parentKey: 'trainer',
				type: 'string',
				referencePaths: [
					{
						objectType: { id: '48', name: 'Pokémon' },
						linkedObjectType: { id: '309', name: 'Trainer' },
					},
					{
						objectType: { id: '310', name: 'Base location' },
						linkedObjectType: { id: '424', name: 'People' },
					},
				],
			},
		] as unknown as DatasourceResponseSchemaProperty[];

		it('shows the child name and both returned reference paths when the gate is enabled', async () => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_attribute_tooltips');
			failGate('platform-dst-top-layer');
			setup({ columns: referenceColumns, visibleColumnKeys: ['trainer.Name'] });

			const header = screen.getByTestId('trainer.Name-column-heading');
			expect(header).toHaveTextContent('Name');
			expect(header).not.toHaveTextContent('(Reference attribute)');
			fireEvent.click(within(header).getByRole('button', { name: 'Details for Name' }));
			expect(await screen.findByText('Multiple nested reference attributes:')).toBeVisible();
			const tooltip = screen.getByRole('tooltip');
			expect(tooltip.closest('.atlaskit-portal')).toHaveStyle({ zIndex: aboveModal });
			const [firstPath, secondPath] = within(tooltip).getAllByRole('listitem');
			expect(firstPath).toHaveTextContent('Object type: Pokémon');
			expect(firstPath).toHaveTextContent('Object type: Trainer');
			expect(firstPath).not.toHaveTextContent('People');
			expect(secondPath).toHaveTextContent('Object type: Base location');
			expect(secondPath).toHaveTextContent('Object type: People');
			expect(secondPath).toHaveTextContent('Attribute: Name');
		});

		it('uses the one supplied path for a saved child even when its parent is outside the visible schema', async () => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_attribute_tooltips');
			const child = {
				...referenceColumns[1],
				key: 'opaque',
				title: 'liason.Membership',
				childTitle: 'Membership',
				// @ts-expect-error - TS2532 - Value may be undefined.
				referencePaths: referenceColumns[1].referencePaths?.slice(0, 1),
			};
			// @ts-expect-error - TS2322 - Value may be undefined.
			setup({ columns: [child], visibleColumnKeys: [child.key] });
			fireEvent.click(screen.getByRole('button', { name: 'Details for Membership' }));
			const tooltip = await screen.findByRole('tooltip');
			expect(tooltip).toHaveTextContent('Nested reference attribute:');
			expect(tooltip).toHaveTextContent('Attribute: liason');
			expect(tooltip).toHaveTextContent('Attribute: Membership');
			expect(within(tooltip).getAllByRole('listitem')).toHaveLength(1);
		});

		it.each([false, true])(
			'omits picker tooltips without source metadata with the gate set to %s',
			async (enabled) => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				(enabled ? passGate : failGate)('astral_assets_macro_attribute_tooltips');
				setup({
					columns: referenceColumns,
					visibleColumnKeys: ['trainer.Name'],
					parameters: { aql: 'objectType = Pokemon' },
				});
				const header = screen.getByTestId('trainer.Name-column-heading');
				if (enabled) {
					expect(within(header).getByRole('button', { name: 'Details for Name' })).toBeVisible();
				} else {
					expect(header).toHaveTextContent('Name (Reference attribute)');
					expect(
						within(header).queryByRole('button', { name: 'Details for Name' }),
					).not.toBeInTheDocument();
				}
				fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
				const list = within(await screen.findByRole('listbox'));
				const trainer = list.getByRole('option', { name: 'Trainer' });
				expect(trainer).toHaveAccessibleDescription('Expand Trainer');
				expect(trainer).toHaveAttribute('aria-keyshortcuts', 'ArrowRight');
				fireEvent.click(list.getByTestId('reference-expander-trainer'));
				expect(await list.findByRole('option', { name: 'Name' })).not.toHaveAttribute(
					'aria-keyshortcuts',
				);
				expect(list.queryByText(/^Details for /)).not.toBeInTheDocument();
			},
		);

		it.each([false, true])(
			'shows source details on hover only when the tooltip gate is %s',
			async (enabled) => {
				passGate('astral_assets_macro_table_ui_uplift');
				passGate('platform_lp_sllv_assets_reference_attribute_headers');
				(enabled ? passGate : failGate)('astral_assets_macro_attribute_tooltips');
				const columns = [
					{
						...referenceColumns[0],
						sourceObjectTypes: [
							{ id: '1', name: 'Compute' },
							{ id: '2', name: 'Storage' },
						],
					},
					{
						...referenceColumns[1],
						sourceObjectTypes: [{ id: '1', name: 'Compute' }],
						assetsAttributeType: 'text',
					},
					{
						key: 'version',
						title: 'Version',
						type: 'string' as const,
						sourceObjectTypes: [{ id: '10', name: 'Software Models' }],
						assetsAttributeType: 'text',
					},
					{ key: 'icon', title: 'Icon', type: 'icon' as const, sourceObjectTypes: [] },
				];
				setup({
					// @ts-expect-error - TS2322 - Value may be undefined.
					columns,
					visibleColumnKeys: ['version'],
					parameters: { aql: 'objectType = Pokemon' },
				});
				fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
				const list = within(await screen.findByRole('listbox'));
				fireEvent.click(list.getByTestId('reference-expander-trainer'));
				const nested = await list.findByRole('option', { name: 'Name' });
				expect(list.queryByText('Details for Icon')).not.toBeInTheDocument();
				if (!enabled) {
					expect(list.queryByText(/^Details for /)).not.toBeInTheDocument();
					return;
				}
				expect(list.getByRole('option', { name: 'Trainer' })).toHaveAccessibleDescription(
					expect.stringContaining('Location: Multiple.'),
				);
				expect(list.getByRole('option', { name: 'Version' })).toHaveAccessibleDescription(
					'Location: \u2068Software Models\u2069 / \u2068Version\u2069. Type: Text.',
				);
				expect(nested).toHaveAccessibleDescription(
					'Location: \u2068Compute\u2069 / \u2068Trainer\u2069 / \u2068Name\u2069. Type: Text.',
				);
				fireEvent.mouseEnter(list.getByText('Details for Name'));
				const tooltip = await screen.findByRole('tooltip');
				expect(
					within(tooltip).getByText('\u2068Compute\u2069 / \u2068Trainer\u2069 / \u2068Name\u2069'),
				).toBeVisible();
				expect(within(tooltip).getByText('Text')).toBeVisible();
				expect(nested).toHaveAttribute('aria-selected', 'false');
			},
		);

		it('shows eligible direct attribute details when only tooltips are enabled', async () => {
			passGate('astral_assets_macro_attribute_tooltips');
			failGate('platform_lp_sllv_assets_reference_attribute_headers');
			failGate('astral_assets_macro_table_ui_uplift');
			const trainer = {
				...referenceColumns[0],
				sourceObjectTypes: [{ id: '1', name: 'Compute' }],
				assetsAttributeType: 'objectReference',
			};
			// @ts-expect-error - TS2322 - Value may be undefined.
			setup({ columns: [trainer], visibleColumnKeys: [trainer.key] });
			fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
			const list = within(await screen.findByRole('listbox'));
			expect(list.queryByTestId('reference-expander-trainer')).not.toBeInTheDocument();
			fireEvent.mouseEnter(list.getByText('Details for Trainer'));
			const tooltip = await screen.findByRole('tooltip');
			expect(tooltip).toHaveTextContent('Compute');
			expect(tooltip).toHaveTextContent('Trainer');
			expect(tooltip).toHaveTextContent('Linked object');
			expect(getDatasourceDetails).not.toHaveBeenCalled();
		});

		it('keeps the parent header on React runtimes without useId', () => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			passGate('astral_assets_macro_attribute_tooltips');
			const headerProps = {
				column: referenceColumns[1],
				columns: referenceColumns,
				content: 'trainer.Name',
			};
			// @ts-expect-error - TS2345 - Value may be undefined.
			expect(renderAssetsReferenceAttributeHeader(headerProps)?.accessory).toBeDefined();
			const useId = React.useId;
			try {
				// Older React versions omit this export. Render the header directly because the test
				// harness also uses newer design-system components that require React 18.
				Object.defineProperty(React, 'useId', { value: undefined, configurable: true });
				// @ts-expect-error - TS2345 - Value may be undefined.
				const header = renderAssetsReferenceAttributeHeader(headerProps);
				expect(header?.accessory).toBeUndefined();
				expect(header?.suppressDefaultTooltip).toBe(true);
			} finally {
				Object.defineProperty(React, 'useId', { value: useId, configurable: true });
			}
		});

		it('preserves the original header when the parent gate is disabled', () => {
			failGate('platform_lp_sllv_assets_reference_attribute_headers');
			setup({ columns: referenceColumns, visibleColumnKeys: ['trainer.Name'] });

			const header = screen.getByTestId('trainer.Name-column-heading');
			expect(header).toHaveTextContent('trainer.Name');
			expect(header).not.toHaveTextContent('(Reference attribute)');
		});

		it('loads nested reference attributes in the column picker when the gate is enabled', async () => {
			passGate('astral_assets_macro_table_ui_uplift');
			passGate('platform_lp_sllv_assets_reference_attribute_headers');
			setup({
				columns: referenceColumns,
				visibleColumnKeys: ['trainer'],
				parameters: { aql: 'objectType = Pokemon' },
			});

			fireEvent.click(screen.getByTestId('column-picker-trigger-button'));
			fireEvent.click(await screen.findByTestId('reference-expander-trainer'));

			const picker = within(screen.getByRole('listbox'));
			expect(await picker.findByRole('option', { name: 'Name' })).toBeVisible();
			expect(getDatasourceDetails).toHaveBeenCalledWith('testing', {
				parameters: { aql: 'objectType = Pokemon', parentFieldKey: 'trainer' },
			});
		});

		it.each([false, true])(
			'keeps flat schema titles with the reference gate off and reorder set to %s',
			async (reorderEnabled) => {
				(reorderEnabled ? passGate : failGate)('astral_assets_macro_table_ui_coloumn_reorder');
				failGate('platform_lp_sllv_assets_reference_attribute_headers');
				setup({ columns: referenceColumns, visibleColumnKeys: ['trainer'] });

				fireEvent.click(screen.getByTestId('column-picker-trigger-button'));

				expect(await screen.findByRole('option', { name: 'trainer.Name' })).toBeVisible();
				expect(screen.queryByRole('option', { name: 'Name' })).not.toBeInTheDocument();
				expect(screen.queryByTestId('reference-expander-trainer')).not.toBeInTheDocument();
				expect(screen.queryAllByTestId('column-picker-drag-handle')).toHaveLength(
					reorderEnabled ? 1 : 0,
				);
				expect(getDatasourceDetails).not.toHaveBeenCalled();
			},
		);
	});

	it('should capture and report a11y violations', async () => {
		const { container } = setup({ status: 'resolved' });
		await expect(container).toBeAccessible();
	});

	describe('table preview heading', () => {
		const headingName = 'Table preview';

		describe('when astral_assets_macro_table_ui_uplift is enabled', () => {
			beforeEach(() => {
				passGate('astral_assets_macro_table_ui_uplift');
			});

			it('Should display the heading above the table when the status is resolved', () => {
				const { getByRole, getByTestId } = setup({ status: 'resolved' });
				expect(getByRole('heading', { level: 2, name: headingName })).toBeInTheDocument();
				expect(getByTestId('asset-datasource-table')).toBeInTheDocument();
			});

			it('Should display the heading while fetching initial data', () => {
				const { getByRole, getByTestId } = setup({ isFetchingInitialData: true });
				expect(getByRole('heading', { name: headingName })).toBeInTheDocument();
				expect(getByTestId('assets-aql-datasource-modal--loading-state')).toBeInTheDocument();
			});

			it('Should display the heading when the status is rejected', () => {
				const { getByRole, getByTestId } = setup({ status: 'rejected' });
				expect(getByRole('heading', { name: headingName })).toBeInTheDocument();
				expect(getByTestId('datasource-modal--loading-error')).toBeInTheDocument();
			});

			it('Should not display the heading when the status is empty', () => {
				const { queryByRole, getByTestId } = setup({ status: 'empty' });
				expect(queryByRole('heading', { name: headingName })).not.toBeInTheDocument();
				expect(getByTestId('assets-aql-datasource-modal--initial-state-view')).toBeInTheDocument();
			});

			it('should capture and report a11y violations', async () => {
				const { container } = setup({ status: 'resolved' });
				await expect(container).toBeAccessible();
			});
		});

		describe('when astral_assets_macro_table_ui_uplift is disabled', () => {
			beforeEach(() => {
				failGate('astral_assets_macro_table_ui_uplift');
			});

			it('Should not display the heading when the status is resolved', () => {
				const { queryByRole, getByTestId } = setup({ status: 'resolved' });
				expect(queryByRole('heading', { name: headingName })).not.toBeInTheDocument();
				expect(getByTestId('asset-datasource-table')).toBeInTheDocument();
			});
		});
	});
});
