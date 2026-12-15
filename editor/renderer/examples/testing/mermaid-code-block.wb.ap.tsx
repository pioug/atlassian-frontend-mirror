import { wb, type WorkbenchExample } from '@atlassian/workbench';

import Example from '../mermaid-code-block';

export const MermaidCodeBlock: WorkbenchExample<typeof Example> = wb(Example);
