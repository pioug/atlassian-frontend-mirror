import { fg } from '@atlaskit/platform-feature-flags/fg';

import { functionWithCondition } from '../function-with-condition/functionWithCondition';

export const functionWithFG = <Fn extends (...args: any[]) => any>(
	featureFlagName: string,
	functionTrue: Fn,
	functionFalse: Fn,
): Fn => functionWithCondition(() => fg(featureFlagName), functionTrue, functionFalse);
