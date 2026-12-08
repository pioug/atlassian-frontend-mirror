import { createContext } from 'react';

import { type FormApi } from 'final-form';

import type { GetCurrentValue, RegisterField, RegisterFieldValidator } from './types';

/**
 * __Form context__
 *
 * A form context creates a context for the field values and allows them to be accessed by the children.
 */
export const FormContext: React.Context<{
	registerField: RegisterField;
	registerFieldValidator: RegisterFieldValidator;
	getCurrentValue: GetCurrentValue;
	subscribe: FormApi['subscribe'];
	errorMessageLabel?: string;
	validMessageLabel?: string;
}> = createContext<{
	registerField: RegisterField;
	registerFieldValidator: RegisterFieldValidator;
	getCurrentValue: GetCurrentValue;
	subscribe: FormApi['subscribe'];
	errorMessageLabel?: string;
	validMessageLabel?: string;
}>({
	registerField: function () {
		return () => {};
	},
	registerFieldValidator: function () {
		return () => {};
	},
	getCurrentValue: () => undefined,
	subscribe: function () {
		return () => {};
	},
});
