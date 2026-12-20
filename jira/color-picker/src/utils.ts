import memoizeOne, { type MemoizedFn } from 'memoize-one';

import { COLOR_CARD_SIZE } from './constants';
import { Mode, type Color, type Palette } from './types';

export const getWidth = (cols: number, mode?: Mode): number => {
	const width = cols * (COLOR_CARD_SIZE + 4);

	return mode === Mode.Standard ? width + 8 : width;
};

export const getOptions: MemoizedFn<
	(
		palette: Palette,
		selectedColor?: string,
		showDefaultSwatchColor?: boolean,
	) => {
		options: Palette;
		value: Color;
		focusedItemIndex: number;
	}
> = memoizeOne(
	(
		palette: Palette,
		selectedColor?: string,
		showDefaultSwatchColor?: boolean,
	): {
		options: Palette;
		value: Color;
		focusedItemIndex: number;
	} => {
		let focusedItemIndex = 0;
		let defaultSelectedColor = palette[0];
		if (!showDefaultSwatchColor) {
			defaultSelectedColor = { label: '', value: '' };
		}
		const value =
			palette.find((color, index) => {
				if (color.value === selectedColor) {
					focusedItemIndex = index;
					return true;
				}

				return false;
			}) || defaultSelectedColor;

		return {
			options: palette,
			// @ts-expect-error - TS2322 - FUN-1770: indexed values may be undefined with noUncheckedIndexedAccess.
			value,
			focusedItemIndex,
		};
	},
);
