import React from 'react';

import Button from '@atlaskit/button/default/button';
import { cssMap } from '@atlaskit/css';
import { DropdownItem } from '@atlaskit/dropdown-menu/dropdown-item';
import { DropdownItemGroup } from '@atlaskit/dropdown-menu/dropdown-item-group';
import { DropdownMenu } from '@atlaskit/dropdown-menu/dropdown-menu';
import { Box } from '@atlaskit/primitives/compiled/box';

const styles = cssMap({
	container: {
		width: '300px',
		maxWidth: '100%',
	},
});

const FullWidthContained = (): React.JSX.Element => {
	return (
		<Box xcss={styles.container}>
			<DropdownMenu<HTMLButtonElement>
				shouldFitContainer
				shouldRenderToParent
				trigger={({ triggerRef, ...triggerProps }) => (
					<Button ref={triggerRef} {...triggerProps} shouldFitContainer>
						Page actions
					</Button>
				)}
			>
				<DropdownItemGroup>
					<DropdownItem>Edit</DropdownItem>
					<DropdownItem>Share</DropdownItem>
					<DropdownItem>Move</DropdownItem>
					<DropdownItem>Clone</DropdownItem>
					<DropdownItem>Delete</DropdownItem>
					<DropdownItem>Report</DropdownItem>
				</DropdownItemGroup>
			</DropdownMenu>
		</Box>
	);
};

export default FullWidthContained;
