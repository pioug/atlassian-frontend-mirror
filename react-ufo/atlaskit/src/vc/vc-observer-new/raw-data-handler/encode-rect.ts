export const encodeRect = (rect: DOMRect): [number, number, number, number] => [
	Math.round(rect.left * 10) / 10,
	Math.round(rect.top * 10) / 10,
	Math.round(rect.right * 10) / 10,
	Math.round(rect.bottom * 10) / 10,
];
