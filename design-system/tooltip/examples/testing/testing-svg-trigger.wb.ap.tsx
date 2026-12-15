import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingSvgTriggerExample from '../testing-svg-trigger';

export const TestingSvgTrigger: WorkbenchExample<typeof TestingSvgTriggerExample> =
	wb(TestingSvgTriggerExample);
