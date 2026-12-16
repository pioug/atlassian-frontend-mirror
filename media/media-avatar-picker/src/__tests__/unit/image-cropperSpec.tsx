import React, { createRef } from 'react';

import { fireEvent, screen } from '@testing-library/react';
import { IntlProvider } from 'react-intl';

import { renderWithIntl } from '@atlaskit/media-test-helpers/renderWithIntl';
import { smallImage } from '@atlaskit/media-test-helpers/smallImageURI';

import { ERROR } from '../../avatar-picker-dialog';
import ImageCropper, { type ImageCropperProp } from '../../image-cropper';

const imageWidth = 600;
const imageHeight = 400;
const imageSource = smallImage;
const top = 10;
const left = 20;
const containerSize = 400;

describe('Image cropper', () => {
	const createComponent = (props = {}) => {
		const onDragStartedSpy = jest.fn();
		const onImageLoadedSpy = jest.fn();
		const onLoadSpy = jest.fn();
		const onRemoveImageSpy = jest.fn();
		const onImageErrorSpy = jest.fn();

		const allProps: ImageCropperProp = {
			imageSource,
			containerSize,
			top,
			left,
			onDragStarted: onDragStartedSpy,
			onImageLoaded: onImageLoadedSpy,
			onRemoveImage: onRemoveImageSpy,
			onImageError: onImageErrorSpy,
			imageOrientation: 1,
			...props,
		};
		const { container } = renderWithIntl(<ImageCropper {...allProps} />);
		const img = container.querySelector('img');
		const imgContainer = container.querySelector('#image-container');
		const containerEl = container.querySelector('#container');
		const removeImageButton = container.querySelector('#remove-image-button');
		const dragOverlay = container.querySelector('#drag-overlay');

		return {
			onDragStartedSpy,
			onImageLoadedSpy,
			onLoadSpy,
			onRemoveImageSpy,
			onImageErrorSpy,
			container,
			img,
			imgContainer,
			containerEl,
			removeImageButton,
			dragOverlay,
		};
	};

	describe('with image width', () => {
		describe("image tag and it's container", () => {
			it('should have defined source', () => {
				const { img } = createComponent({ imageWidth });

				expect(img?.getAttribute('src')).toBe(imageSource);
			});

			it('should have defined position', () => {
				const { img, imgContainer } = createComponent({ imageWidth });

				expect(imgContainer).toBeInTheDocument();
				expect(getComputedStyle(imgContainer!)).toMatchObject({
					top: `${top}px`,
					left: `${left}px`,
				});

				expect(img?.style.height).toBe('100%');
			});
		});

		describe('container', () => {
			it('should have defined size', () => {
				const { containerEl } = createComponent({ imageWidth });

				expect(containerEl).toBeInTheDocument();
				expect(getComputedStyle(containerEl!)).toMatchObject({
					width: `${containerSize}px`,
					height: `${containerSize}px`,
				});
			});
		});

		it('should call onDragging callback', () => {
			const { dragOverlay, onDragStartedSpy } = createComponent({ imageWidth });

			expect(dragOverlay).toBeInTheDocument();
			fireEvent.mouseDown(dragOverlay!);
			expect(onDragStartedSpy).toHaveBeenCalledTimes(1);
		});
	});

	describe('without image width', () => {
		it('should call onImageLoaded when image is loaded', () => {
			const { img, onImageLoadedSpy } = createComponent({ imageWidth });

			expect(img).toBeInTheDocument();
			// Set natural dimensions (browser sets these on load)
			Object.defineProperty(img!, 'naturalWidth', { value: imageWidth });
			Object.defineProperty(img!, 'naturalHeight', { value: imageHeight });
			// MediaImage calls onImageLoad on img load event - fire it to trigger the callback
			fireEvent.load(img!);

			expect(onImageLoadedSpy).toHaveBeenCalledTimes(1);
			expect(onImageLoadedSpy).toHaveBeenCalledWith(img);
		});
	});

	describe('when an image is removed', () => {
		it('should call onRemoveImage prop when cross clicked', () => {
			const { removeImageButton, onRemoveImageSpy } = createComponent({
				imageWidth,
			});

			expect(removeImageButton).toBeInTheDocument();
			fireEvent.click(removeImageButton!);
			expect(onRemoveImageSpy).toHaveBeenCalledTimes(1);
		});
	});

	describe('cropAreaRef', () => {
		const renderCropper = (props: Partial<ImageCropperProp> = {}) => {
			const cropAreaRef = createRef<HTMLDivElement>();
			const allProps: ImageCropperProp = {
				imageSource,
				containerSize,
				top,
				left,
				imageWidth,
				onImageLoaded: jest.fn(),
				onRemoveImage: jest.fn(),
				onImageError: jest.fn(),
				imageOrientation: 1,
				cropAreaRef,
				...props,
			};
			const result = renderWithIntl(<ImageCropper {...allProps} />);
			const rerender = (nextProps: Partial<ImageCropperProp>) =>
				result.rerender(
					<IntlProvider locale="en">
						<ImageCropper {...allProps} {...nextProps} />
					</IntlProvider>,
				);

			return { ...result, cropAreaRef, rerender };
		};

		it.each([
			['rectangular', false],
			['circular', true],
		])('points at the focusable crop area of a %s mask', (_shape, isCircularMask) => {
			const { cropAreaRef } = renderCropper({ isCircularMask });
			const cropArea = screen.getByTestId('image-cropper-mask');

			expect(cropAreaRef.current).toBe(cropArea);
			expect(cropArea).toHaveAttribute('tabindex', '0');
			expect(cropArea).toHaveAttribute('role', 'button');

			cropAreaRef.current?.focus();
			expect(cropArea).toHaveFocus();
		});

		it('still points at the crop area after the mask shape changes', () => {
			const { cropAreaRef, rerender } = renderCropper({ isCircularMask: false });

			rerender({ isCircularMask: true });

			expect(cropAreaRef.current).toBe(screen.getByTestId('image-cropper-mask'));
		});

		it('is cleared when the cropper unmounts', () => {
			const { cropAreaRef, unmount } = renderCropper();
			expect(cropAreaRef.current).not.toBeNull();

			unmount();

			expect(cropAreaRef.current).toBeNull();
		});
	});

	describe('image errors', () => {
		const badImageURI = 'data:image/png;base64,bm90IGFuIGltYWdl=='; // === base64 data = btoa("not an image")

		it('should call onImageError prop with url error message when bad image url given', () => {
			const { onImageErrorSpy } = createComponent({
				imageSource: 'some-bad-url',
			});
			expect(onImageErrorSpy).toHaveBeenCalledTimes(1);
			expect(onImageErrorSpy).toHaveBeenCalledWith(ERROR.URL.defaultMessage);
		});

		it('should call onImageError prop with bad format message when bad image url given', () => {
			const { img, onImageErrorSpy } = createComponent({
				imageSource: badImageURI,
			});

			expect(img).toBeInTheDocument();
			fireEvent.error(img!);

			expect(onImageErrorSpy).toHaveBeenCalledTimes(1);
			expect(onImageErrorSpy).toHaveBeenCalledWith(ERROR.FORMAT.defaultMessage);
		});
	});
});
