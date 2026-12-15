import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('encode and parse patterns with the unicode flag', [
	{
		regex: /\s\/>/gu,
		matching: ' />',
		samples: [' />', ' /-'],
	},
	{
		regex: /\]\]>/gu,
		matching: ']]>',
		samples: [']]>', ']]Z>'],
	},
	{
		regex: /\w+$/u,
		matching: 'a',
		samples: ['a', 'ZRvLP '],
	},
]);
