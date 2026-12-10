import { wb, type WorkbenchExample } from '@atlassian/workbench';

import { default as Example } from '../999-find-replace-in-modal';

export const FindReplaceInModal: WorkbenchExample<typeof Example> = wb(Example);
