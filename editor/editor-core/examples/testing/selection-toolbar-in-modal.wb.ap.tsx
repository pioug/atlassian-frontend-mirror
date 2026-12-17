import { wb, type WorkbenchExample } from '@atlassian/workbench';

import { default as Example } from '../999-selection-toolbar-in-modal';

export const SelectionToolbarInModal: WorkbenchExample<typeof Example> = wb(Example);
