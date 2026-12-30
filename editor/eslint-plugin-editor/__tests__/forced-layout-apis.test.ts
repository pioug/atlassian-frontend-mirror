/** @jest-environment node */

import { hotPathRule } from '../rules/forced-layout-apis';
import { tsRuleTester } from './utils/_tester';

const errors = [{ messageId: 'forcedLayout' as const }];
const react = `import React, { useEffect as effect, useLayoutEffect, useInsertionEffect, useMemo } from 'react';`;
const reactWrappers = `import React, { memo, forwardRef, useCallback, useEffect } from 'react';`;
const safePlugin = `import { SafePlugin } from '@atlaskit/editor-common/safe-plugin';`;
const reactDom = `import ReactDOM, { flushSync, createRoot } from 'react-dom';`;
const pm = `import { Plugin } from '@atlaskit/editor-prosemirror/state';
import { Decoration, type EditorView, type NodeView } from '@atlaskit/editor-prosemirror/view';`;

const ordinary = [
	`const Editor = () => <input type="checkbox" onChange={() => document.body.offsetWidth} />;`,
	`const Editor = () => <input type={kind} onChange={() => document.body.offsetWidth} />;`,
	`const Editor = () => <input {...props} onChange={() => document.body.offsetWidth} />;`,
	// A typed DOM element named like a transaction, or a call with options, is still a DOM read.
	`const tr: HTMLTableRowElement = row; tr.scrollIntoView();`,
	`const rowTr: HTMLElement = row; rowTr.scrollIntoView();`,
	`tr.scrollIntoView({ block: 'nearest' });`,
	`const Editor = () => <input onChange={() => document.body.offsetWidth} {...props} />;`,
	`const Editor = () => <div onChange={() => document.body.offsetWidth} />;`,
	`class Toolbar { render() { return document.body.offsetWidth; } }`,
	// An early exit inside a switch, try or loop can skip the read.
	`${react} useLayoutEffect(() => { switch (mode) { case 'a': return; } document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => { try { if (!el) return; } finally {} document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => { try { work(); } catch (e) { return; } document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => { for (const item of items) { if (item) return; } document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => { outer: { if (!el) return; } document.body.offsetWidth; }, []);`,
	`${reactWrappers} const onClick = useCallback(() => document.body.offsetWidth, []); useEffect(onClick, []);`,
	`${reactWrappers} const helper = memo(() => document.body.offsetWidth);`,
	...[
		'offsetLeft',
		'offsetTop',
		'offsetWidth',
		'offsetHeight',
		'offsetParent',
		'clientLeft',
		'clientTop',
		'clientWidth',
		'clientHeight',
		'scrollWidth',
		'scrollHeight',
		'scrollLeft',
		'scrollTop',
		'computedRole',
		'computedName',
		'innerText',
		'instanceRoot',
	].map((property) => `function measure(el: Element) { return el.${property}; }`),
	...[
		'getClientRects',
		'getBoundingClientRect',
		'scrollBy',
		'scrollTo',
		'scrollIntoView',
		'scrollIntoViewIfNeeded',
		'computeCTM',
		'getBBox',
		'getCharNumAtPosition',
		'getComputedTextLength',
		'getEndPositionOfChar',
		'getExtentOfChar',
		'getNumberOfChars',
		'getRotationOfChar',
		'getStartPositionOfChar',
		'getSubStringLength',
		'selectSubString',
	].map((method) => `function measure(el: HTMLElement) { el.${method}(); }`),
	...['scrollX', 'scrollY', 'innerHeight', 'innerWidth'].map((property) => `window.${property};`),
	...['height', 'width', 'offsetTop', 'offsetLeft'].map(
		(property) => `window.visualViewport?.${property};`,
	),
	...['layerX', 'layerY', 'offsetX', 'offsetY'].map(
		(property) => `function measure(event: MouseEvent) { return event.${property}; }`,
	),
	...['coordsAtPos', 'posAtCoords', 'endOfTextblock'].map(
		(method) => `${pm} function measure(view: EditorView) { view.${method}(); }`,
	),
	`document.body.scrollTop = 1;`,
	`document.body['scrollLeft'] = 1;`,
	`document.scrollingElement;`,
	`document.elementFromPoint(0, 0);`,
	`document.elementsFromPoint(0, 0);`,
	`document.createElement('input').select();`,
	`document.createElement('textarea').select();`,
	`window.getComputedStyle(document.body);`,
	`getComputedStyle(document.body);`,
	`document.createRange().getClientRects();`,
	`new Range().getBoundingClientRect();`,
	`${react} effect(() => document.body.offsetWidth, []);`,
	`${react} React.useEffect(() => { return () => document.body.offsetWidth; }, []);`,
	`new MutationObserver(() => document.body.offsetWidth);`,
	`import type { EditorElement } from './types'; function measure(el: EditorElement) { return el.offsetHeight; }`,
	`${react} useLayoutEffect(() => { if (!el) return; return () => document.body.offsetWidth; }, []);`,
	`new ResizeObserver(() => { setTimeout(() => document.body.offsetWidth); });`,
	`new ResizeObserver(() => { requestAnimationFrame(() => document.body.offsetWidth); });`,
	`new IntersectionObserver(() => { promise.then(() => document.body.offsetWidth); });`,
	`window.addEventListener('click', () => document.body.offsetWidth);`,
	`requestAnimationFrame(() => document.body.offsetWidth);`,
	`${pm} new Plugin({ state: { apply() { if (changed) { document.body.offsetWidth; } } } });`,
	`${pm} new Plugin({ state: { apply() { if (!changed) { return; } document.body.offsetWidth; } } });`,
	`${react} useLayoutEffect(() => { if (!changed) return; document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => changed ? 0 : document.body.offsetWidth, []);`,
	`${react} useLayoutEffect(() => changed && document.body.offsetWidth, []);`,
	`${react} useLayoutEffect(() => cached ?? document.body.offsetWidth, []);`,
	`${react} useLayoutEffect(() => ref.current?.getBoundingClientRect(), []);`,
	`${react} useLayoutEffect(() => ref.current.getBoundingClientRect?.(), []);`,
	`${react} useLayoutEffect(() => getComputedStyle?.(document.body), []);`,
	`${react} useLayoutEffect(() => callback?.(document.body.offsetWidth), []);`,
	`${react} useLayoutEffect(() => { while (changed) { document.body.offsetWidth; } }, []);`,
	`window.scrollTo(0, 0);`,
	`window.scrollBy(0, 0);`,
	`${react} useMemo(() => { return () => document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => { if (!el) throw new Error(); document.body.offsetWidth; }, []);`,
	`function bind(handler) { window.addEventListener('scroll', handler); document.body.offsetWidth; }`,
	`function f(el: HTMLInputElement | undefined) { el.select(); }`,
	// The catch body only runs when the try body throws, so it is skippable.
	`${react} useLayoutEffect(() => { try { work(); } catch (e) { document.body.offsetWidth; } }, []);`,
	// A settled observer registration never overrides an ordinary caller, in either source order.
	`${react} effect(measure); new ResizeObserver(measure); function measure() { return document.body.offsetWidth; }`,
	`${react} new ResizeObserver(measure); effect(measure); function measure() { return document.body.offsetWidth; }`,
];

const hot = [
	`${react} const Editor = () => <div>{useMemo(() => document.body.offsetWidth, [])}</div>;`,
	`${react} const Left = ({ el }) => useMemo(() => { return el.getBoundingClientRect().left; }, [el]);`,
	`${react} const Measure = () => document.body.offsetWidth; React.useMemo(Measure, []);`,
	`const Editor = () => <div>{use({ innerWidth })}</div>;`,
	`const Editor = () => <div>{innerWidth as number}</div>;`,
	`const Editor = () => <div>{innerWidth!}</div>;`,
	`const Editor = () => <div>{innerWidth satisfies number}</div>;`,
	`const Editor = () => <input type="search" onChange={() => document.body.offsetWidth} />;`,
	// Text input `onChange`, bare window globals and more plugin hooks are hot.
	`const Editor = () => <input onChange={() => document.body.offsetWidth} />;`,
	`const Editor = () => <textarea onChange={() => document.body.offsetWidth} />;`,
	`const Editor = () => <div>{innerWidth}</div>;`,
	`${pm} new Plugin({ props: { handleKeyPress: () => document.body.offsetWidth } });`,
	`${pm} new Plugin({ filterTransaction: () => document.body.offsetWidth });`,
	// Class component render bodies are hot.
	`import React, { Component, PureComponent } from 'react'; class Toolbar extends Component { render() { return <div>{document.body.offsetWidth}</div>; } }`,
	`import React from 'react'; class Toolbar extends React.PureComponent { render() { return <div>{document.body.offsetWidth}</div>; } }`,
	// Wrapped components and `useCallback` handlers are still hot.
	`${reactWrappers} const Editor = React.memo(() => <div>{document.body.offsetWidth}</div>);`,
	`${reactWrappers} const Editor = memo(() => <div>{document.body.offsetWidth}</div>);`,
	`${reactWrappers} const Editor = forwardRef(() => <div>{document.body.offsetWidth}</div>);`,
	`${reactWrappers} const Editor = memo(forwardRef(() => <div>{document.body.offsetWidth}</div>));`,
	`${reactWrappers} const Editor = () => { const onScroll = useCallback(() => document.body.offsetWidth, []); return <div onScroll={onScroll} />; };`,
	`${reactWrappers} const onScroll = useCallback(() => document.body.offsetWidth, []); window.addEventListener('scroll', onScroll);`,
	`const Toolbar = (element: HTMLElement) => <div>{element.offsetTop}</div>;`,
	`${pm} new Plugin({ state: { apply() { document.body.offsetWidth; } } });`,
	`${pm} new Plugin({ state: { apply() { if (document.body.offsetWidth) return; } } });`,
	`${react} useLayoutEffect(() => { if (changed) update(); document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => { if (false) return; if (true) document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => true && document.body.offsetWidth, []);`,
	`${react} useLayoutEffect(() => document.body.getBoundingClientRect()?.width, []);`,
	`${react} useLayoutEffect(() => document.body.offsetWidth && changed, []);`,
	`${react} useLayoutEffect(() => { const cleanup = () => { if (changed) return; }; document.body.offsetWidth; }, []);`,
	`if (enabled) window.addEventListener('scroll', () => document.body.offsetWidth);`,
	`${pm} new Plugin({ appendTransaction: () => document.body.offsetWidth });`,
	`${pm} new Plugin({ props: { decorations: () => document.body.offsetWidth } });`,
	`${pm} new Plugin({ props: { handleKeyDown: () => document.body.offsetWidth } });`,
	`${pm} new Plugin({ props: { handleDOMEvents: { mousemove: () => document.body.offsetWidth } } });`,
	`${pm} new Plugin({ props: { handleDOMEvents: { mouseover: () => document.body.offsetWidth } } });`,
	`${pm} new Plugin({ props: { handleClick: () => document.body.offsetWidth } });`,
	`${pm} new Plugin({ props: { handlePaste: () => document.body.offsetWidth } });`,
	`${pm} new Plugin({ props: { transformPasted: () => document.body.offsetWidth } });`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => ({ update: () => document.body.offsetWidth }) } } });`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => ({ stopEvent() { return document.body.offsetWidth > 0; } }) } } });`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => ({ ignoreMutation() { return document.body.offsetWidth > 0; } }) } } });`,
	`${pm} Decoration.widget(0, () => document.body.offsetWidth);`,
	`${pm} Decoration.widget(0, () => { const el = document.createElement('span'); el.getBoundingClientRect(); return el; });`,
	`${pm} const factory = () => document.body.offsetWidth; Decoration.widget(0, factory);`,
	`${pm} class View implements NodeView { update() { return document.body.offsetWidth; } }`,
	`${pm} class View implements NodeView { stopEvent() { return document.body.offsetWidth > 0; } }`,
	`${pm} class View implements NodeView { ignoreMutation() { return document.body.offsetWidth > 0; } }`,
	`${pm} class View implements NodeView { selectNode() { document.body.offsetWidth; } }`,
	`${pm} class View implements NodeView { setSelection() { document.body.offsetWidth; } }`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => ({ selectNode() { document.body.offsetWidth; } }) } } });`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => ({ setSelection() { document.body.offsetWidth; } }) } } });`,
	`${react} React.useLayoutEffect(() => { return () => document.body.offsetWidth; }, []);`,
	`${react} useLayoutEffect(() => document.body.offsetWidth, []);`,
	`${react} useLayoutEffect(() => () => document.body.offsetWidth, []);`,
	`${react} const Editor = () => { if (!ready) return null; useLayoutEffect(() => () => document.body.offsetWidth, []); };`,
	`${react} const Editor = () => { ready && useLayoutEffect(() => () => document.body.offsetWidth, []); };`,
	`${react} useInsertionEffect(() => document.body.offsetWidth, []);`,
	`${react} const Editor = () => <div>{useMemo(() => 0, [document.body.offsetWidth])}</div>;`,
	`window.addEventListener('scroll', measure); function measure() { return document.body.offsetWidth; }`,
	`const Editor = () => <div onPointerMove={() => document.body.offsetWidth} />;`,
	`const Editor = () => <div ref={() => document.body.offsetWidth} />;`,
	`const Editor = () => <div>{document.body.offsetWidth}</div>;`,
	`${safePlugin} new SafePlugin({ state: { apply() { document.body.offsetWidth; } } });`,
	`${react} useLayoutEffect(() => nodes.forEach((n: HTMLElement) => n.offsetWidth), []);`,
	`${react} useLayoutEffect(() => () => document.body.offsetWidth, []);`,
	`const Editor = () => <div onPointerMoveCapture={() => document.body.offsetWidth} />;`,
	`${pm} new Plugin({ view: () => ({ update() { return document.body.offsetHeight; } }) });`,
	`${pm} new Plugin({ view() { return { update: () => document.body.offsetHeight }; } });`,
	// A settled observer registration never overrides a hot caller, in either source order.
	`window.addEventListener('scroll', measure); new ResizeObserver(measure); function measure() { return document.body.offsetWidth; }`,
	`new ResizeObserver(measure); window.addEventListener('scroll', measure); function measure() { return document.body.offsetWidth; }`,
];

const valid = [
	// Node view methods that are not on the hot list, and reads outside the returned object.
	`${pm} class View implements NodeView { destroy() { document.body.offsetWidth; } }`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => ({ destroy() { document.body.offsetWidth; } }) } } });`,
	`${pm} new Plugin({ props: { nodeViews: { panel: () => { document.body.offsetWidth; return {}; } } } });`,
	// Shadowed or property-key uses of a window global name are not reads.
	`const measure = (innerWidth: number) => innerWidth;`,
	`const sizes = { innerWidth: 1 }; const pick = () => sizes;`,
	`class Size { innerWidth = 1; scrollX() { return 0; } }`,
	`import React, { Component } from 'react'; class Toolbar extends Component { render() { return <div>{this.state.offsetLeft + this.props.clientWidth}</div>; } }`,
	// A ProseMirror transaction's `scrollIntoView()` only records a scroll request.
	`dispatch(tr.scrollIntoView());`,
	`dispatch(state.tr.scrollIntoView());`,
	`tr.replaceSelection(slice).scrollIntoView();`,
	`dispatch(insertTr.scrollIntoView());`,
	// ResizeObserver and IntersectionObserver callbacks run after layout, so reads there are settled.
	`new ResizeObserver(() => document.body.offsetWidth);`,
	`new IntersectionObserver(() => document.body.offsetWidth);`,
	`new ResizeObserver(() => { nodes.forEach((n: HTMLElement) => n.offsetWidth); });`,
	`${react} import type { ToolbarProps } from './types'; const Toolbar = (props: ToolbarProps) => <div>{props.offsetTop}</div>;`,
	`${react} useLayoutEffect(() => { new ResizeObserver(() => document.body.offsetWidth); }, []);`,
	`${react} useLayoutEffect(() => { function measure() { return document.body.offsetWidth; } new IntersectionObserver(measure); }, []);`,
	// focus() is unavoidable and has no cheaper alternative, so it is not reported.
	`document.createElement('input').focus({ preventScroll: true });`,
	`${pm} function f(view: EditorView) { view.focus(); }`,
	`${react} type ToolbarProps = { offsetTop?: number }; const Toolbar = (props: ToolbarProps) => { effect(() => {}, [props.offsetTop]); return <div>{props.offsetTop}</div>; };`,
	`const Toolbar = (options: { offsetTop: number }) => <div>{options.offsetTop}</div>;`,
	`new ResizeObserver(([entry]) => entry.contentRect.width);`,
	`new IntersectionObserver(([entry]) => entry.boundingClientRect.width);`,
	`const model = { offsetWidth: 0, focus() {}, select() {}, coordsAtPos() {} }; model.offsetWidth; model.focus(); model.select(); model.coordsAtPos();`,
	`function apply() {} function f(element: HTMLElement) { element.innerText = 'text'; }`,
	`function f(window: { innerWidth: number }) { return window.innerWidth; }`,
	`const width = 1; document.body[width];`,
	`interface Props { offsetTop: number } const Toolbar = (props: Props) => <div>{props.offsetTop}</div>;`,
];

const mountErrors = [{ messageId: 'reactMount' as const }];

const mounts = [
	`${pm} ${reactDom} Decoration.widget(0, () => { const el = document.createElement('span'); ReactDOM.render(<Icon />, el); return el; });`,
	`${pm} ${reactDom} Decoration.widget(0, () => { const el = document.createElement('span'); createRoot(el).render(<Icon />); return el; });`,
	`${pm} ${reactDom} Decoration.widget(0, () => { const el = document.createElement('span'); flushSync(() => root.render(<Icon />)); return el; });`,
	`${pm} ${reactDom} const factory = () => { flushSync(() => {}); return document.createElement('span'); }; Decoration.widget(0, factory);`,
	`${pm} import * as ReactDOM from 'react-dom'; Decoration.widget(0, () => { ReactDOM.render(<Icon />, el); return el; });`,
	`${pm} ${reactDom} Decoration.widget(0, () => { [a, b].forEach((x) => ReactDOM.render(<Icon />, x)); return el; });`,
];

const mountsValid = [
	// Deferred callbacks run after the factory has returned.
	`${pm} ${reactDom} Decoration.widget(0, () => { const el = document.createElement('span'); setTimeout(() => ReactDOM.render(<Icon />, el)); return el; });`,
	`${pm} ${reactDom} Decoration.widget(0, () => { const el = document.createElement('span'); queueMicrotask(() => createRoot(el).render(<Icon />)); return el; });`,
	// Not in a widget factory.
	`${reactDom} ReactDOM.render(<Icon />, el);`,
	`${reactDom} const mount = () => createRoot(el).render(<Icon />);`,
	`${pm} ${reactDom} Decoration.widget(0, () => document.createElement('span')); flushSync(() => {});`,
	// Not from react-dom.
	`${pm} Decoration.widget(0, () => { render(<Icon />, el); return el; });`,
	`${pm} Decoration.widget(0, () => { flushSync(() => {}); return el; });`,
	`${pm} import { render } from 'other'; Decoration.widget(0, () => { render(el); return el; });`,
];

const fixture = (code: string) => ({ code, filename: 'editor.tsx' });

tsRuleTester.run('no-forced-layout-in-hot-path', hotPathRule, {
	valid: [...valid, ...ordinary].map(fixture),
	invalid: hot.map((code) => ({ ...fixture(code), errors })),
});

tsRuleTester.run('no-forced-layout-in-hot-path (React mounts in widget factories)', hotPathRule, {
	valid: mountsValid.map(fixture),
	invalid: mounts.map((code) => ({ ...fixture(code), errors: mountErrors })),
});
