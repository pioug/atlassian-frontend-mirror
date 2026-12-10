import React from 'react';

import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import type { HydratedUnit } from '../../../../ui/jql-editor/types';
import { UnitNode } from './unit-node';

const UNIT_ID = '4ec31574-b6c1-42cb-b6ff-f110a95e8e77';

let mockHydratedUnit: HydratedUnit | undefined;
const mockHydrateArgs: { fieldName: string; id: string }[] = [];

jest.mock('../../../../state', () => ({
	...jest.requireActual('../../../../state'),
	useHydratedUnit: (args: { fieldName: string; id: string }) => {
		mockHydrateArgs.push(args);
		return [mockHydratedUnit, undefined];
	},
}));

describe('UnitNode', () => {
	const renderUnitNode = ({
		name = 'Engineering',
		error = false,
		selected = false,
	}: {
		error?: boolean;
		name?: string;
		selected?: boolean;
	}) =>
		render(
			<IntlProvider locale="en">
				<UnitNode id={UNIT_ID} fieldName="unit" name={name} error={error} selected={selected} />
			</IntlProvider>,
		);

	beforeEach(() => {
		mockHydrateArgs.length = 0;
		mockHydratedUnit = {
			id: UNIT_ID,
			name: 'Engineering',
			type: 'unit',
		};
	});

	it('is accessible', async () => {
		const { getByText } = renderUnitNode({});
		await expect(getByText('Engineering')).toBeAccessible();
	});

	it('displays the unit name', () => {
		const { getByText } = renderUnitNode({ name: 'Platform' });
		expect(getByText('Engineering')).toBeVisible();
	});

	it('looks the hydrated value up by the node id and field name', () => {
		renderUnitNode({});
		expect(mockHydrateArgs[0]).toEqual({ id: UNIT_ID, fieldName: 'unit' });
	});

	it('displays the unit icon', () => {
		const { getByTestId } = renderUnitNode({});
		expect(getByTestId('jql-editor-unit-node-icon')).toBeVisible();
	});

	it('uses the attribute name before hydration resolves', () => {
		mockHydratedUnit = undefined;

		const { getByText } = renderUnitNode({ name: 'Platform' });
		expect(getByText('Platform')).toBeVisible();
	});
});
