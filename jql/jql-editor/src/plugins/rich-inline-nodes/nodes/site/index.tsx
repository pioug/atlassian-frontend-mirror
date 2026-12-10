import type { JQLNodeSpec } from '../types';
import { SiteNode } from './site-node';
import type { Props } from './types';

export const site: JQLNodeSpec<Props> = {
	component: SiteNode,
	attrs: {
		id: {},
		name: {},
		fieldName: {},
	},
};
