import { wb, type WorkbenchExample } from '@atlassian/workbench';

import FlagManagerAnchorExample from '../15-flag-manager-anchor';

export const FlagManagerAnchor: WorkbenchExample<typeof FlagManagerAnchorExample> =
	wb(FlagManagerAnchorExample);
