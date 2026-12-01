import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingDialogInitialFocusExample from '../181-testing-dialog-initial-focus';

export const TestingDialogInitialFocus: WorkbenchExample<typeof TestingDialogInitialFocusExample> =
	wb(TestingDialogInitialFocusExample);
