import { wb, type WorkbenchExample } from '@atlassian/workbench';

import FormInHostFormExample from '../testing-form-in-host-form';

export const TestingFormInHostForm: WorkbenchExample<typeof FormInHostFormExample> =
	wb(FormInHostFormExample);
