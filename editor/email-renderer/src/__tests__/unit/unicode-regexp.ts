import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('email renderer patterns with the unicode flag', [
	{
		regex: /"/gu,
		matching: '"',
		samples: ['"'],
	},
	{
		regex: /</gu,
		matching: '<',
		samples: ['<'],
	},
	{
		regex: />/gu,
		matching: '>',
		samples: ['>'],
	},
	{
		regex: /\n/gu,
		matching: '\n',
		samples: ['\n', 'nNN'],
	},
]);
