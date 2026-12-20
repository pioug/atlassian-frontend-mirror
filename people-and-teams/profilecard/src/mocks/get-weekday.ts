import { random } from './random';

export const getWeekday = (): { index: number; string: string } => {
	const array = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
	const index = random(6);

	return {
		index,
		// @ts-expect-error - TS2322 - Type 'string | undefined' is not assignable to type 'string'.
		string: array[index],
	};
};
