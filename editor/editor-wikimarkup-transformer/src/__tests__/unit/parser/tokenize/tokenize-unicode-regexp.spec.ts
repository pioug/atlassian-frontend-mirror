import { describeUnicodeFlagParity } from '../../_unicode-regexp-helpers';

describeUnicodeFlagParity('tokenizer patterns with the unicode flag', [
	{
		regex: /^bq\.(.*)/u,
		matching: 'bq.',
		samples: ['bq.', 'bq_.'],
	},
	{
		regex: /^\s+|\s+$/gu,
		matching: ' ',
		samples: [' ', 'Z   Z', 'Z  _'],
	},
	{
		regex: /[a-zA-Z0-9]|[^\u0000-\u007F]/u,
		matching: 'a',
		samples: ['a', '||^'],
		testOnly: true,
	},
	{
		regex: /\s/u,
		matching: ' ',
		samples: [' '],
	},
	{
		regex: /^\\{2}(?!\S*\\)/u,
		matching: '\\\\',
		samples: ['\\\\', '\\\\\\'],
	},
	{
		regex: /^h([1-6])\.(.*)/u,
		matching: 'h4.',
		samples: ['h4.', 'h1Z;'],
	},
	{
		regex: /(#icft=)([A-Z][A-Z]+-[0-9]+)/u,
		matching: '#icft=ER-9',
		samples: ['#icft=ER-9', 'icft'],
	},
	{
		regex: /\s|\(|\)|!|\.|,|\/|:/u,
		matching: ' ',
		samples: [' ', '|||'],
	},
	{
		regex: /[.,>)\];}"'!]*$/u,
		matching: '[',
		samples: ['['],
	},
	{
		regex: /^\[([^\[\]\n]+)\]/u,
		matching: '[7]',
		samples: ['[7]', '0[R-]-'],
	},
	{
		regex: /^mailto:/u,
		matching: 'mailto:',
		samples: ['mailto:', 'mailto'],
	},
	{
		regex: /^[ \t]*\r?\n/u,
		matching: '\n',
		samples: ['\n', '  _', '  Z'],
	},
	{
		regex: /^-{4,5}/u,
		matching: '----',
		samples: ['----', '---'],
	},
	{
		regex: /^-{4,}(\s|$)/u,
		matching: '----',
		samples: ['----', '---'],
	},
	{
		regex: /^-{4,5}(\s|$)/u,
		matching: '----',
		samples: ['----', '---'],
	},
	{
		regex: /^([ \t]*)([|]+)([ \t]*)/u,
		matching: '|',
		samples: ['|', ' -|'],
	},
	{
		regex: /^ *([*\-#]{1,20}) /u,
		matching: '- ',
		samples: ['- ', '    --a--*#--*-# '],
	},
	{
		regex: /^\{(color)(?::([^{\n}]*))?\}/iu,
		matching: '{coloR}',
		samples: ['{coloR}', 'color'],
	},
	{
		regex: /^\{(code)(?::([^{\n}]*))?\}/iu,
		matching: '{code}',
		samples: ['{code}', 'code'],
	},
	{
		regex: /^\{(adf)(?::([^{\n}]*))?\}/iu,
		matching: '{aDf}',
		samples: ['{aDf}', 'adf'],
	},
	{
		regex: /^\{(quote)(?::([^{\n}]*))?\}/iu,
		matching: '{QuOTe}',
		samples: ['{QuOTe}', 'quote'],
	},
	{
		regex: /^\{(panel)(?::([^{\n}]*))?\}/iu,
		matching: '{PaneL}',
		samples: ['{PaneL}', 'panel'],
	},
	{
		regex: /^\{(anchor)(?::([^{\n}]*))?\}/iu,
		matching: '{ANchoR}',
		samples: ['{ANchoR}', 'anchor'],
	},
	{
		regex: /^\{(noformat)(?::([^{\n}]*))?\}/iu,
		matching: '{NOforMat}',
		samples: ['{NOforMat}', 'noformat'],
	},
	{
		regex: /\{quote\}/u,
		matching: '{quote}',
		samples: ['{quote}', 'quote'],
	},
	{
		regex: /\{noformat\}/u,
		matching: '{noformat}',
		samples: ['{noformat}', 'noformat'],
	},
	{
		regex: /^$|[^A-Za-z0-9]/u,
		matching: '^',
		samples: ['^', 'za9'],
		testOnly: true,
	},
]);
