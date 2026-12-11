import { wb, type WorkbenchExample } from '@atlassian/workbench';

import FlagOverModalCloseExample from '../testing-flag-over-modal-close';

export const TestingFlagOverModalClose: WorkbenchExample<typeof FlagOverModalCloseExample> =
	wb(FlagOverModalCloseExample);
