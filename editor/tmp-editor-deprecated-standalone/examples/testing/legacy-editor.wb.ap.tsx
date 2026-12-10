import { wb, type WorkbenchExample } from '@atlassian/workbench';

import Example from '../1-legacy-editor';

export const LegacyEditor: WorkbenchExample<typeof Example> = wb(Example);
