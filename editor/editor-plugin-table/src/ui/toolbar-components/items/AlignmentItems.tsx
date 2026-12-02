import React, { useCallback } from 'react';

import { useEditorToolbar } from '@atlaskit/editor-common/toolbar/context';
import type { EditorView } from '@atlaskit/editor-prosemirror/view';
import { ToolbarDropdownItem } from '@atlaskit/editor-toolbar/toolbar-dropdown-item';

import type { ParamsProps } from '../types';
import { runCommand } from '../utils';
import { AlignmentIcon } from './AlignmentIcon';
import { useAlignmentButtons } from './useAlignmentButtons';
import type { AlignmentButton } from './useAlignmentButtons';

const AlignmentItem = ({
	button,
	editorView,
}: {
	button: AlignmentButton;
	editorView: EditorView | null;
}) => {
	const onClick = useCallback(() => runCommand(editorView, button.onClick), [editorView, button]);
	return (
		<ToolbarDropdownItem
			role="menuitemradio"
			elemBefore={<AlignmentIcon value={button.value} />}
			isSelected={button.selected}
			isDisabled={button.disabled}
			onClick={onClick}
		>
			{button.title}
		</ToolbarDropdownItem>
	);
};

/** Both alignment items, so the alignment buttons are computed once per render. */
export const AlignmentItems = ({ params }: ParamsProps): React.JSX.Element => {
	const { editorView } = useEditorToolbar();
	const buttons = useAlignmentButtons(params);
	return (
		<>
			{buttons.map((button) => (
				<AlignmentItem key={button.id} button={button} editorView={editorView} />
			))}
		</>
	);
};
