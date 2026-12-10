import React from 'react';

import { render } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import type { HydratedSite } from '../../../../ui/jql-editor/types';
import { SiteNode } from './site-node';

const SITE_ID = 'site-1';

let mockHydratedSite: HydratedSite | undefined;
const mockHydrateArgs: { fieldName: string; id: string }[] = [];

jest.mock('../../../../state', () => ({
	...jest.requireActual('../../../../state'),
	useHydratedSite: (args: { fieldName: string; id: string }) => {
		mockHydrateArgs.push(args);
		return [mockHydratedSite, undefined];
	},
}));

describe('SiteNode', () => {
	const renderSiteNode = ({
		name = 'FrontEnd Test',
		error = false,
		selected = false,
	}: {
		error?: boolean;
		name?: string;
		selected?: boolean;
	}) =>
		render(
			<IntlProvider locale="en">
				<SiteNode id={SITE_ID} fieldName="site" name={name} error={error} selected={selected} />
			</IntlProvider>,
		);

	beforeEach(() => {
		mockHydrateArgs.length = 0;
		mockHydratedSite = {
			id: SITE_ID,
			name: 'FrontEnd Test',
			type: 'site',
		};
	});

	it('is accessible', async () => {
		const { getByText } = renderSiteNode({});
		await expect(getByText('FrontEnd Test')).toBeAccessible();
	});

	it('displays the site name', () => {
		const { getByText } = renderSiteNode({ name: 'Original site label' });
		expect(getByText('FrontEnd Test')).toBeVisible();
	});

	it('looks the hydrated value up by the node id and field name', () => {
		renderSiteNode({});
		expect(mockHydrateArgs[0]).toEqual({ id: SITE_ID, fieldName: 'site' });
	});

	it('displays the site icon', () => {
		const { getByTestId } = renderSiteNode({});
		expect(getByTestId('jql-editor-site-node-icon')).toBeVisible();
	});

	it('uses the attribute name before hydration resolves', () => {
		mockHydratedSite = undefined;

		const { getByText } = renderSiteNode({ name: 'Original site label' });
		expect(getByText('Original site label')).toBeVisible();
	});
});
