import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingDialogScrollLockNestedExample from '../183-testing-dialog-scroll-lock-nested';

export const TestingDialogScrollLockNested: WorkbenchExample<
	typeof TestingDialogScrollLockNestedExample
> = wb(TestingDialogScrollLockNestedExample);
