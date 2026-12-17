import React, { useCallback, useState } from 'react';

import type { EditorProps } from '../src';
import { Editor } from '../src';

/**
 * Returns a ref for an element and a popups mount point. The mount point is a div at the
 * `<dialog>` root, as Jira's `usePortalTarget` makes on the top layer, or in `<body>`.
 */
export function useDialogMount(): [(node: HTMLDivElement | null) => void, HTMLElement | undefined] {
	const [mountPoint, setMountPoint] = useState<HTMLElement | undefined>();
	const ref = useCallback((node: HTMLDivElement | null) => {
		const parent = node?.closest('dialog') ?? node?.ownerDocument.body;
		if (!node || !parent) {
			return;
		}
		const mount = node.ownerDocument.createElement('div');
		parent.appendChild(mount);
		setMountPoint(mount);
	}, []);
	return [ref, mountPoint];
}

/**
 * A comment editor with the inline selection toolbar. It mounts popups with `useDialogMount`.
 */
export function EditorWithDialogMount({
	allowTables,
	defaultValue,
	onEditorReady,
}: Pick<EditorProps, 'allowTables' | 'defaultValue' | 'onEditorReady'>): React.JSX.Element {
	const [ref, mountPoint] = useDialogMount();

	return (
		<div ref={ref}>
			{mountPoint && (
				<Editor
					appearance="comment"
					allowTables={allowTables}
					defaultValue={defaultValue}
					onEditorReady={onEditorReady}
					initialPluginConfiguration={{
						toolbarPlugin: {
							enableNewToolbarExperience: true,
							contextualFormattingEnabled: 'always-inline',
						},
					}}
					popupsMountPoint={mountPoint}
				/>
			)}
		</div>
	);
}
