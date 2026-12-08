import type { Identifier } from '@atlaskit/media-client/identifier';

import { isSameIdentifier } from './isSameIdentifier';

// TODO MS-1752 - current implementation makes viewer navigation to misbehave
// if passed a file with the same id (with different occurrenceKeys) or with the same dataURI twice.
// If this is changed to show each copy, navigation must also pass the shown copy's position to
// `onSelectedItemChange`. Confluence's Media Viewer comments rely on one entry per file or URL: for
// media other than the one the viewer opened on, they show the comments of its first copy.
export const getSelectedIndex = (items: Identifier[], selectedItem: Identifier): number => {
	return items.findIndex((item) => isSameIdentifier(item, selectedItem));
};
