import type { MarkSpec } from '@atlaskit/editor-prosemirror/model';

export function fixExcludes(marks: { [key: string]: MarkSpec }): {
	[key: string]: MarkSpec;
} {
	const markKeys = Object.keys(marks);
	// @ts-expect-error TS2532: current noUncheckedIndexedAccess diagnostic.
	const markGroups = new Set(markKeys.map((mark) => marks[mark].group));

	markKeys.forEach((markKey) => {
		const mark = marks[markKey];
		// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
		if (mark.excludes) {
			// @ts-expect-error TS18048: current noUncheckedIndexedAccess diagnostic.
			// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
			mark.excludes = mark.excludes
				.split(' ')
				.filter((group) => markGroups.has(group))
				.join(' ');
		}
	});
	return marks;
}
