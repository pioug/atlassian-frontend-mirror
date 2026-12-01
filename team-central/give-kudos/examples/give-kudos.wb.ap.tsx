import { wb, type WorkbenchExample } from '@atlassian/workbench';

import { default as GiveKudosLauncherExample } from './01-giveKudosLauncher';
import { default as GiveKudosLauncherMockEventsExample } from './GiveKudosLauncherMockEvents.example';
import { default as GiveKudosFormStubExample } from './mocks/GiveKudosFormStub';

export const GiveKudosLauncher: WorkbenchExample = wb(GiveKudosLauncherExample);

export const GiveKudosLauncherMockEvents: WorkbenchExample = wb(GiveKudosLauncherMockEventsExample);

/**
 * Same-origin stand-in for Team Central's give-kudos form. The mock-events example's iframe loads
 * it through `FORM_STUB_VIEWER_PATH` (`./mocks/mock-events.ts`), so keep the export name in sync.
 */
export const GiveKudosFormStub: WorkbenchExample = wb(GiveKudosFormStubExample);
