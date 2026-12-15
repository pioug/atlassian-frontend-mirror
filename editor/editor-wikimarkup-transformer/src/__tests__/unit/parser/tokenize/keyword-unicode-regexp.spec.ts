import { describeUnicodeFlagParity } from '../../_unicode-regexp-helpers';

describeUnicodeFlagParity('keyword tokenizer patterns with the unicode flag', [
	{
		regex: /^\{adf/iu,
		matching: '{adf',
		samples: ['{adf', 'adf'],
	},
	{
		regex: /^\{anchor/iu,
		matching: '{ANCHORna',
		samples: ['{ANCHORna', 'anchor'],
	},
	{
		regex: /^\{code/iu,
		matching: '{code',
		samples: ['{code', 'code'],
	},
	{
		regex: /^\{quote/iu,
		matching: '{QUOTE',
		samples: ['{QUOTE', 'quote'],
	},
	{
		regex: /^\{noformat/iu,
		matching: '{NOFORMAT^',
		samples: ['{NOFORMAT^', 'noformat'],
	},
	{
		regex: /^\{panel/iu,
		matching: '{PANEL',
		samples: ['{PANEL', 'panel'],
	},
	{
		regex: /^\{color/u,
		matching: '{color',
		samples: ['{color', 'color'],
	},
	{
		regex: /^bq\./u,
		matching: 'bq...',
		samples: ['bq...', 'qbq'],
	},
	{
		regex: /^h[1-6]\./u,
		matching: null,
		samples: ['H]H^'],
	},
	{
		regex: /^-{4,5}(\s|$)/u,
		matching: '----',
		samples: ['----', '---'],
	},
	{
		regex: /^-{3}\s/u,
		matching: '--- {',
		samples: ['--- {', '---'],
	},
	{
		regex: /^-{2}\s/u,
		matching: '-- ',
		samples: ['-- ', '---'],
	},
	{
		regex: /^\|{1,2}/u,
		matching: '|',
		samples: ['|', ',}-2||'],
	},
	{
		regex: /^([*#]{1,20}|-) /u,
		matching: '# [,',
		samples: ['# [,', '{,( [|*'],
	},
]);
