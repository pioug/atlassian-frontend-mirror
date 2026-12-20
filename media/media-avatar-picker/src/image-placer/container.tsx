/**
 * The Container is responsible for implementing the mouse/touch events.
 * This way, you can still move the image without clicking directly on it.
 */
import React from 'react';

import { Vector2 } from '@atlaskit/media-ui/vector2';

import { ContainerWrapper } from './containerWrapper';

export interface ImagePlacerContainerProps {
	children?: React.ReactNode;
	width: number;
	height: number;
	margin: number;
	onDragStart: () => void;
	onDragMove: (delta: Vector2) => void;
	onWheel: (delta: number) => void;
}

export class ImagePlacerContainer extends React.Component<ImagePlacerContainerProps, {}> {
	private dragClientStart?: Vector2;

	componentDidMount(): void {
		if (this.isTouch) {
			document.addEventListener('touchmove', this.onTouchMove);
			document.addEventListener('touchend', this.onMouseUp);
			document.addEventListener('touchcancel', this.onMouseUp);
		} else {
			document.addEventListener('mousemove', this.onMouseMove);
			document.addEventListener('mouseup', this.onMouseUp);
		}
	}

	componentWillUnmount(): void {
		if (this.isTouch) {
			document.removeEventListener('touchmove', this.onTouchMove);
			document.removeEventListener('touchend', this.onMouseUp);
			document.removeEventListener('touchcancel', this.onMouseUp);
		} else {
			document.removeEventListener('mousemove', this.onMouseMove);
			document.removeEventListener('mouseup', this.onMouseUp);
		}
	}

	get isDragging(): boolean {
		return this.dragClientStart !== undefined;
	}

	get isTouch(): boolean {
		return window.hasOwnProperty('ontouchstart');
	}

	onMouseDown = (e: React.MouseEvent<HTMLDivElement>): void => {
		if (e.button === 2) {
			return;
		}
		this.dragClientStart = new Vector2(e.clientX, e.clientY);
		this.props.onDragStart();
	};

	onTouchStart = (e: React.TouchEvent<HTMLDivElement>): void => {
		if (e.touches && e.touches.length >= 1) {
			const touch = e.touches[0];
			// @ts-expect-error - TS18048 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
			this.dragClientStart = new Vector2(touch.clientX, touch.clientY);
			this.props.onDragStart();
		}
	};

	onMouseMove = (e: MouseEvent): void => {
		const { dragClientStart } = this;
		if (dragClientStart) {
			const delta = new Vector2(e.clientX - dragClientStart.x, e.clientY - dragClientStart.y);
			this.props.onDragMove(delta);
		}
	};

	onTouchMove = (e: TouchEvent): void => {
		const { dragClientStart } = this;
		if (e.touches && e.touches.length >= 1) {
			const touch = e.touches[0];
			if (touch && dragClientStart) {
				const delta = new Vector2(
					touch.clientX - dragClientStart.x,
					touch.clientY - dragClientStart.y,
				);
				this.props.onDragMove(delta);
			}
		}
	};

	onMouseUp = (): void => {
		delete this.dragClientStart;
	};

	onWheel = (e: React.WheelEvent<HTMLDivElement>): void => {
		this.props.onWheel(e.deltaY);
	};

	render(): React.JSX.Element {
		const isTouch = this.isTouch;
		const { width, height, children, margin } = this.props;
		const onMouseDown = isTouch ? undefined : this.onMouseDown;
		const onTouchStart = isTouch ? this.onTouchStart : undefined;

		return (
			<ContainerWrapper
				width={width}
				height={height}
				margin={margin}
				onMouseDown={onMouseDown}
				onTouchStart={onTouchStart}
				onWheel={this.onWheel}
				id="container-wrapper"
			>
				{children}
			</ContainerWrapper>
		);
	}
}
