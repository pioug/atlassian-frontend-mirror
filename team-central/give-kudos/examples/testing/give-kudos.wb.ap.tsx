import { wb, type WorkbenchExample } from '@atlassian/workbench';

import GiveKudosLauncherExample from '../01-giveKudosLauncher';
import GiveKudosLauncherMockEventsExample from '../GiveKudosLauncherMockEvents.example';

export const GiveKudosLauncher: WorkbenchExample<typeof GiveKudosLauncherExample> =
	wb(GiveKudosLauncherExample);

export const GiveKudosLauncherMockEvents: WorkbenchExample<
	typeof GiveKudosLauncherMockEventsExample
> = wb(GiveKudosLauncherMockEventsExample);
