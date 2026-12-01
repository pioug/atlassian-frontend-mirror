import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingPopupSelectCompactExample from '../101-testing-popup-select-compact';

export const TestingPopupSelectCompact: WorkbenchExample<typeof TestingPopupSelectCompactExample> =
	wb(TestingPopupSelectCompactExample);
