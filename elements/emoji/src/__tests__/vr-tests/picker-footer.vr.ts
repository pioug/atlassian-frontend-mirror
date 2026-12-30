import { snapshot } from '@af/visual-regression';

import { SpacedEmojiPickerFooters } from './picker-footer.fixture.vr.ap';

snapshot(SpacedEmojiPickerFooters, {
	description: 'Emoji picker footer uses shared spacing with email search enabled',
});
