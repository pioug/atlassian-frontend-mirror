import type { SSRStreamedRegionsState } from '../../common/vc/types';
import type { VCObserverEntry } from './types';

type Rect = { x: number; y: number; width: number; height: number };

const toDOMRect = ({ x, y, width, height }: Rect): DOMRect =>
	({
		x,
		y,
		width,
		height,
		left: x,
		top: y,
		right: x + width,
		bottom: y + height,
		toJSON() {
			return null;
		},
	}) as DOMRect;

/**
 * Builds the SSR entries for a streamed page: the shell covers the viewport when it paints, then
 * each streamed region covers its own rect when it paints.
 *
 * Only entries inside the interaction's `[start, stop]` window are returned, so every consumer (the
 * VC calculator and the raw `ssrStream` payload) sees the same timeline.
 *
 * Returns null when the timeline can't be trusted, so callers keep the single full-viewport entry
 * at the done mark: no shell mark, a recorder that started after the shell, a stream that was
 * still parsing, a region still waiting to be measured, or a shell that painted outside the window.
 */
export function getSSRStreamEntries({
	shellTime,
	firstContentfulPaint,
	stream,
	viewport,
	start,
	stop,
}: {
	shellTime: number | undefined;
	firstContentfulPaint: number | undefined;
	stream: SSRStreamedRegionsState | undefined;
	viewport: { width: number; height: number };
	start: number;
	stop: number;
}): VCObserverEntry[] | null {
	if (shellTime === undefined || !stream || stream.installedAt > shellTime) {
		return null;
	}
	if (!stream.done || stream.pendingCount > 0) {
		return null;
	}

	// Nothing is on screen before first contentful paint, whatever the DOM says. Without an FCP
	// entry, the recorder's first frame after the shell arrived is the next best guess.
	const paintFloor = Math.max(
		shellTime,
		firstContentfulPaint ?? stream.shellPaintTime ?? shellTime,
	);
	if (paintFloor < start || paintFloor > stop) {
		return null;
	}

	const shellEntry: VCObserverEntry = {
		time: paintFloor,
		data: {
			elementName: 'SSR',
			type: 'mutation:element',
			rect: toDOMRect({ x: 0, y: 0, width: viewport.width, height: viewport.height }),
			visible: true,
		},
	};

	const regionEntries: VCObserverEntry[] = stream.regions
		.filter(
			({ rect }) =>
				rect.width > 0 &&
				rect.height > 0 &&
				rect.x < viewport.width &&
				rect.y < viewport.height &&
				rect.x + rect.width > 0 &&
				rect.y + rect.height > 0,
		)
		.map(({ id, paintTime, rect }) => ({
			time: Math.max(paintTime, paintFloor),
			data: {
				elementName: `SSR:stream:${id}`,
				type: 'mutation:element' as const,
				rect: toDOMRect(rect),
				visible: true,
			},
		}))
		.filter(({ time }) => time <= stop);

	return [shellEntry, ...regionEntries];
}
