import { wb, type WorkbenchExample } from '@atlassian/workbench';

import FlagKeyboardDismissWithLayersExample from '../23-flag-keyboard-dismiss-with-layers';

export const FlagKeyboardDismissWithLayers: WorkbenchExample<
	typeof FlagKeyboardDismissWithLayersExample
> = wb(FlagKeyboardDismissWithLayersExample);
