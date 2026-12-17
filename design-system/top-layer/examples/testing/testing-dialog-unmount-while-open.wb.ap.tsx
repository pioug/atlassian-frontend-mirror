import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingDialogUnmountWhileOpenExample from '../187-testing-dialog-unmount-while-open';

export const TestingDialogUnmountWhileOpen: WorkbenchExample<
	typeof TestingDialogUnmountWhileOpenExample
> = wb(TestingDialogUnmountWhileOpenExample);
