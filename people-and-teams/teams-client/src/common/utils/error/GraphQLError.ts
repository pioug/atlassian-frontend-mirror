import { CommonError } from './CommonError';
import type { ErrorData } from './index';

// Graphql Errors
interface ResultErrorData {
	category: string;
	message: string;
	fields?: object;
}

export class GraphQLError extends CommonError {
	fields?: any; // tslint:disable-line no-any
	category?: string;

	constructor({ message, category = 'default', fields }: Partial<ResultErrorData>) {
		super(message);
		Object.setPrototypeOf(this, GraphQLError.prototype);

		this.category = category;

		if (fields) {
			this.fields = fields;
		}
	}

	static from = (rawErrors: ErrorData[]): GraphQLError => {
		const firstError = rawErrors[0];

		const errorData: ResultErrorData = {
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			category: firstError.category,
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			message: firstError.message,
		};

		// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
		if (firstError.fields) {
			// @ts-expect-error - TS18048 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
			errorData.fields = firstError.fields.reduce<Record<string, string>>((obj, item) => {
				obj[item.field] = item.message;
				return obj;
			}, {});
		}

		return new GraphQLError(errorData);
	};
}
