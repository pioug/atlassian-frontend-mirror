import React from 'react';

import { renderToStaticMarkup } from 'react-dom/server';
import { IntlProvider } from 'react-intl';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';
import { doc } from '@atlaskit/adf-utils/doc';
import { paragraph as p } from '@atlaskit/adf-utils/paragraph';
import { table } from '@atlaskit/adf-utils/table';
import { tableCell as td } from '@atlaskit/adf-utils/table-cell';
import { tableHeader as th } from '@atlaskit/adf-utils/table-header';
import { tableRow as tr } from '@atlaskit/adf-utils/table-row';
import { TableSharedCssClassName } from '@atlaskit/editor-common/styles';
import { renderWithIntl } from '@atlaskit/editor-test-helpers/rtl';
import * as fgModule from '@atlaskit/platform-feature-flags/fg';
import { eeTest } from '@atlaskit/tmp-editor-statsig/editor-experiments-test-utils';
import * as expValEqualsModule from '@atlaskit/tmp-editor-statsig/exp-val-equals';
import { setupEditorExperiments } from '@atlaskit/tmp-editor-statsig/setup';
import { failGate, passGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { render } from '@atlassian/testing-library/render';
import { screen } from '@atlassian/testing-library/screen';

import { ReactSerializer } from '../../../../entry-points/serializer-default';
import { TableProcessorWithContainerStyles } from '../../../../react/nodes/table';
import { TableCell, TableHeader } from '../../../../react/nodes/tableCell';
import TableRow from '../../../../react/nodes/tableRow';
import { RendererStyleContainer } from '../../../../ui/Renderer/RendererStyleContainer';

const schema = getSchemaBasedOnStage('stage0');

const RowRenderer = ({ children }: React.PropsWithChildren): React.JSX.Element => <>{children}</>;

const renderRoundedTable = () => {
	render(
		<RendererStyleContainer
			allowNestedHeaderLinks={false}
			appearance="full-page"
			testId="renderer-style-container"
			useBlockRenderForCodeBlock={false}
		>
			{/* eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- fixture must match the production table container selector */}
			<div className={TableSharedCssClassName.TABLE_CONTAINER}>
				<table>
					<tbody>
						<tr>
							<th data-reaches-left data-reaches-top scope="col">
								Cell
							</th>
						</tr>
					</tbody>
				</table>
			</div>
		</RendererStyleContainer>,
	);

	return screen.getByRole('columnheader');
};

const setupRoundedTableExperiments = () => {
	setupEditorExperiments('test', {
		platform_editor_table_q4_loveability: true,
	});
};

describe('rounded table corners', () => {
	afterEach(() => {
		setupEditorExperiments('test', {}, {}, { disableTestOverrides: true });
	});

	it('adds edge attributes to cells nested inside a row renderer', () => {
		setupRoundedTableExperiments();
		const tableNode = schema.nodeFromJSON(
			table(
				tr([th()(p('Header 1')), th()(p('Header 2'))]),
				tr([td()(p('Body 1')), td()(p('Body 2'))]),
			),
		);
		renderWithIntl(
			<TableProcessorWithContainerStyles
				isNumberColumnEnabled={false}
				layout="default"
				rendererAppearance="full-page"
				renderWidth={760}
				smartCardStorage={new Map()}
				tableNode={tableNode}
			>
				<TableRow>
					<TableHeader />
					<TableHeader />
				</TableRow>
				<RowRenderer>
					<TableRow>
						<TableCell />
						<TableCell />
					</TableRow>
				</RowRenderer>
			</TableProcessorWithContainerStyles>,
		);

		const [topLeftCell] = screen.getAllByRole('columnheader');
		const [bottomLeftCell, bottomRightCell] = screen.getAllByRole('cell');

		expect(topLeftCell).toHaveAttribute('data-reaches-left', 'true');
		expect(topLeftCell).toHaveAttribute('data-reaches-top', 'true');
		expect(bottomLeftCell).toHaveAttribute('data-reaches-bottom', 'true');
		expect(bottomLeftCell).toHaveAttribute('data-reaches-left', 'true');
		expect(bottomRightCell).toHaveAttribute('data-reaches-bottom', 'true');
		expect(bottomRightCell).toHaveAttribute('data-reaches-right', 'true');
	});

	it('preserves merged-cell edge geometry for wrapped rows', () => {
		setupRoundedTableExperiments();
		const tableNode = schema.nodeFromJSON(
			table(
				tr([th({ colspan: 2 })(p('Header'))]),
				tr([td({ rowspan: 2 })(p('Left')), td()(p('Top right'))]),
				tr([td()(p('Bottom right'))]),
			),
		);
		renderWithIntl(
			<TableProcessorWithContainerStyles
				isNumberColumnEnabled={false}
				layout="default"
				rendererAppearance="full-page"
				renderWidth={760}
				smartCardStorage={new Map()}
				tableNode={tableNode}
			>
				<TableRow>
					<TableHeader colspan={2} />
				</TableRow>
				<RowRenderer>
					<TableRow>
						<TableCell rowspan={2} />
						<TableCell />
					</TableRow>
				</RowRenderer>
				<RowRenderer>
					<TableRow>
						<TableCell />
					</TableRow>
				</RowRenderer>
			</TableProcessorWithContainerStyles>,
		);

		const headerCell = screen.getByRole('columnheader');
		const [leftCell, , bottomRightCell] = screen.getAllByRole('cell');

		expect(headerCell).toHaveAttribute('data-reaches-left', 'true');
		expect(headerCell).toHaveAttribute('data-reaches-right', 'true');
		expect(leftCell).toHaveAttribute('data-reaches-bottom', 'true');
		expect(leftCell).toHaveAttribute('data-reaches-left', 'true');
		expect(bottomRightCell).toHaveAttribute('data-reaches-bottom', 'true');
		expect(bottomRightCell).toHaveAttribute('data-reaches-right', 'true');
		expect(bottomRightCell).not.toHaveAttribute('data-reaches-left');
	});

	it('omits clip-path while retaining rounded corner styles', async () => {
		setupRoundedTableExperiments();
		const cornerCell = renderRoundedTable();
		const styles = getComputedStyle(cornerCell);

		expect(styles.clipPath).toBe('');
		expect(styles.backgroundClip).toBe('border-box');
		expect(styles.borderTopLeftRadius).not.toBe('');
		await expect(document.body).toBeAccessible();
	});
});

const EDGES = ['top', 'bottom', 'left', 'right'] as const;

const extractEdgeAttrs = (container: HTMLElement) =>
	Array.from(container.querySelectorAll('th, td')).map((cell) => ({
		tag: cell.tagName.toLowerCase(),
		text: cell.textContent,
		edges: EDGES.filter((edge) => cell.hasAttribute(`data-reaches-${edge}`)),
	}));

const serializeDoc = (adfDoc: ReturnType<typeof doc> | Record<string, unknown>) => {
	const pmDoc = schema.nodeFromJSON(adfDoc);
	const serializer = new ReactSerializer({ appearance: 'full-page' });
	return serializer.serializeFragment(pmDoc.content);
};

const numberedTable = (isNumberColumnEnabled: boolean, ...rows: Parameters<typeof table>) => ({
	...table(...rows),
	attrs: { isNumberColumnEnabled },
});

const ordinaryDoc = doc(
	table(
		tr([th()(p('h0')), th()(p('h1')), th()(p('h2'))]),
		tr([td()(p('r1c0')), td()(p('r1c1')), td()(p('r1c2'))]),
		tr([td()(p('r2c0')), td()(p('r2c1')), td()(p('r2c2'))]),
	),
);

const expectedOrdinaryEdges = [
	{ tag: 'th', text: 'h0', edges: ['top', 'left'] },
	{ tag: 'th', text: 'h1', edges: ['top'] },
	{ tag: 'th', text: 'h2', edges: ['top', 'right'] },
	{ tag: 'td', text: 'r1c0', edges: ['left'] },
	{ tag: 'td', text: 'r1c1', edges: [] },
	{ tag: 'td', text: 'r1c2', edges: ['right'] },
	{ tag: 'td', text: 'r2c0', edges: ['bottom', 'left'] },
	{ tag: 'td', text: 'r2c1', edges: ['bottom'] },
	{ tag: 'td', text: 'r2c2', edges: ['bottom', 'right'] },
];

const mergedDoc = doc(
	table(
		tr([th({ colspan: 2 })(p('h01')), th()(p('h2'))]),
		tr([td({ rowspan: 2 })(p('leftSpan')), td()(p('mid')), td()(p('rightMid'))]),
		tr([td()(p('botMid')), td()(p('botRight'))]),
	),
);

const expectedMergedEdges = [
	{ tag: 'th', text: 'h01', edges: ['top', 'left'] },
	{ tag: 'th', text: 'h2', edges: ['top', 'right'] },
	{ tag: 'td', text: 'leftSpan', edges: ['bottom', 'left'] },
	{ tag: 'td', text: 'mid', edges: [] },
	{ tag: 'td', text: 'rightMid', edges: ['right'] },
	{ tag: 'td', text: 'botMid', edges: ['bottom'] },
	{ tag: 'td', text: 'botRight', edges: ['bottom', 'right'] },
];

eeTest
	.describe('platform_editor_table_q4_loveability', 'serialization-time cell edge attributes')
	.variant(true, () => {
		afterEach(() => {
			jest.restoreAllMocks();
		});

		describe('precomputed cell edges during serialization', () => {
			beforeEach(() => {
				passGate('platform_editor_table_q4_inp_fix');
			});

			it('computes edge attributes for ordinary tables without cloning cells', () => {
				const cloneSpy = jest.spyOn(React, 'cloneElement');
				const { container } = renderWithIntl(<>{serializeDoc(ordinaryDoc)}</>);

				expect(extractEdgeAttrs(container)).toEqual(expectedOrdinaryEdges);
				const cellClones = cloneSpy.mock.calls.filter(
					([element]) => element.type === TableCell || element.type === TableHeader,
				);
				expect(cellClones).toHaveLength(0);
			});

			it('computes edge attributes for merged cells without cloning cells', () => {
				const cloneSpy = jest.spyOn(React, 'cloneElement');
				const { container } = renderWithIntl(<>{serializeDoc(mergedDoc)}</>);

				expect(extractEdgeAttrs(container)).toEqual(expectedMergedEdges);
				const cellClones = cloneSpy.mock.calls.filter(
					([element]) => element.type === TableCell || element.type === TableHeader,
				);
				expect(cellClones).toHaveLength(0);
			});

			it('handles numbered outer tables containing unnumbered nested tables', () => {
				const innerTable = numberedTable(
					false,
					tr([td()(p('innerTL')), td()(p('innerTR'))]),
					tr([td()(p('innerBL')), td()(p('innerBR'))]),
				);
				const adfDoc = {
					type: 'doc',
					version: 1,
					content: [
						{
							type: 'table',
							attrs: { isNumberColumnEnabled: true },
							content: [
								tr([th()(p('outerH0')), th()(p('outerH1'))]),
								{
									type: 'tableRow',
									content: [{ type: 'tableCell', content: [innerTable] }, td()(p('outerBR'))],
								},
							],
						},
					],
				};

				const { container } = renderWithIntl(<>{serializeDoc(adfDoc)}</>);
				const edges = extractEdgeAttrs(container);

				expect(edges.find((c) => c.text === 'outerH0')?.edges).toEqual(['top']);
				expect(edges.find((c) => c.text === 'outerH1')?.edges).toEqual(['top', 'right']);
				expect(edges.find((c) => c.text === 'outerBR')?.edges).toEqual(['bottom', 'right']);
				expect(edges.find((c) => c.text === 'innerTL')?.edges).toEqual(['top', 'left']);
				expect(edges.find((c) => c.text === 'innerTR')?.edges).toEqual(['top', 'right']);
				expect(edges.find((c) => c.text === 'innerBL')?.edges).toEqual(['bottom', 'left']);
				expect(edges.find((c) => c.text === 'innerBR')?.edges).toEqual(['bottom', 'right']);
			});

			it('falls back to updating data-reaches-left when isNumberColumnEnabled prop diverges from tableNode', () => {
				const tableNode = schema.nodeFromJSON(
					table(tr([td()(p('a')), td()(p('b'))]), tr([td()(p('c')), td()(p('d'))])),
				);
				const renderWithNumbered = (numbered: boolean) => (
					<TableProcessorWithContainerStyles
						hasPrecomputedCellEdges
						isNumberColumnEnabled={numbered}
						layout="default"
						rendererAppearance="full-page"
						renderWidth={760}
						smartCardStorage={new Map()}
						tableNode={tableNode}
					>
						<TableRow key="0">
							<TableCell reachesTop reachesLeft>
								a
							</TableCell>
							<TableCell reachesTop reachesRight>
								b
							</TableCell>
						</TableRow>
						<TableRow key="1">
							<TableCell reachesBottom reachesLeft>
								c
							</TableCell>
							<TableCell reachesBottom reachesRight>
								d
							</TableCell>
						</TableRow>
					</TableProcessorWithContainerStyles>
				);

				const cloneSpy = jest.spyOn(React, 'cloneElement');
				const { rerender } = renderWithIntl(renderWithNumbered(false));
				expect(screen.getByText('a').closest('td')).toHaveAttribute('data-reaches-left', 'true');
				expect(cloneSpy.mock.calls.filter(([element]) => element.type === TableCell)).toHaveLength(
					0,
				);

				rerender(renderWithNumbered(true));
				expect(screen.getByText('a').closest('td')).not.toHaveAttribute('data-reaches-left');

				cloneSpy.mockClear();
				rerender(renderWithNumbered(false));
				expect(screen.getByText('a').closest('td')).toHaveAttribute('data-reaches-left', 'true');
				expect(cloneSpy.mock.calls.filter(([element]) => element.type === TableCell)).toHaveLength(
					0,
				);
			});

			it('preserves React.memo on wrapped rows across table re-renders', () => {
				const tableNode = schema.nodeFromJSON(
					table(tr([td()(p('r0c0')), td()(p('r0c1'))]), tr([td()(p('r1c0')), td()(p('r1c1'))])),
				);

				let rowRenderCount = 0;
				const MemoRowWrapper = React.memo(({ children }: React.PropsWithChildren) => {
					rowRenderCount += 1;
					return <>{children}</>;
				});

				const rows = [
					<MemoRowWrapper key="0">
						<TableRow>
							<TableCell reachesTop reachesLeft>
								r0c0
							</TableCell>
							<TableCell reachesTop reachesRight>
								r0c1
							</TableCell>
						</TableRow>
					</MemoRowWrapper>,
					<MemoRowWrapper key="1">
						<TableRow>
							<TableCell reachesBottom reachesLeft>
								r1c0
							</TableCell>
							<TableCell reachesBottom reachesRight>
								r1c1
							</TableCell>
						</TableRow>
					</MemoRowWrapper>,
				];

				const renderProcessor = (shadowClassNames: string) => (
					<TableProcessorWithContainerStyles
						hasPrecomputedCellEdges
						isNumberColumnEnabled={false}
						layout="default"
						rendererAppearance="full-page"
						renderWidth={760}
						shadowClassNames={shadowClassNames}
						smartCardStorage={new Map()}
						tableNode={tableNode}
					>
						{rows}
					</TableProcessorWithContainerStyles>
				);

				const { rerender } = renderWithIntl(renderProcessor(''));
				expect(rowRenderCount).toBe(2);

				rerender(renderProcessor('right-shadow'));
				expect(rowRenderCount).toBe(2);
			});

			it('produces identical SSR markup for merged and numbered tables', () => {
				const adfDoc = doc(
					numberedTable(
						true,
						tr([td({ rowspan: 2 })(p('left')), td()(p('right'))]),
						tr([td()(p('bottom right'))]),
					),
				);

				const markup = renderToStaticMarkup(
					<IntlProvider locale="en">{serializeDoc(adfDoc)}</IntlProvider>,
				);
				const parsed = new DOMParser().parseFromString(markup, 'text/html');
				const cells = Array.from(parsed.querySelectorAll('td'));
				const left = cells.find((c) => c.textContent === 'left');
				const bottomRight = cells.find((c) => c.textContent === 'bottom right');

				expect(left?.getAttribute('data-reaches-top')).toBe('true');
				expect(left?.getAttribute('data-reaches-bottom')).toBe('true');
				expect(left?.hasAttribute('data-reaches-left')).toBe(false);
				expect(bottomRight?.getAttribute('data-reaches-bottom')).toBe('true');
				expect(bottomRight?.getAttribute('data-reaches-right')).toBe('true');
			});

			it('evaluates table edge gates per table rather than per node or per cell', () => {
				const fgSpy = jest.spyOn(fgModule, 'fg');
				const expSpy = jest.spyOn(expValEqualsModule, 'expValEquals');

				try {
					const nonTableDoc = doc(p('Hello'), p('World'));
					serializeDoc(nonTableDoc);
					expect(
						fgSpy.mock.calls.filter(([name]) => name === 'platform_editor_table_q4_inp_fix'),
					).toHaveLength(0);
					expect(
						expSpy.mock.calls.filter(([name]) => name === 'platform_editor_table_q4_loveability'),
					).toHaveLength(0);

					fgSpy.mockClear();
					expSpy.mockClear();
					serializeDoc(
						doc(table(tr([th()(p('h0')), th()(p('h1'))]), tr([td()(p('c0')), td()(p('c1'))]))),
					);
					const smallTableFgCalls = fgSpy.mock.calls.filter(
						([name]) => name === 'platform_editor_table_q4_inp_fix',
					).length;
					const smallTableExpCalls = expSpy.mock.calls.filter(
						([name]) => name === 'platform_editor_table_q4_loveability',
					).length;

					fgSpy.mockClear();
					expSpy.mockClear();
					serializeDoc(
						doc(
							table(
								tr([th()(p('h0')), th()(p('h1')), th()(p('h2')), th()(p('h3'))]),
								tr([td()(p('a0')), td()(p('a1')), td()(p('a2')), td()(p('a3'))]),
								tr([td()(p('b0')), td()(p('b1')), td()(p('b2')), td()(p('b3'))]),
								tr([td()(p('c0')), td()(p('c1')), td()(p('c2')), td()(p('c3'))]),
							),
						),
					);
					const largeTableFgCalls = fgSpy.mock.calls.filter(
						([name]) => name === 'platform_editor_table_q4_inp_fix',
					).length;
					const largeTableExpCalls = expSpy.mock.calls.filter(
						([name]) => name === 'platform_editor_table_q4_loveability',
					).length;

					expect(smallTableFgCalls).toBeGreaterThan(0);
					expect(smallTableExpCalls).toBeGreaterThan(0);
					expect(largeTableFgCalls).toBe(smallTableFgCalls);
					expect(largeTableExpCalls).toBe(smallTableExpCalls);
				} finally {
					fgSpy.mockRestore();
					expSpy.mockRestore();
				}
			});
		});

		describe('when platform_editor_table_q4_inp_fix is off', () => {
			beforeEach(() => {
				failGate('platform_editor_table_q4_inp_fix');
			});

			it('computes identical edge attributes for ordinary tables', () => {
				const { container } = renderWithIntl(<>{serializeDoc(ordinaryDoc)}</>);
				expect(extractEdgeAttrs(container)).toEqual(expectedOrdinaryEdges);
			});

			it('computes identical edge attributes for merged cells', () => {
				const { container } = renderWithIntl(<>{serializeDoc(mergedDoc)}</>);
				expect(extractEdgeAttrs(container)).toEqual(expectedMergedEdges);
			});
		});
	});

eeTest
	.describe('platform_editor_table_q4_loveability', 'serialization-time cell edge attributes')
	.variant(false, () => {
		it('emits no edge attributes', () => {
			const adfDoc = doc(table(tr([td()(p('a')), td()(p('b'))])));
			const { container } = renderWithIntl(<>{serializeDoc(adfDoc)}</>);
			expect(extractEdgeAttrs(container).every((c) => c.edges.length === 0)).toBe(true);
		});
	});
