import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingPopupSelectTabOutExample from '../102-testing-popup-select-tab-out';

export const TestingPopupSelectTabOut: WorkbenchExample<typeof TestingPopupSelectTabOutExample> =
	wb(TestingPopupSelectTabOutExample);
