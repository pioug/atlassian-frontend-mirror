import type { ComponentType, FC, PropsWithoutRef, PropsWithRef } from 'react';

import { fg } from '@atlaskit/platform-feature-flags/fg';

import { componentWithCondition, type GetRefAttributes } from '../component-with-condition';

export const componentWithFG = <A extends NonNullable<unknown>, B extends NonNullable<unknown>>(
	featureFlagName: string,
	ComponentTrue: ComponentType<A>,
	ComponentFalse: ComponentType<B>,
): FC<
	PropsWithoutRef<A> & PropsWithoutRef<B> & GetRefAttributes<PropsWithRef<A>, PropsWithRef<B>>
	// eslint-disable-next-line @atlaskit/platform/static-feature-flags -- Existing violation exposed by feature-gate subpath linting.
> => componentWithCondition(() => fg(featureFlagName), ComponentTrue, ComponentFalse);
