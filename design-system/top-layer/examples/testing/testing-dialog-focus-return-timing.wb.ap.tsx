import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingDialogFocusReturnTimingExample from '../182-testing-dialog-focus-return-timing';

export const TestingDialogFocusReturnTiming: WorkbenchExample<
	typeof TestingDialogFocusReturnTimingExample
> = wb(TestingDialogFocusReturnTimingExample);
