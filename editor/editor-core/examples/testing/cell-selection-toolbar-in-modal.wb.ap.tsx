import { wb, type WorkbenchExample } from '@atlassian/workbench';

import { default as Example } from '../999-cell-selection-toolbar-in-modal';

export const CellSelectionToolbarInModal: WorkbenchExample<typeof Example> = wb(Example);
