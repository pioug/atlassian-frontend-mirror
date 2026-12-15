import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('transformer and util patterns with the unicode flag', [
	{
		regex: /^#/u,
		matching: '#',
		samples: ['#', '_#Z'],
	},
	{
		regex: /<br><\/br>/gu,
		matching: '<br></br>',
		samples: ['<br></br>', '<br></bra'],
	},
	{
		regex: /<br>/gu,
		matching: '<br>',
		samples: ['<br>', '<b >'],
	},
	{
		regex: /<hr><\/hr>/gu,
		matching: '<hr></hr>',
		samples: ['<hr></hr>', '<hr></h->'],
	},
	{
		regex: /<hr>/gu,
		matching: '<hr>',
		samples: ['<hr>', '<hr9>'],
	},
	{
		regex: /&amp;/gu,
		matching: '&amp;',
		samples: ['&amp;', 'amp'],
	},
	{
		regex: / /gu,
		matching: ' ',
		samples: [' '],
	},
	{
		regex: /[!'()*]/gu,
		matching: '!',
		samples: ['!', '[0['],
	},
	{
		regex: /^\s*$/u,
		matching: ' ',
		samples: [' ', ' Z '],
	},
	{
		regex: /\r\n/gu,
		matching: '\r\n',
		samples: ['\r\n', 'rnRNnn.nRN'],
	},
]);
