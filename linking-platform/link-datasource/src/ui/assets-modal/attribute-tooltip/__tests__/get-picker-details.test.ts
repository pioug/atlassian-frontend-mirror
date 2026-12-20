import { createIntl } from 'react-intl';

import { getPickerDetails } from '../get-picker-details';
import { configuredTypeMessages, messages } from '../messages';

it('lets translations order the breadcrumb and isolates each name in mixed-direction text', () => {
	const intl = createIntl({
		locale: 'ar',
		messages: {
			[messages.directLocation.id]: '{attribute} ← {objectType}',
			[messages.nestedLocation.id]: '{attribute} ← {reference} ← {objectType}',
			// @ts-expect-error - TS18048 - Value may be undefined.
			[configuredTypeMessages.text.id]: 'نص',
		},
	});
	const column = {
		key: 'version',
		type: 'string' as const,
		title: 'Version 2',
		assetsAttributeType: 'text',
		sourceObjectTypes: [{ id: '10', name: 'منتج ١' }],
	};

	expect(getPickerDetails(column, intl)?.location).toBe(
		'\u2068Version 2\u2069 ← \u2068منتج ١\u2069',
	);
	expect(getPickerDetails(column, intl, { key: 'os', type: 'link', title: 'OS' })?.location).toBe(
		'\u2068Version 2\u2069 ← \u2068OS\u2069 ← \u2068منتج ١\u2069',
	);
});
