import type { Mark } from '@atlaskit/editor-prosemirror/model';

import type { MarkdownSerializerState } from './serializer';

/* eslint-disable @typescript-eslint/method-signature-style -- ProseMirror serializer `nodes` map uses method signatures in type + implementation */
/**
 * Slack markdown does not have specific syntax for (sub|super)script, underline, text color.
 */
const unsupportedMarks = {
	subsup: {
		open: '',
		close: '',
	},
	underline: {
		open: '',
		close: '',
	},
	textColor: {
		open: '',
		close: '',
	},
	backgroundColor: {
		open: '',
		close: '',
	},
	typeAheadQuery: {
		open: '',
		close: '',
	},
	confluenceInlineComment: {
		open: '',
		close: '',
	},
	annotation: {
		open: '',
		close: '',
	},
	unsupportedMark: {
		open: '',
		close: '',
	},
};

export const marks: {
	annotation: {
		close: string;
		open: string;
	};
	backgroundColor: {
		close: string;
		open: string;
	};
	code: {
		close: string;
		escape: boolean;
		open: string;
	};
	confluenceInlineComment: {
		close: string;
		open: string;
	};
	em: {
		close: string;
		expelEnclosingWhitespace: boolean;
		mixable: boolean;
		open: string;
	};
	link: {
		close: string;
		open: (_state: MarkdownSerializerState, mark: Mark) => string;
	};
	strike: {
		close: string;
		expelEnclosingWhitespace: boolean;
		mixable: boolean;
		open: string;
	};
	strong: {
		close: string;
		expelEnclosingWhitespace: boolean;
		mixable: boolean;
		open: string;
	};
	subsup: {
		close: string;
		open: string;
	};
	textColor: {
		close: string;
		open: string;
	};
	typeAheadQuery: {
		close: string;
		open: string;
	};
	underline: {
		close: string;
		open: string;
	};
	unsupportedMark: {
		close: string;
		open: string;
	};
} = {
	em: { open: '_', close: '_', mixable: true, expelEnclosingWhitespace: true },
	strong: {
		open: '*',
		close: '*',
		mixable: true,
		expelEnclosingWhitespace: true,
	},
	strike: {
		open: '~',
		close: '~',
		mixable: true,
		expelEnclosingWhitespace: true,
	},
	link: {
		open(_state: MarkdownSerializerState, mark: Mark): string {
			return '<' + mark.attrs.href + '|';
		},
		close: '>',
	},
	code: { open: '`', close: '`', escape: false },
	...unsupportedMarks,
};
