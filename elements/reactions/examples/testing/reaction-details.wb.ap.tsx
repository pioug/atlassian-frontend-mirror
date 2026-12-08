import { wb, type WorkbenchExample } from '@atlassian/workbench';

import ReactionDetailsExample from '../09-reaction-details';

export const ReactionDetails: WorkbenchExample<typeof ReactionDetailsExample> =
	wb(ReactionDetailsExample);
