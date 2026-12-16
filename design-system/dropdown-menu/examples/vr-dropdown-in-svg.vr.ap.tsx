import React from 'react';

import { cssMap } from '@atlaskit/css';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { Box } from '@atlaskit/primitives/compiled/box';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	page: {
		paddingBlock: token('space.400'),
		paddingInline: token('space.400'),
	},
	content: {
		paddingBlock: token('space.1000'),
		paddingInline: token('space.1000'),
	},
});

/**
 * A menu with its trigger inside an SVG `<foreignObject>`, drawn at three
 * quarters scale. This is how the Jira space creation wizard draws its
 * preview. The menu must open below its trigger, not in the corner of the
 * viewport.
 */
export default function VrDropdownInSvg(): React.JSX.Element {
	return (
		<Box xcss={styles.page}>
			<svg width="480" height="360" viewBox="0 0 640 480">
				<foreignObject x="0" y="0" width="640" height="480">
					<Box xcss={styles.content}>
						<DropdownMenu trigger="More" defaultOpen testId="menu">
							<DropdownItemGroup>
								<DropdownItem>Development</DropdownItem>
								<DropdownItem>Forms</DropdownItem>
								<DropdownItem>Docs</DropdownItem>
							</DropdownItemGroup>
						</DropdownMenu>
					</Box>
				</foreignObject>
			</svg>
		</Box>
	);
}
