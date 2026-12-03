import { draggable } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';
import { useDisableDraggingToCrossOriginIFrames } from '@atlaskit/top-layer/use-disable-dragging-to-cross-origin-iframes';
import { renderHook } from '@atlassian/testing-library/render-hook';

import { appendToBody, getElements, reset } from './_pdnd-test-utils';
import { depressPointer, releasePointer } from './_util';

afterEach(reset);
afterEach(() => releasePointer(document.body));

it('should apply the fix while the hook is mounted', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(appendToBody(iframe, element), draggable({ element }));
	const { unmount } = renderHook(() => useDisableDraggingToCrossOriginIFrames());

	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	releasePointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	unmount();
	cleanup();
});

it('should not apply the fix after the hook is unmounted', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(appendToBody(iframe, element), draggable({ element }));
	const { unmount } = renderHook(() => useDisableDraggingToCrossOriginIFrames());

	unmount();
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should apply the fix until the last hook is unmounted', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(appendToBody(iframe, element), draggable({ element }));
	const { unmount: unmountFirst } = renderHook(() => useDisableDraggingToCrossOriginIFrames());
	const { unmount: unmountSecond } = renderHook(() => useDisableDraggingToCrossOriginIFrames());

	unmountFirst();
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	releasePointer(element);
	unmountSecond();
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});
