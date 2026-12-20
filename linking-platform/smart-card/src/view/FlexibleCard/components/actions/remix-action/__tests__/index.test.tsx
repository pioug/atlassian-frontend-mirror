import '@atlaskit/link-test-helpers/jest';
import React from 'react';

import { IntlProvider } from 'react-intl';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';
import { userEvent } from '@atlassian/testing-library/user-event';

import mockContext from '../../../../../../__fixtures__/flexible-ui-data-context';
import { InternalActionName, SmartLinkStatus } from '../../../../../../constants';
import { FlexibleCardContext } from '../../../../../../state/flexible-ui-context';
import type {
	FlexibleUiDataContext,
	RemixActionData,
} from '../../../../../../state/flexible-ui-context/types';
import * as useInvokeClientAction from '../../../../../../state/hooks/use-invoke-client-action';
import RemixAction from '../index';

const mockOpenRemix = jest.fn();
const mockSupportsAppearance = jest.fn(() => true);
jest.mock('@atlaskit/link-provider/use-plugins', () => ({
	usePlugins: () => ({
		remix: {
			isAvailable: () => true,
			open: mockOpenRemix,
			supportsAppearance: mockSupportsAppearance,
		},
	}),
}));

const remixUrl = 'https://docs.google.com/spreadsheets/d/remix';
const remixAction: RemixActionData = {
	invokeAction: {
		actionSubjectId: 'remix',
		actionType: InternalActionName.RemixAction,
		definitionId: 'd1',
		display: 'block',
		extensionKey: 'google-object-provider',
		id: 'uid',
		resourceType: 'r1',
	},
	url: remixUrl,
};
const withRemixAction = (action: RemixActionData): FlexibleUiDataContext => ({
	...mockContext,
	actions: { ...mockContext.actions, [InternalActionName.RemixAction]: action },
});
const data = withRemixAction(remixAction);

const setup = (props?: Partial<React.ComponentProps<typeof RemixAction>>) =>
	render(
		<FlexibleCardContext.Provider value={{ data, status: SmartLinkStatus.Resolved }}>
			<IntlProvider locale="en">
				<RemixAction {...props} />
			</IntlProvider>
		</FlexibleCardContext.Provider>,
	);

describe('RemixAction', () => {
	afterEach(() => {
		jest.clearAllMocks();
	});

	it('renders the Remix action', () => {
		setup();

		expect(screen.getByRole('button', { name: 'Remix' })).toBeInTheDocument();
	});

	it('opens Remix through invokeAction without prompt analytics data', async () => {
		const invoke = jest.fn(({ actionFn }) => actionFn());
		jest.spyOn(useInvokeClientAction, 'default').mockReturnValue(invoke);
		const onClick = jest.fn();

		setup({ onClick });
		await userEvent.setup().click(screen.getByRole('button', { name: 'Remix' }));

		expect(mockOpenRemix).toHaveBeenCalledWith({ url: remixUrl });
		expect(mockSupportsAppearance).not.toHaveBeenCalled();
		expect(onClick).toHaveBeenCalledTimes(1);
		expect(invoke).toHaveBeenCalledWith({
			actionFn: expect.any(Function),
			actionSubjectId: 'remix',
			actionType: InternalActionName.RemixAction,
			definitionId: 'd1',
			display: 'block',
			extensionKey: 'google-object-provider',
			id: 'uid',
			resourceType: 'r1',
		});
		// @ts-expect-error - TS2532 - Object is possibly undefined.
		expect(invoke.mock.calls[0][0]).not.toHaveProperty('prompt');
	});

	it('passes the Block card element to the host even when the action is outside the card', async () => {
		const invoke = jest.fn(({ actionFn }) => actionFn());
		jest.spyOn(useInvokeClientAction, 'default').mockReturnValue(invoke);
		const containerRef = React.createRef<HTMLDivElement>();
		const anchoredData = withRemixAction({ ...remixAction, anchorToCard: true });
		render(
			<FlexibleCardContext.Provider
				value={{ data: anchoredData, status: SmartLinkStatus.Resolved, containerRef }}
			>
				<div ref={containerRef} data-testid="block-card" />
				<IntlProvider locale="en">
					<div role="menu">
						<RemixAction as="dropdown-item" />
					</div>
				</IntlProvider>
			</FlexibleCardContext.Provider>,
		);

		await userEvent.setup().click(screen.getByText('Remix'));

		expect(mockOpenRemix).toHaveBeenCalledWith({
			anchorElement: screen.getByTestId('block-card'),
			url: remixUrl,
		});
		expect(mockSupportsAppearance).not.toHaveBeenCalled();
	});

	it('does not render without Remix action data', () => {
		render(
			<FlexibleCardContext.Provider
				value={{
					data: {
						...mockContext,
						actions: { ...mockContext.actions, [InternalActionName.RemixAction]: undefined },
					},
					status: SmartLinkStatus.Resolved,
				}}
			>
				<IntlProvider locale="en">
					<RemixAction />
				</IntlProvider>
			</FlexibleCardContext.Provider>,
		);

		expect(screen.queryByRole('button', { name: 'Remix' })).not.toBeInTheDocument();
	});
});
