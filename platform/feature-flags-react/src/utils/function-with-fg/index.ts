import { fg } from '@atlaskit/platform-feature-flags/fg';

import { functionWithCondition } from '../function-with-condition/functionWithCondition';

export const functionWithFG = <Fn extends (...args: any[]) => any>(
	featureFlagName: string,
	functionTrue: Fn,
	functionFalse: Fn,
	// eslint-disable-next-line @atlaskit/platform/static-feature-flags -- Existing violation exposed by feature-gate subpath linting.
): Fn => functionWithCondition(() => fg(featureFlagName), functionTrue, functionFalse);
