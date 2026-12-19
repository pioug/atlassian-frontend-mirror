export function median(array: number[]): number {
	const middle = Math.floor(array.length / 2);
	const sortedArray = [...array].sort((a, b) => a - b);

	return array.length % 2 !== 0
		? // @ts-expect-error TS2322 - sorting preserves the input length, so the middle index exists
			sortedArray[middle]
		: // @ts-expect-error TS2532 - even-length input supplies both middle indices after sorting
			(sortedArray[middle - 1] + sortedArray[middle]) / 2;
}
