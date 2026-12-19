export const buildContentExpression = (expr: Array<string>, operator?: string): string => {
	const exprs = Array(...new Set(expr));
	let expression = exprs.length === 1 ? exprs[0] : `(${exprs.join(' | ')})`;
	if (operator) {
		expression = `${expression}${operator}`;
	}
	// @ts-expect-error TS2322: current noUncheckedIndexedAccess diagnostic.
	return expression;
};
