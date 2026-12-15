import { describeUnicodeFlagParity } from './_unicode-regexp-helpers';

describeUnicodeFlagParity('media pattern with the unicode flag', [
	{
		regex: /!\[([^\]]*)\]\(([^)]*?)\s*(?:"([^")]*)"\s*)?\)/gu,
		matching: '![]()',
		samples: ['![]()', '!a[wo](>jo5"9w")'],
	},
]);
