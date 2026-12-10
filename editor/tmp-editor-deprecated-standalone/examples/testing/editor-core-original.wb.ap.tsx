import { wb, type WorkbenchExample } from '@atlassian/workbench';

import Example from '../2-editor-core-original';

export const EditorCoreOriginal: WorkbenchExample<typeof Example> = wb(Example);
