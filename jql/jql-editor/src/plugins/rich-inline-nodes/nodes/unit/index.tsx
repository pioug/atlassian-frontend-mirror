import type { JQLNodeSpec } from '../types';
import type { Props } from './types';
import { UnitNode } from './unit-node';

export const unit: JQLNodeSpec<Props> = {
	component: UnitNode,
	attrs: {
		id: {},
		name: {},
		fieldName: {},
	},
};
