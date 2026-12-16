/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { PureComponent } from 'react';

import { css, jsx } from '@compiled/react';

import { cssMap } from '@atlaskit/css';
import { Label } from '@atlaskit/form/label/default';
import Select from '@atlaskit/select/default';
import { Cell } from '@atlaskit/table-tree/cell';
import { Header } from '@atlaskit/table-tree/header';
import { Headers } from '@atlaskit/table-tree/headers';
import { Row } from '@atlaskit/table-tree/row';
import { Rows } from '@atlaskit/table-tree/rows';
import TableTree from '@atlaskit/table-tree/table-tree';
import { TableTreeDataHelper } from '@atlaskit/table-tree/table-tree-data-helper';
import { token } from '@atlaskit/tokens';

const tableTreeDataHelper = new TableTreeDataHelper<Item>({ key: 'id' });

type Item = {
	numbering?: string;
	title?: string;
	id: string;
	numberingPath: string;
};

function getItemsData(parent?: Item, count?: number) {
	return generateChildItems(parent || { numberingPath: '', id: 'empty' }, count || 0);
}

function generateChildItems(parent: Item, count: number) {
	const items = [];
	for (let i = 0; i < count; i++) {
		const number = i + 1;
		const numbering = `${parent.numberingPath}${number}`;
		items.push({
			numbering,
			title: `Item ${numbering}`,
			numberingPath: `${numbering}.`,
			id: `${parent.numberingPath}${number}`,
		});
	}
	return items;
}

const styles = cssMap({
	root: {
		position: 'relative',
	},
	controls: {
		display: 'flex',
		alignItems: 'center',
	},
});

const performanceTweakContainerStyles = css({
	width: '450px',
	position: 'fixed',
	backgroundColor: token('elevation.surface'),
	border: `5px solid ${token('color.border')}`,
	borderWidth: '5px 0 0 5px',
	insetBlockEnd: token('space.0'),
	insetInlineEnd: token('space.0'),
	paddingBlockEnd: token('space.250'),
	paddingBlockStart: token('space.250'),
	paddingInlineEnd: token('space.250'),
	paddingInlineStart: token('space.250'),
});

const childCountPerItem = 100;
const childCountOptions: {
	label: number;
	value: number;
}[] = [
	{
		label: 10,
		value: 10,
	},
	{
		label: 20,
		value: 20,
	},
	{
		label: 50,
		value: 50,
	},
	{
		label: 100,
		value: 100,
	},
	{
		label: 200,
		value: 200,
	},
	{
		label: 500,
		value: 500,
	},
	{
		label: 1000,
		value: 1000,
	},
];

type ChildCount = (typeof childCountOptions)[number];

// eslint-disable-next-line @repo/internal/react/no-class-components
export default class extends PureComponent {
	state: {
		childCount: number;
		totalCount: number;
		selectedChildCountOption: {
			label: number;
			value: number;
		};
		items: Item[];
	} = {
		childCount: childCountPerItem,
		totalCount: childCountPerItem,
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		selectedChildCountOption: childCountOptions[3],
		items: tableTreeDataHelper.updateItems(getItemsData(undefined, 100)),
	};

	handleExpand = (parentItem?: Item): void => {
		this.setState({
			items: tableTreeDataHelper.updateItems(
				getItemsData(parentItem, 100),
				this.state.items,
				parentItem,
			),
			totalCount: this.state.totalCount + this.state.selectedChildCountOption.value,
		});
	};

	handleItemsCountChange = (option: ChildCount): void => {
		this.setState({
			selectedChildCountOption: option,
		});
	};

	render(): JSX.Element {
		const { items } = this.state;
		return (
			<div css={styles.root}>
				<TableTree>
					<Headers>
						<Header width={300}>Chapter title</Header>
						<Header width={120}>Numbering</Header>
						<Header width={100}>Stuff</Header>
					</Headers>
					<Rows<Item>
						items={items}
						render={({ title, numbering, children }) => (
							<Row itemId={numbering} hasChildren onExpand={this.handleExpand} items={children}>
								<Cell singleLine>{title}</Cell>
								<Cell singleLine>{numbering}</Cell>
								<Cell singleLine>
									<strong>B</strong>
									<em>I</em>
								</Cell>
							</Row>
						)}
					/>
				</TableTree>
				<div css={performanceTweakContainerStyles}>
					<div css={styles.controls}>
						<Label htmlFor="select">Tree children per item</Label>
						<div
							style={{
								// eslint-disable-next-line @atlaskit/ui-styling-standard/enforce-style-prop -- Ignored via go/DSP-18766
								width: '90px',
								margin: `0 ${token('space.250')} 0 10px`,
							}}
						>
							<Select
								inputId="select"
								aria-describedby="select-hint"
								menuPosition="fixed"
								options={childCountOptions}
								onChange={this.handleItemsCountChange as any}
								value={this.state.selectedChildCountOption}
							/>
							<div id="select-hint">Choose the number of children per item.</div>
						</div>
						<div>
							Items loaded total: <strong>{this.state.totalCount}</strong>
						</div>
					</div>
				</div>
			</div>
		);
	}
}
