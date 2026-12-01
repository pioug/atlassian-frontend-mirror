import { type WorkbenchExample, wb } from '@atlassian/workbench';

import PanelReplacementExample from '../page-layout-panel-replacement';

export const PageLayoutPanelReplacement: WorkbenchExample<typeof PanelReplacementExample> =
	wb(PanelReplacementExample);
