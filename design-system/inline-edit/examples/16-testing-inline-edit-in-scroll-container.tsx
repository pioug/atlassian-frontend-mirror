/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import { useState } from 'react';

import { cssMap, jsx } from '@atlaskit/css';
import InlineEditableTextfield from '@atlaskit/inline-edit/inline-editable-textfield';
import { token } from '@atlaskit/tokens';

const styles = cssMap({
	// Mirrors a table wrapper: the inline edit is the last content in a container that clips its
	// overflow, so anything painted outside the scrollable area is cut off. Like a table cell, the
	// container has inline padding, so the field does not touch its clipping edge. It has no block
	// padding, so the action buttons are the last thing in the scrollable area.
	scrollContainer: {
		overflow: 'auto',
		width: '300px',
		paddingInline: token('space.100'),
		borderColor: token('color.border'),
		borderStyle: 'solid',
		borderWidth: token('border.width'),
	},
});

const InlineEditInScrollContainerExample = (): JSX.Element => {
	const [editValue, setEditValue] = useState('Field value');

	return (
		<div css={styles.scrollContainer} data-testid="scroll-container">
			<InlineEditableTextfield
				testId="editable-text-field"
				defaultValue={editValue}
				inputLabel="Inline editable textfield"
				valueLabel={editValue}
				onConfirm={(value) => setEditValue(value)}
				placeholder="Enter text"
			/>
		</div>
	);
};
export default InlineEditInScrollContainerExample;
