import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingFocusReturnTimingExample from '../111-testing-focus-return-timing';

export const TestingFocusReturnTiming: WorkbenchExample<typeof TestingFocusReturnTimingExample> =
	wb(TestingFocusReturnTimingExample);
