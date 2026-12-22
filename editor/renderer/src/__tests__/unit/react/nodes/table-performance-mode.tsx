import React from 'react';

import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import { defaultSchema } from '@atlaskit/adf-schema/schema-default';
import { ShadowObserver } from '@atlaskit/editor-common/OverflowShadow/shadowObserver';
import { TableSharedCssClassName } from '@atlaskit/editor-common/styles';
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { fireEvent } from '@atlassian/testing-library/fire-event';
import { screen } from '@atlassian/testing-library/screen';

import Table from '../../../../react/nodes/table';
import { TableCell, TableHeader } from '../../../../react/nodes/tableCell';
import TableRow from '../../../../react/nodes/tableRow';
import { RendererContextProvider } from '../../../../renderer-context';

const tableNode = defaultSchema.nodeFromJSON({
	type: 'table',
	attrs: { width: 1000 },
	content: [
		{ type: 'tableRow', content: [{ type: 'tableHeader', content: [{ type: 'paragraph' }] }] },
		{ type: 'tableRow', content: [{ type: 'tableCell', content: [{ type: 'paragraph' }] }] },
	],
});

const table = (active: boolean, syncedBlock = false) => (
	<RendererContextProvider
		value={{
			isPerformanceModeActive: active,
			isTopLevelRenderer: !syncedBlock,
			nestedRendererType: syncedBlock ? 'syncedBlock' : undefined,
		}}
	>
		<Table
			tableNode={tableNode}
			columnWidths={[1000]}
			layout="default"
			renderWidth={500}
			rendererAppearance="full-page"
			isNumberColumnEnabled={false}
			allowTableResizing
			stickyHeaders={{ offsetTop: 0 }}
		>
			<TableRow>{[<TableHeader key="header">Header</TableHeader>]}</TableRow>
			<TableRow>
				<TableCell>Body</TableCell>
			</TableRow>
		</Table>
	</RendererContextProvider>
);

afterEach(() => {
	jest.restoreAllMocks();
});

describe('scroll region outside Performance Mode', () => {
	const getWrapper = () => screen.getByText('Body').closest('table')!.parentElement!;

	it('makes the table wrapper a labelled, focusable region when the experiment is on', () => {
		mockExpEnabled('platform_renderer_table_scroll_region_a11y');
		renderWithIntl(table(false));
		expect(getWrapper()).toHaveAttribute('tabindex', '0');
		expect(getWrapper()).toHaveAttribute('role', 'region');
		expect(getWrapper()).toHaveAttribute('aria-label', 'Table scroll region');
	});

	it('leaves the table wrapper as it was when the experiment is off', () => {
		mockExpDisabled('platform_renderer_table_scroll_region_a11y');
		renderWithIntl(table(false));
		expect(getWrapper()).not.toHaveAttribute('tabindex');
		expect(getWrapper()).not.toHaveAttribute('role');
		expect(getWrapper()).not.toHaveAttribute('aria-label');
	});
});

it('omits cloned headers, shadow sentinels, and dimension observations in Performance Mode', () => {
	const observe = jest.spyOn(ResizeObserver.prototype, 'observe');
	renderWithIntl(table(true));
	const root = screen.getByTestId('table-container');
	expect(screen.getAllByRole('table')).toHaveLength(1);
	expect(root.querySelector(`.${TableSharedCssClassName.TABLE_STICKY_WRAPPER}`)).toBeNull();
	expect(root.querySelector('.sentinel-left, .sentinel-right')).toBeNull();
	expect(observe).not.toHaveBeenCalled();
	const wrapper = screen.getByText('Body').closest('table')!.parentElement!;
	expect(wrapper).toHaveAttribute('tabindex', '0');
});

it.each([
	{ synced: false, columnWidth: '700px' },
	{ synced: true, columnWidth: '100%' },
])(
	'leaves table and column sizing to CSS in Performance Mode (synced block: $synced)',
	({ synced, columnWidth }) => {
		const { rerender } = renderWithIntl(table(true, synced));
		const element = screen.getByRole('table');
		expect(element.style.width).toBe('');
		expect(element.style.minWidth).toBe('');
		expect(element.querySelector('col')?.style.width).toBe(columnWidth);
		rerender(table(false, synced));
		expect(element.style.width).toBe('');
		expect(element.style.minWidth).toBe('');
		expect(element.querySelector('col')?.style.width).toBe(columnWidth);
	},
);

// A fixed saved width ignores the reader's screen, and tables created on wide and max-width pages
// are saved as 1800px and 4000px wide. Sizing must therefore not depend on the mode.
it.each([
	{ name: 'an unsized table on a wide page', appearance: 'full-width', columnWidths: [0, 0] },
	{ name: 'an unsized table on a max-width page', appearance: 'max', columnWidths: [0, 0] },
	{
		name: 'a table created on a wide page',
		appearance: 'full-width',
		attrs: { width: 1800, layout: 'align-start' },
		columnWidths: [0, 0, 0],
	},
	{
		name: 'a table created on a max-width page',
		appearance: 'max',
		attrs: { width: 4000, layout: 'align-start' },
		columnWidths: [0, 0, 0],
	},
	{
		name: 'a resized table',
		appearance: 'full-page',
		attrs: { width: 1200 },
		columnWidths: [700, 500],
	},
	{
		name: 'a numbered table',
		appearance: 'full-page',
		attrs: { width: 1000, isNumberColumnEnabled: true },
		columnWidths: [500, 458],
	},
	{
		name: 'a table with fixed column widths',
		appearance: 'full-width',
		attrs: { width: 1200, displayMode: 'fixed' },
		columnWidths: [700, 500],
		allowFixedColumnWidthOption: true,
	},
	{
		name: 'an unsized table inside a layout column',
		appearance: 'full-width',
		columnWidths: [0, 0],
		isInsideOfBlockNode: true,
	},
	{
		name: 'a resized table inside a layout column',
		appearance: 'max',
		columnWidths: [200, 200],
		isInsideOfBlockNode: true,
	},
] as const)(
	'sizes $name in Performance Mode exactly as outside it',
	({
		appearance,
		columnWidths,
		attrs = {},
		isInsideOfBlockNode = false,
		allowFixedColumnWidthOption = false,
	}: {
		allowFixedColumnWidthOption?: boolean;
		appearance: 'full-page' | 'full-width' | 'max';
		attrs?: object;
		columnWidths: readonly number[];
		isInsideOfBlockNode?: boolean;
	}) => {
		const node = defaultSchema.nodeFromJSON({
			type: 'table',
			attrs,
			content: [
				{
					type: 'tableRow',
					content: columnWidths.map((width) => ({
						type: 'tableCell',
						attrs: width ? { colwidth: [width] } : {},
						content: [{ type: 'paragraph' }],
					})),
				},
			],
		});
		const sizing = (active: boolean) => {
			const { unmount } = renderWithIntl(
				<RendererContextProvider value={{ isPerformanceModeActive: active }}>
					<Table
						tableNode={node}
						columnWidths={[...columnWidths]}
						layout={node.attrs.layout}
						renderWidth={500}
						rendererAppearance={appearance}
						isNumberColumnEnabled={node.attrs.isNumberColumnEnabled}
						isInsideOfBlockNode={isInsideOfBlockNode}
						allowFixedColumnWidthOption={allowFixedColumnWidthOption}
						allowTableResizing
					>
						<TableRow>
							{columnWidths.map((_, index) => (
								// eslint-disable-next-line react/no-array-index-key -- Columns are positional.
								<TableCell key={index}>Cell</TableCell>
							))}
						</TableRow>
					</Table>
				</RendererContextProvider>,
			);
			const element = screen.getByRole('table');
			const result = {
				container: screen.getByTestId('table-container').getAttribute('style'),
				tableWidth: element.style.width,
				tableMinWidth: element.style.minWidth,
				columns: Array.from(element.querySelectorAll('col')).map((column) => column.style.width),
			};
			unmount();
			return result;
		};

		const active = sizing(true);
		expect(active).toEqual(sizing(false));
		expect(active.tableWidth).toBe('');
		expect(active.tableMinWidth).toBe('');
	},
);

it.each([
	{ active: false, savedWidth: null },
	{ active: true, savedWidth: null },
	{ active: false, savedWidth: 1000 },
	{ active: true, savedWidth: 1000 },
])(
	'preserves comment table sizing (Performance Mode: $active, saved width: $savedWidth)',
	({ active, savedWidth }) => {
		const commentTableNode = tableNode.type.create(
			{ ...tableNode.attrs, width: savedWidth },
			tableNode.content,
		);
		renderWithIntl(
			<RendererContextProvider value={{ isPerformanceModeActive: active }}>
				<Table
					tableNode={commentTableNode}
					layout="default"
					renderWidth={500}
					rendererAppearance="comment"
					isNumberColumnEnabled={false}
					allowTableResizing
				>
					<TableRow>
						<TableCell>Body</TableCell>
					</TableRow>
				</Table>
			</RendererContextProvider>,
		);
		const element = screen.getByRole('table');
		expect(element).toHaveAttribute('data-table-width', savedWidth ? `${savedWidth}` : 'inherit');
		expect(element.style.minWidth).toBe('');
		expect(element.style.width).toBe('');
	},
);

it('restores headers and shadow tracking without replacing the table or its content', () => {
	const dispose = jest.spyOn(ShadowObserver.prototype, 'dispose');
	const disconnect = jest.spyOn(ResizeObserver.prototype, 'disconnect');
	const observe = jest.spyOn(ResizeObserver.prototype, 'observe');
	const { rerender } = renderWithIntl(table(false));
	const initialObservations = observe.mock.calls.length;
	const root = screen.getByTestId('table-container');
	const body = screen.getByText('Body');
	const element = body.closest('table');
	expect(root.querySelectorAll('table')).toHaveLength(2);
	rerender(table(true));
	expect(dispose).toHaveBeenCalled();
	expect(disconnect).toHaveBeenCalled();
	expect(observe).toHaveBeenCalledTimes(initialObservations);
	expect(screen.getAllByRole('table')).toHaveLength(1);
	expect(screen.getByText('Body')).toBe(body);
	expect(body.closest('table')).toBe(element);
	rerender(table(false));
	expect(observe.mock.calls.length).toBeGreaterThan(initialObservations);
	expect(root.querySelectorAll('table')).toHaveLength(2);
	expect(screen.getByText('Body')).toBe(body);
	expect(root.querySelector('.sentinel-left')).toBeInTheDocument();
});

it('synchronizes the floating scrollbar without a sticky header in Performance Mode', () => {
	renderWithIntl(table(true));
	const root = screen.getByTestId('table-container');
	const wrapper = screen.getByRole('table').parentElement!;
	const scrollbar = root.querySelector<HTMLElement>(
		'[data-vc="table-sticky-scrollbar-container"]',
	)!;
	wrapper.scrollLeft = 120;
	fireEvent.scroll(wrapper);
	expect(scrollbar.scrollLeft).toBe(120);
});

it('renders a single header and CSS-driven sizing during SSR', () => {
	const html = renderToStaticMarkup(<IntlProvider locale="en">{table(true)}</IntlProvider>);
	const parsed = new DOMParser().parseFromString(html, 'text/html');
	expect(parsed.querySelectorAll('table')).toHaveLength(1);
	expect(parsed.querySelector('table')?.style.width).toBe('');
	expect(parsed.querySelector('table')?.style.minWidth).toBe('');
	expect(parsed.querySelector('col')?.style.width).toBe('700px');
});
