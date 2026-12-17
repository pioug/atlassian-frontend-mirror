import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingUnmountWhileOpenExample from '../186-testing-unmount-while-open';

export const TestingUnmountWhileOpen: WorkbenchExample<typeof TestingUnmountWhileOpenExample> = wb(
	TestingUnmountWhileOpenExample,
);
