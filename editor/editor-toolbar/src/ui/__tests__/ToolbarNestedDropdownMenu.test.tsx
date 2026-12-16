import React from 'react';

import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';
import { failGate } from '@atlassian/feature-flags-test-utils/mock-gates';
import { screen } from '@atlassian/testing-library/screen';
import { render, waitFor } from '@atlassian/testing-library/testing-library/react';

import { ToolbarDropdownItem } from '../ToolbarDropdownItem';
import { ToolbarNestedDropdownMenu } from '../ToolbarNestedDropdownMenu';

const mockCloseMenu = jest.fn();
jest.mock('../ToolbarDropdownMenuContext', () => ({
	useToolbarDropdownMenu: () => ({ closeMenu: mockCloseMenu }),
}));

const emptyRect = new DOMRect(0, 0, 0, 0);

// Places the trigger so that it has this much room on each side of it in the test viewport.
const mockRoomBesideTrigger = ({ left, right }: { left: number; right: number }) => {
	const viewportWidth = document.documentElement.clientWidth;
	jest.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function (
		this: HTMLElement,
	) {
		return this.getAttribute('data-testid') === 'trigger'
			? new DOMRect(left, 100, viewportWidth - right - left, 32)
			: emptyRect;
	});
};

const STAY_IN_VIEWPORT_EXPERIMENT = 'confluence_host_assistant_embed_fast_follows';

const renderOpenSubmenu = () =>
	render(
		<div role="menu">
			<ToolbarNestedDropdownMenu
				isOpen
				elemBefore={null}
				elemAfter={null}
				text="Change tone"
				testId="trigger"
				dropdownTestId="submenu"
			>
				<ToolbarDropdownItem>More professional</ToolbarDropdownItem>
			</ToolbarNestedDropdownMenu>
		</div>,
	);

// The popup takes a new placement a tick after it is asked for.
const expectSubmenuPlacement = async (placement: string) => {
	const submenu = await screen.findByTestId('submenu--content');
	await waitFor(() => expect(submenu).toHaveAttribute('data-placement', placement));
};

describe('ToolbarNestedDropdownMenu placement', () => {
	beforeEach(() => {
		failGate('platform-dst-top-layer');
	});

	afterEach(() => {
		jest.restoreAllMocks();
	});

	it('opens beside the trigger when there is room on its right', async () => {
		mockRoomBesideTrigger({ left: 100, right: 300 });
		mockExpEnabled(STAY_IN_VIEWPORT_EXPERIMENT);
		renderOpenSubmenu();

		await expectSubmenuPlacement('right-start');
	});

	it('opens beside the trigger when there is room only on its left', async () => {
		mockRoomBesideTrigger({ left: 300, right: 100 });
		mockExpEnabled(STAY_IN_VIEWPORT_EXPERIMENT);
		renderOpenSubmenu();

		await expectSubmenuPlacement('right-start');
	});

	it('opens below the trigger when neither side has room', async () => {
		mockRoomBesideTrigger({ left: 200, right: 150 });
		mockExpEnabled(STAY_IN_VIEWPORT_EXPERIMENT);
		renderOpenSubmenu();

		await expectSubmenuPlacement('bottom-start');
	});

	it('opens beside the trigger with the experiment off, even with no room', async () => {
		mockRoomBesideTrigger({ left: 200, right: 150 });
		mockExpDisabled(STAY_IN_VIEWPORT_EXPERIMENT);
		renderOpenSubmenu();

		await expectSubmenuPlacement('right-start');
	});
});
