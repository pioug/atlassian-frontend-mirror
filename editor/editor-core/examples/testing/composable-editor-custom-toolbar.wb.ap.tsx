import { wb, type WorkbenchExample } from '@atlassian/workbench';

// The custom toolbar demo moved into the chromeless tutorial. This wrapper keeps the old route ID working.
import { default as Example } from '../1-chromeless-editor-component-composable';

export const ComposableEditorCustomToolbar: WorkbenchExample<typeof Example> = wb(Example);
