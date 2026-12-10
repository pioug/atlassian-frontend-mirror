import { wb, type WorkbenchExample } from '@atlassian/workbench';

import ToolbarButtonExample from '../toolbar-button';

export const ToolbarButton: WorkbenchExample<typeof ToolbarButtonExample> =
	wb(ToolbarButtonExample);
