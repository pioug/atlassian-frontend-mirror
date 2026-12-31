/**
 * @jsxRuntime classic
 * @jsx jsx
 */
/**
 * Smoke test for the `toBeVisible` jest-dom matcher patch.
 *
 * This file exists to catch a subtle pitfall: `@testing-library/jest-dom`
 * registers all of its matchers via a side-effect call to `expect.extend`
 * at import time. Because `expect.extend` REPLACES matchers by name, any
 * setup file that imports our patch BEFORE `@testing-library/jest-dom`
 * silently has the patch overwritten - and the test author would have
 * no warning that visibility checks for popovers no longer reflect the
 * Popover API state.
 *
 * The platform's own jest config loads:
 *   1. `setupFiles` → top-layer polyfill
 *   2. `setupFilesAfterEnv` → @testing-library/jest-dom + to-be-visible patch
 *
 * If either link breaks, the assertions below will fail and surface the
 * regression instead of letting it ship silently.
 */
import React, { useEffect, useRef } from 'react';

import { css, jsx } from '@atlaskit/css';
import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

const hiddenStyles = css({ display: 'none' });
const transparentStyles = css({ opacity: 0 });
const invisibleStyles = css({ visibility: 'hidden' });
const collapsedStyles = css({ visibility: 'collapse' });

function countAncestors({ element }: { element: Element }): number {
	let count = 0;
	for (
		let current: Element | null = element;
		current;
		// oxlint-disable-next-line testing-library/no-node-access -- measuring exact DOM ancestor depth for getComputedStyle call count
		current = current.parentElement
	) {
		count += 1;
	}
	return count;
}

// `popover` is set imperatively rather than as a JSX attribute because
// eslint-plugin-react does not yet recognise the Popover API attribute.
function ClosedPopoverFixture() {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		ref.current?.setAttribute('popover', 'auto');
		// Intentionally do NOT call showPopover - we are asserting the closed state.
	}, []);
	return (
		<div data-testid="closed-popover" ref={ref}>
			closed popover content
		</div>
	);
}

function OpenPopoverFixture() {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		// Capture the node so the cleanup function does not read ref.current
		// after the component unmounts (react-hooks/exhaustive-deps).
		const node = ref.current;
		node?.setAttribute('popover', 'auto');
		node?.showPopover();
		return () => {
			// The polyfill exposes popover state via the `data-popover-open` attribute
			// because jsdom does not implement the `:popover-open` pseudo-class selector.
			if (node?.hasAttribute('data-popover-open')) {
				node.hidePopover();
			}
		};
	}, []);
	return (
		<div data-testid="open-popover" ref={ref}>
			open popover content
		</div>
	);
}

describe('toBeVisible patch', () => {
	it('reports a CLOSED popover as NOT visible (patch overrides jest-dom default)', () => {
		// Without the patch, jest-dom returns true for closed popovers in jsdom because
		// jsdom has no UA stylesheet hiding [popover] elements with display: none.
		render(<ClosedPopoverFixture />);
		expect(screen.getByTestId('closed-popover')).not.toBeVisible();
	});

	it('reports an OPEN popover as visible', () => {
		render(<OpenPopoverFixture />);
		expect(screen.getByTestId('open-popover')).toBeVisible();
	});

	it('keeps existing jest-dom visibility behaviour for non-popover elements', () => {
		render(
			// Wrapper div avoids needing a JSX fragment (which would require an
			// @jsxFrag pragma in classic JSX mode).
			<div>
				<div data-testid="visible-div">visible</div>
				<div data-testid="hidden-div" css={hiddenStyles}>
					hidden
				</div>
			</div>,
		);
		expect(screen.getByTestId('visible-div')).toBeVisible();
		expect(screen.getByTestId('hidden-div')).not.toBeVisible();
	});

	it('reports a CLOSED <dialog> as NOT visible (jest-dom + jsdom already correct, patch must not regress this)', () => {
		render(
			// Closed by default - no `open` attribute, no .showModal() / .show() call.
			<dialog data-testid="closed-dialog">closed dialog content</dialog>,
		);
		expect(screen.getByTestId('closed-dialog')).not.toBeVisible();
	});

	describe('inside an open <dialog>', () => {
		function OpenDialogFixture({ children }: { children: React.ReactNode }) {
			const ref = useRef<HTMLDialogElement>(null);
			useEffect(() => {
				const dialog = ref.current;
				dialog?.showModal();
				return () => dialog?.close();
			}, []);
			return (
				<dialog ref={ref} aria-label="dialog">
					{children}
				</dialog>
			);
		}

		it('reports a visible element as visible', () => {
			render(
				<OpenDialogFixture>
					<div data-testid="visible">visible</div>
				</OpenDialogFixture>,
			);
			expect(screen.getByTestId('visible')).toBeVisible();
		});

		// Measured in Chromium, Firefox and WebKit: an open dialog does not make hidden content visible.
		it('reports an element hidden by its own style as NOT visible', () => {
			render(
				<OpenDialogFixture>
					<div data-testid="hidden" css={hiddenStyles}>
						hidden
					</div>
				</OpenDialogFixture>,
			);
			expect(screen.getByTestId('hidden')).not.toBeVisible();
		});

		it('reports an element in a hidden ancestor below the dialog as NOT visible', () => {
			render(
				<OpenDialogFixture>
					<div css={hiddenStyles}>
						<div data-testid="child">child</div>
					</div>
					<div hidden>
						<div data-testid="hidden-attribute-child">child</div>
					</div>
				</OpenDialogFixture>,
			);
			expect(screen.getByTestId('child')).not.toBeVisible();
			expect(screen.getByTestId('hidden-attribute-child')).not.toBeVisible();
		});

		it('reports content in a closed popover inside the dialog as NOT visible', () => {
			render(
				<OpenDialogFixture>
					<ClosedPopoverFixture />
				</OpenDialogFixture>,
			);
			expect(screen.getByTestId('closed-popover')).not.toBeVisible();
		});
	});

	// Measured in Chromium, Firefox and WebKit: a top-layer element is painted outside its
	// ancestors' opacity, but still inherits `visibility` and does not render under `display: none`.
	it('reports an OPEN popover as visible under an ancestor with opacity 0', () => {
		render(
			<div css={transparentStyles}>
				<OpenPopoverFixture />
			</div>,
		);
		expect(screen.getByTestId('open-popover')).toBeVisible();
	});

	it('reports an OPEN popover as NOT visible under an ancestor with visibility hidden', () => {
		render(
			<div>
				<div css={invisibleStyles}>
					<OpenPopoverFixture />
				</div>
			</div>,
		);
		expect(screen.getByTestId('open-popover')).not.toBeVisible();
	});

	it('reports an OPEN popover as NOT visible under an ancestor with display none', () => {
		render(
			<div css={hiddenStyles}>
				<OpenPopoverFixture />
			</div>,
		);
		expect(screen.getByTestId('open-popover')).not.toBeVisible();
	});

	it('reports content of an OPEN popover as visible when the host has an inline opacity of 0', () => {
		// The JavaScript positioning fallback hides the host until a browser has laid it out.
		render(<OpenPopoverFixture />);
		const popover = screen.getByTestId('open-popover');
		popover.style.opacity = '0';
		expect(popover).toBeVisible();
	});

	it('preserves jest-dom semantics for detached elements, invalid inputs, styles, and <details>', () => {
		const detached = document.createElement('div');
		expect(detached).not.toBeVisible();
		expect(() => expect(detached).toBeVisible()).toThrow(/element is not in the document/);

		expect(() => expect(null).toBeVisible()).toThrow(/HTMLElement or an SVGElement/);
		expect(() => expect(document.createTextNode('text')).toBeVisible()).toThrow(
			/HTMLElement or an SVGElement/,
		);

		render(
			<div>
				<div data-testid="collapsed" css={collapsedStyles}>
					collapsed
				</div>
				<div data-testid="transparent" css={transparentStyles}>
					transparent
				</div>
				<div data-testid="hidden-attr" hidden>
					hidden attribute
				</div>
				<details data-testid="closed-details">
					<summary data-testid="closed-summary">Summary</summary>
					<div data-testid="closed-details-body">Details body</div>
				</details>
				<details data-testid="open-details" open>
					<summary data-testid="open-summary">Summary</summary>
					<div data-testid="open-details-body">Details body</div>
				</details>
			</div>,
		);

		expect(screen.getByTestId('collapsed')).not.toBeVisible();
		expect(screen.getByTestId('transparent')).not.toBeVisible();
		expect(screen.getByTestId('hidden-attr')).not.toBeVisible();
		expect(screen.getByTestId('closed-details')).not.toBeVisible();
		expect(screen.getByTestId('closed-summary')).toBeVisible();
		expect(screen.getByTestId('closed-details-body')).not.toBeVisible();
		expect(screen.getByTestId('open-details')).toBeVisible();
		expect(screen.getByTestId('open-summary')).toBeVisible();
		expect(screen.getByTestId('open-details-body')).toBeVisible();
	});

	it('handles modal vs non-modal dialogs under an opacity 0 ancestor', () => {
		function DialogsUnderOpacityFixture() {
			const modalRef = useRef<HTMLDialogElement>(null);
			const nonModalRef = useRef<HTMLDialogElement>(null);
			useEffect(() => {
				const modalDialog = modalRef.current;
				const nonModalDialog = nonModalRef.current;
				modalDialog?.showModal();
				nonModalDialog?.show();
				return () => {
					modalDialog?.close();
					nonModalDialog?.close();
				};
			}, []);
			return (
				<div css={transparentStyles}>
					<dialog ref={modalRef} aria-label="modal">
						<div data-testid="modal-content">modal</div>
					</dialog>
					<dialog ref={nonModalRef} aria-label="non-modal">
						<div data-testid="non-modal-content">non-modal</div>
					</dialog>
				</div>
			);
		}

		render(<DialogsUnderOpacityFixture />);
		expect(screen.getByTestId('modal-content')).toBeVisible();
		expect(screen.getByTestId('non-modal-content')).not.toBeVisible();
	});

	it('preserves top-layer failure messages when assertions fail', () => {
		render(
			<div>
				<ClosedPopoverFixture />
				<OpenPopoverFixture />
			</div>,
		);
		const closedPopover = screen.getByTestId('closed-popover');
		expect(() => expect(closedPopover).toBeVisible()).toThrow(/inside a closed popover/);

		const openPopover = screen.getByTestId('open-popover');
		openPopover.style.opacity = '0';
		expect(() => expect(openPopover).not.toBeVisible()).toThrow(/inside an open popover/);
	});

	it('calls getComputedStyle at most once per ancestor during a single visibility walk', () => {
		render(
			<div>
				<div data-testid="outer">
					<div data-testid="inner">
						<div data-testid="target">target</div>
					</div>
				</div>
				<div data-testid="hidden-node" hidden>
					hidden
				</div>
				<ClosedPopoverFixture />
				<OpenPopoverFixture />
			</div>,
		);

		const target = screen.getByTestId('target');
		const ancestorCount = countAncestors({ element: target });

		const getComputedStyleSpy = jest.spyOn(window, 'getComputedStyle');
		try {
			expect(target).toBeVisible();
			expect(getComputedStyleSpy).toHaveBeenCalledTimes(ancestorCount);

			getComputedStyleSpy.mockClear();
			expect(screen.getByTestId('hidden-node')).not.toBeVisible();
			expect(getComputedStyleSpy).toHaveBeenCalledTimes(0);

			getComputedStyleSpy.mockClear();
			expect(screen.getByTestId('closed-popover')).not.toBeVisible();
			expect(getComputedStyleSpy).toHaveBeenCalledTimes(0);

			getComputedStyleSpy.mockClear();
			expect(document.createElement('div')).not.toBeVisible();
			expect(getComputedStyleSpy).toHaveBeenCalledTimes(0);

			const openPopover = screen.getByTestId('open-popover');
			const openPopoverAncestorCount = countAncestors({ element: openPopover });
			getComputedStyleSpy.mockClear();
			expect(openPopover).toBeVisible();
			// The open popover host skips its own style check, so only its ancestors are checked.
			expect(getComputedStyleSpy).toHaveBeenCalledTimes(openPopoverAncestorCount - 1);
		} finally {
			getComputedStyleSpy.mockRestore();
		}
	});

	// Required by @atlassian/a11y/require-jest-coverage. The matcher under test is
	// not itself a UI surface, but our open-popover fixture is a real interactive
	// element so this assertion is meaningful.
	it('open popover fixture is accessible', async () => {
		const { container } = render(<OpenPopoverFixture />);
		await expect(container).toBeAccessible();
	});
});
