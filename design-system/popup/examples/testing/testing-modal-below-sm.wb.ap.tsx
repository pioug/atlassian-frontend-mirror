import { wb, type WorkbenchExample } from '@atlassian/workbench';

import TestingModalBelowSmExample from '../96-testing-modal-below-sm';

export const TestingModalBelowSm: WorkbenchExample<typeof TestingModalBelowSmExample> = wb(
	TestingModalBelowSmExample,
);
