import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingDialogCancelledTabExample from '../184-testing-dialog-cancelled-tab';

export const TestingDialogCancelledTab: WorkbenchExample<typeof TestingDialogCancelledTabExample> =
	wb(TestingDialogCancelledTabExample);
