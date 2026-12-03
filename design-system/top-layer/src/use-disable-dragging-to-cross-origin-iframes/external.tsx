import { monitorForExternal } from '@atlaskit/pragmatic-drag-and-drop/adapter/monitor-for-external';

import { makeFixForAdapter, type TCleanupFn } from './make-fix-for-adapter';

function watchForInteractionStart({ start }: { start: () => void }): TCleanupFn {
	return monitorForExternal({
		onDragStart() {
			start();
		},
	});
}

function watchForInteractionEnd({ stop }: { stop: () => void }): TCleanupFn {
	return monitorForExternal({
		onDrop() {
			stop();
		},
	});
}

const api = makeFixForAdapter({
	watchForInteractionStart,
	watchForInteractionEnd,
});

export function disableDraggingToCrossOriginIFramesForExternal(): TCleanupFn {
	return api.registerUsage();
}
