import {
	draggable,
	monitorForElements,
} from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';
import { fireEvent } from '@atlassian/testing-library/testing-library/react';

import { disableDraggingToCrossOriginIFramesForElement } from '../../../../src/use-disable-dragging-to-cross-origin-iframes/element';
import { appendToBody, getElements, reset } from '../_pdnd-test-utils';
import { depressPointer, releasePointer } from '../_util';

afterEach(reset);
afterEach(() => releasePointer(document.body));

it('should apply the fix while there are multiple registrations', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, element),
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		draggable({ element }),
		disableDraggingToCrossOriginIFramesForElement(),
		disableDraggingToCrossOriginIFramesForElement(),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	releasePointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should remove the fix when there are no more registrations', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	const unregister1 = disableDraggingToCrossOriginIFramesForElement();
	const unregister2 = disableDraggingToCrossOriginIFramesForElement();
	// @ts-expect-error - FUN-1770 TS2322/TS2345: noUncheckedIndexedAccess diagnostics at this line
	const cleanup = combine(appendToBody(iframe, element), draggable({ element }));

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	releasePointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	// Unregistering first - fix should still be applied
	unregister1();

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	releasePointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	// Removing last registration - expecting fix no longer applied

	unregister2();

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should not disable the fix if the cleanup function is called while the pointer is down', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	const unregister = disableDraggingToCrossOriginIFramesForElement();
	// @ts-expect-error - FUN-1770 TS2322/TS2345: noUncheckedIndexedAccess diagnostics at this line
	const cleanup = combine(appendToBody(iframe, element), draggable({ element }));

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	unregister();

	// fix is still applied
	expect(iframe).toHaveStyle('pointer-events: none');

	cleanup();
});

it('should not disable the fix if the cleanup function is called while their is a drag', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	let isDragging = false;
	const unregister = disableDraggingToCrossOriginIFramesForElement();
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, element),
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		draggable({ element }),
		monitorForElements({
			onGenerateDragPreview() {
				isDragging = true;
			},
			onDrop() {
				isDragging = false;
			},
		}),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// start a drag
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.dragStart(element);
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.pointerCancel(element);

	expect(isDragging).toBe(true);

	// fix being applied while dragging
	expect(iframe).toHaveStyle('pointer-events: none');

	// fix unregistered during drag
	unregister();

	// fix is still applied
	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.dragEnd(element);
	expect(isDragging).toBe(false);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});
