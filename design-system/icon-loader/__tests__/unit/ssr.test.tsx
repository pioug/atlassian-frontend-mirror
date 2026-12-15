import React from 'react';

import { doesHydrateWithSsr } from '@atlassian/ssr-tests/ssr-tests';

import { LoadableIcon } from '../../src/entry-points/loadable-icon';

test.each(['work-item', 'ai-bot'])(
	'loadable icons SSR and hydrate without a mismatch: %s',
	async (name) => {
		expect(await doesHydrateWithSsr(<LoadableIcon name={name} label="" />)).toBe(true);
	},
);
