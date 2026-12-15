import { expandPlugin as singlePlayerExpandPlugin } from './singlePlayerExpand/plugin';
import type { ExpandPlugin } from './types';

export const expandPlugin: ExpandPlugin = ({ config: options = {}, api }) => {
	return singlePlayerExpandPlugin({ config: options, api });
};
