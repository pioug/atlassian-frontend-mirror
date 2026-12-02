import type { ReactNode } from 'react';

import type { EditorView } from '@atlaskit/editor-prosemirror/view';

import type { TablePluginOptions } from '../../tablePluginType';
import type { PluginInjectionAPI } from '../../types';
import type { ConfirmDialogStore } from '../ConfirmDialog/confirm-dialog-store';

export type TableToolbarParams = {
	api: PluginInjectionAPI | undefined | null;
	confirmDialogStore: ConfirmDialogStore;
	getEditorView: () => EditorView | null;
	isTableFixedColumnWidthsOptionEnabled: boolean;
	options?: TablePluginOptions;
	shouldUseIncreasedScalingPercent: boolean;
};

export type Children = { children?: ReactNode };
export type ParamsProps = { params: TableToolbarParams };
