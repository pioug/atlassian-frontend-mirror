import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('serializer and util patterns with the unicode flag', [
	{
		regex: /(\n[ \t]*){2,}$/u,
		matching: '\n\n',
		samples: ['\n\n', '$t)$*T'],
	},
	{
		regex: /(^|\n)$/u,
		matching: '\n',
		samples: ['\n', 'n(N'],
	},
	{
		regex: /\s+$/u,
		matching: ' ',
		samples: [' ', '   .'],
	},
	{
		regex: /[^\S\n]+$/u,
		matching: ' ',
		samples: [' ', '     0'],
	},
	{
		regex: /\n[ \t]+\n$/u,
		matching: '\n \n',
		samples: ['\n \n', ']N[]]'],
	},
	{
		regex: /[`*_~&<>]/gu,
		matching: '`',
		samples: ['`', '][]'],
	},
]);
