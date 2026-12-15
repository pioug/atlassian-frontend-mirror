import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('encoder, builder and parser util patterns with the unicode flag', [
	{
		regex: /^\s*$/u,
		matching: ' ',
		samples: [' ', '   -'],
	},
	{
		regex: /^\s*/u,
		matching: '^',
		samples: ['^'],
	},
	{
		regex: /\s*$/u,
		matching: ' ',
		samples: [' '],
	},
	{
		regex: /\0/gu,
		matching: null,
		samples: ['000'],
	},
	{
		regex: /#$/u,
		matching: '#',
		samples: ['#', ' #b'],
	},
	{
		regex: /\|\|/u,
		matching: '||',
		samples: ['||', '|a|'],
	},
	{
		regex: /^"(.+)"$/u,
		matching: '"A"',
		samples: ['"A"', '"25N"_'],
	},
	{
		regex: /^#?([a-f\d])([a-f\d])([a-f\d])$/iu,
		matching: 'a02',
		samples: ['a02', '3.9'],
	},
	{
		regex: /^#?([a-f\d]{2})([a-f\d]{2})([a-f\d]{2})$/iu,
		matching: '2ea465',
		samples: ['2ea465', ' #e5bcae-'],
	},
	{
		regex: /^#?rgb\((\d+),\s*(\d+),\s*(\d+)\)$/u,
		matching: '#rgb(5,6,0)',
		samples: ['#rgb(5,6,0)', 'rgb'],
	},
	{
		regex: /^#?rgb\((\d+)%,\s*(\d+)%,\s*(\d+)%\)$/u,
		matching: '#rgb(5%,6%,0%)',
		samples: ['#rgb(5%,6%,0%)', 'rgb'],
	},
	{
		regex: /^\d$/u,
		matching: '0',
		samples: ['0', 'a9 '],
	},
	{
		regex:
			/(\[~)|(\{adf)|(\{anchor)|(\{code)|(\{quote)|(\{noformat)|(\{panel)|(\{color)|(\{loremipsum)/gu,
		matching: '[~',
		samples: ['[~', 'adf'],
	},
	{
		regex: /(![^ !]+)(!)/gu,
		matching: '!V!',
		samples: ['!V!', 'ZV!'],
	},
	{
		regex: /(\[\^[^ ]+)(\])/gu,
		matching: '[^T]',
		samples: ['[^T]', '[^ha'],
	},
]);
