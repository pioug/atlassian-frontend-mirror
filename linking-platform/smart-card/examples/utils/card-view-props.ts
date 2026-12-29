import type { CardProviderProps as ProviderProps } from '@atlaskit/link-provider/types';
import type { CardProps } from '@atlaskit/smart-card/card/lazy';

type XOR<T1, T2> =
	| (T1 & {
			[k in Exclude<keyof T2, keyof T1>]?: never;
	  })
	| (T2 & {
			[k in Exclude<keyof T1, keyof T2>]?: never;
	  });

export type MultiCardViewProps = Partial<
	Pick<ProviderProps, 'client' | 'product' | 'rovoOptions'>
> &
	Omit<CardProps, 'url'> &
	XOR<{ urls?: string[] }, { url?: string }>;
