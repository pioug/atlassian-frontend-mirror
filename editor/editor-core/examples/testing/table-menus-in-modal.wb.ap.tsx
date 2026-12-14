import { wb, type WorkbenchExample } from '@atlassian/workbench';

import Example from '../999-table-menus-in-modal';

export const TableMenusInModal: WorkbenchExample<typeof Example> = wb(Example);
