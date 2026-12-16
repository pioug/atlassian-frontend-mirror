import { draggable } from '@atlaskit/pragmatic-drag-and-drop/adapter/element-adapter';
import { combine } from '@atlaskit/pragmatic-drag-and-drop/utils/combine';
import { fireEvent } from '@atlassian/testing-library/testing-library/react';

import { disableDraggingToCrossOriginIFramesForElement } from '../../../../src/use-disable-dragging-to-cross-origin-iframes/element';
import { appendToBody, getBubbleOrderedTree, getElements, reset } from '../_pdnd-test-utils';
import { depressPointer, releasePointer } from '../_util';

afterEach(reset);
afterEach(() => releasePointer(document.body));

it('should apply the fix when pressing down on a draggable', () => {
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
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	cleanup();
});

it('should apply the fix when pressing down inside a draggable', () => {
	const [iframe] = getElements('iframe');
	const [child, parent] = getBubbleOrderedTree();
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, parent),
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		draggable({ element: parent }),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.mouseDown(child);

	expect(iframe).toHaveStyle('pointer-events: none');

	cleanup();
});

it('should not apply when pressing down in an element that is not draggable', async () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, element),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should not apply to iframes on the same origin', async () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = window.location.href;
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, element),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should not apply to iframes with a srcdoc', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.srcdoc = '<!doctype html><body>Hello</body>';
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, element),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should not apply to iframes with src="data:$html"', () => {
	const [iframe] = getElements('iframe');
	const [element] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = `data:text/html;charset=utf-8,${encodeURI('<!doctype html><body>Hello</body>')}`;
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, element),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should block multiple cross domain iframes', async () => {
	const [onSameDomain1, onSameDomain2, onDifferentDomain1, onDifferentDomain2] =
		getElements('iframe');
	const [element] = getElements('div');

	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	onSameDomain1.src = window.location.href;
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	onSameDomain2.src = window.location.href;
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	onDifferentDomain1.src = 'https://atlassian.design';
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	onDifferentDomain2.src = 'https://domevents.dev';
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(onSameDomain1, onSameDomain2, onDifferentDomain1, onDifferentDomain2, element),
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		draggable({ element }),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(onSameDomain1).not.toHaveStyle('pointer-events: none');
	expect(onSameDomain2).not.toHaveStyle('pointer-events: none');
	expect(onDifferentDomain1).toHaveStyle('pointer-events: none');
	expect(onDifferentDomain2).toHaveStyle('pointer-events: none');

	cleanup();
});

it('should clear the fix on "pointerup" [if there was no drag]', () => {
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
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	releasePointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should clear fix in "dragstart" [if there was no managed drag]', async () => {
	const [iframe] = getElements('iframe');
	const [managed, unmanaged] = getElements('div');
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	unmanaged.draggable = true;
	// @ts-expect-error - FUN-1770 TS18048: noUncheckedIndexedAccess diagnostics at this line
	iframe.src = 'https://atlassian.design';
	const cleanup = combine(
		// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
		appendToBody(iframe, managed, unmanaged),
		// @ts-expect-error - FUN-1770 TS2322: noUncheckedIndexedAccess diagnostics at this line
		draggable({ element: managed }),
		disableDraggingToCrossOriginIFramesForElement(),
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.mouseDown(unmanaged);

	expect(iframe).toHaveStyle('pointer-events: none');

	// an unmanaged drag
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.dragStart(unmanaged);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should maintain the fix through a drag if a drag is started', () => {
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
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// a "pointercancel" will occur after a "dragstart"
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.dragStart(element);
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.pointerCancel(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.dragEnd(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});

it('should handle broken drags', () => {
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
	);

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// a "pointercancel" will occur after a "dragstart"
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.dragStart(element);
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	fireEvent.pointerCancel(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// "dragend" event not fired (broken drag)
	// firing a "pointerdown" that will signal a broken drag
	// as well as be the signal for a the fix to be applied again
	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	depressPointer(element);

	expect(iframe).toHaveStyle('pointer-events: none');

	// @ts-expect-error - FUN-1770 TS2345: noUncheckedIndexedAccess diagnostics at this line
	releasePointer(element);

	expect(iframe).not.toHaveStyle('pointer-events: none');

	cleanup();
});
