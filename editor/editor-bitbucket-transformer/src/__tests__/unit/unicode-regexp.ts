import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('serializer and util patterns with the unicode flag', [
	{
		regex: /(^|\n)$/u,
		matching: '\n',
		samples: ['\n', '$^)'],
	},
	{
		regex: /\s+$/u,
		matching: ' ',
		samples: [' ', '   0'],
	},
	{
		regex: /^(\s*)(.*?)(\s*)$/mu,
		matching: '^',
		samples: ['^'],
	},
	{
		regex: /^`/u,
		matching: '`',
		samples: ['`', '-`Z'],
	},
	{
		regex: /`$/u,
		matching: '`',
		samples: ['`', '-`Z'],
	},
	{
		regex: /^\s{4}/u,
		matching: '    ',
		samples: ['    ', ' Z   '],
	},
	{
		regex: /`+/gu,
		matching: '`',
		samples: ['`', '+++'],
	},
	{
		regex: /^[#-&(-*]/u,
		matching: '#',
		samples: ['#', '_(0'],
	},
	{
		regex: /^(\d+)\./u,
		matching: '1.',
		samples: ['1.', '2402_.'],
	},
	{
		regex: /\n$/u,
		matching: '\n',
		samples: ['\n', '$$N$N'],
	},
	{
		regex: /^@(.*?)$/u,
		matching: '@',
		samples: ['@', 'Z@.'],
	},
	{
		regex: /([^\/]+)\.[^\/]+$/u,
		matching: ' .L',
		samples: [' .L', 'hC0v'],
	},
	{
		regex: /[`*\\+_()\[\]{}]/gu,
		matching: '[',
		samples: ['['],
	},
	{
		regex: /[|]/gu,
		matching: '|',
		samples: ['|', ']]['],
	},
	{
		regex: /&/gu,
		matching: '&',
		samples: ['&'],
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
		regex: /"/gu,
		matching: '"',
		samples: ['"'],
	},
	{
		regex: /'/gu,
		matching: "'",
		samples: ["'"],
	},
	{
		regex: /\*/gu,
		matching: '*',
		samples: ['*'],
	},
	{
		regex: /_/gu,
		matching: '_',
		samples: ['_'],
	},
	{
		regex: /`/gu,
		matching: '`',
		samples: ['`'],
	},
	{
		regex: /~/gu,
		matching: '~',
		samples: ['~'],
	},
	{
		regex: /\|/gu,
		matching: '|',
		samples: ['|'],
	},
	{
		regex: /\{/gu,
		matching: '{',
		samples: ['{'],
	},
	{
		regex: /\}/gu,
		matching: '}',
		samples: ['}'],
	},
	{
		regex: /\[/gu,
		matching: '[',
		samples: ['['],
	},
	{
		regex: /\]/gu,
		matching: ']',
		samples: [']'],
	},
	{
		regex: /\(/gu,
		matching: '(',
		samples: ['('],
	},
	{
		regex: /\)/gu,
		matching: ')',
		samples: [')'],
	},
	{
		regex: /!/gu,
		matching: '!',
		samples: ['!'],
	},
	{
		regex: /&gt;/gu,
		matching: '&gt;',
		samples: ['&gt;', '&.t;'],
	},
	{
		regex: /&lt;/gu,
		matching: '&lt;',
		samples: ['&lt;', '&lZ;'],
	},
	{
		regex: /&quot;/gu,
		matching: '&quot;',
		samples: ['&quot;', 'quot'],
	},
	{
		regex: /&#39;/gu,
		matching: '&#39;',
		samples: ['&#39;', '&#3 ;'],
	},
	{
		regex: /&#42;/gu,
		matching: '&#42;',
		samples: ['&#42;', '&#42Z;'],
	},
	{
		regex: /&#95;/gu,
		matching: '&#95;',
		samples: ['&#95;', '&#9a5;'],
	},
	{
		regex: /&#96;/gu,
		matching: '&#96;',
		samples: ['&#96;', '&#b6;'],
	},
	{
		regex: /&#126;/gu,
		matching: '&#126;',
		samples: ['&#126;', '126'],
	},
	{
		regex: /&#124;/gu,
		matching: '&#124;',
		samples: ['&#124;', '124'],
	},
	{
		regex: /&#123;/gu,
		matching: '&#123;',
		samples: ['&#123;', '123'],
	},
	{
		regex: /&#125;/gu,
		matching: '&#125;',
		samples: ['&#125;', '125'],
	},
	{
		regex: /&#91;/gu,
		matching: '&#91;',
		samples: ['&#91;', '&#-91;'],
	},
	{
		regex: /&#93;/gu,
		matching: '&#93;',
		samples: ['&#93;', '&#93Z'],
	},
	{
		regex: /&#40;/gu,
		matching: '&#40;',
		samples: ['&#40;', '&#b0;'],
	},
	{
		regex: /&#41;/gu,
		matching: '&#41;',
		samples: ['&#41;', '&#41a;'],
	},
	{
		regex: /&#33;/gu,
		matching: '&#33;',
		samples: ['&#33;', '&Z#33;'],
	},
	{
		regex: /&amp;/gu,
		matching: '&amp;',
		samples: ['&amp;', 'amp'],
	},
	{
		regex: /\*\*([^*]+)\*\*/gu,
		matching: '**$**',
		samples: ['**$**', 'Z*#Y&|O**'],
	},
	{
		regex: /_([^_]+)_/gu,
		matching: '_Q_',
		samples: ['_Q_', '_hb'],
	},
	{
		regex: /~~([^~]+)~~/gu,
		matching: '~~I~~',
		samples: ['~~I~~', '~Z~Y:pS~~'],
	},
	{
		regex: /`([^`]+)`/gu,
		matching: '`4`',
		samples: ['`4`', '`4 '],
	},
	{
		regex: /\u200c|↵/gu,
		matching: null,
		samples: ['u200c'],
	},
]);
