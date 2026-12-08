import React, { type ContextType, PureComponent, useContext } from 'react';

import { render, renderHook, screen } from '@testing-library/react';

import type { EmojiProvider } from '../../../../api/EmojiResource';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import { EmojiContext, type EmojiContextType } from '../../../../context/EmojiContext';
import { EmojiContextProvider } from '../../../../context/EmojiContextProvider';
import { useEmojiContext } from '../../../../hooks/useEmojiContext';

const createContextValue = (label: string): NonNullable<EmojiContextType> => ({
	emoji: {
		emojiProvider: { label } as unknown as EmojiProvider,
	},
});

const describeContext = (context: EmojiContextType): string =>
	context
		? `provider: ${(context.emoji.emojiProvider as unknown as { label: string }).label}`
		: 'no emoji context';

const HookConsumer = () => <p>{describeContext(useContext(EmojiContext))}</p>;

class ClassConsumer extends PureComponent {
	static contextType = EmojiContext;
	context!: ContextType<typeof EmojiContext>;

	render() {
		return <p>{describeContext(this.context)}</p>;
	}
}

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('EmojiContext', () => {
	describe('without a provider', () => {
		it('should default to null for useContext consumers', () => {
			let captured: EmojiContextType | undefined;
			const Capture = () => {
				captured = useContext(EmojiContext);
				return null;
			};

			render(<Capture />);

			expect(captured).toBeNull();
		});

		it('should default to null for class consumers', () => {
			render(<ClassConsumer />);

			expect(screen.getByText('no emoji context')).toBeInTheDocument();
		});

		it('should default to null for render prop consumers', () => {
			const renderProp = jest.fn(() => null);

			render(<EmojiContext.Consumer>{renderProp}</EmojiContext.Consumer>);

			expect(renderProp).toHaveBeenCalledWith(null);
		});
	});

	describe('with a provider', () => {
		it('should supply the exact value object to useContext consumers', () => {
			const value = createContextValue('exact');
			let captured: EmojiContextType | undefined;
			const Capture = () => {
				captured = useContext(EmojiContext);
				return null;
			};

			render(
				<EmojiContext.Provider value={value}>
					<Capture />
				</EmojiContext.Provider>,
			);

			expect(captured).toBe(value);
		});

		it('should supply the value to class consumers', () => {
			render(
				<EmojiContext.Provider value={createContextValue('for class')}>
					<ClassConsumer />
				</EmojiContext.Provider>,
			);

			expect(screen.getByText('provider: for class')).toBeInTheDocument();
		});

		it('should supply the value to render prop consumers', () => {
			const value = createContextValue('for render prop');
			const renderProp = jest.fn(() => null);

			render(
				<EmojiContext.Provider value={value}>
					<EmojiContext.Consumer>{renderProp}</EmojiContext.Consumer>
				</EmojiContext.Provider>,
			);

			expect(renderProp).toHaveBeenCalledWith(value);
		});

		it('should supply the value to deeply nested consumers', () => {
			render(
				<EmojiContext.Provider value={createContextValue('deep')}>
					<div>
						<section>
							<HookConsumer />
						</section>
					</div>
				</EmojiContext.Provider>,
			);

			expect(screen.getByText('provider: deep')).toBeInTheDocument();
		});

		it('should allow a provider to supply an explicit null value', () => {
			render(
				<EmojiContext.Provider value={createContextValue('outer')}>
					<EmojiContext.Provider value={null}>
						<HookConsumer />
					</EmojiContext.Provider>
				</EmojiContext.Provider>,
			);

			expect(screen.getByText('no emoji context')).toBeInTheDocument();
		});

		it('should give each consumer the value of its nearest provider', () => {
			render(
				<EmojiContext.Provider value={createContextValue('outer')}>
					<HookConsumer />
					<EmojiContext.Provider value={createContextValue('inner')}>
						<HookConsumer />
					</EmojiContext.Provider>
				</EmojiContext.Provider>,
			);

			expect(screen.getByText('provider: outer')).toBeInTheDocument();
			expect(screen.getByText('provider: inner')).toBeInTheDocument();
		});

		it('should update consumers when the provided value changes', () => {
			const { rerender } = render(
				<EmojiContext.Provider value={createContextValue('before')}>
					<HookConsumer />
					<ClassConsumer />
				</EmojiContext.Provider>,
			);
			expect(screen.getAllByText('provider: before')).toHaveLength(2);

			rerender(
				<EmojiContext.Provider value={createContextValue('after')}>
					<HookConsumer />
					<ClassConsumer />
				</EmojiContext.Provider>,
			);

			expect(screen.getAllByText('provider: after')).toHaveLength(2);
			expect(screen.queryByText('provider: before')).not.toBeInTheDocument();
		});

		it('should fall back to null for consumers once the provider is removed', () => {
			const { rerender } = render(
				<EmojiContext.Provider value={createContextValue('temporary')}>
					<HookConsumer />
				</EmojiContext.Provider>,
			);

			rerender(<HookConsumer />);

			expect(screen.getByText('no emoji context')).toBeInTheDocument();
		});
	});
});

const createEmojiProvider = (): EmojiProvider =>
	({
		fetchEmojiProvider: jest.fn().mockResolvedValue(undefined),
	}) as unknown as EmojiProvider;

describe('useEmojiContext', () => {
	it('should return null when used outside of any emoji context provider', () => {
		const { result } = renderHook(() => useEmojiContext());

		expect(result.current).toBeNull();
	});

	it('should not throw when used outside of any emoji context provider', () => {
		expect(() => renderHook(() => useEmojiContext())).not.toThrow();
	});

	it('should return null when the nearest provider supplies a null value', () => {
		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={null}>{children}</EmojiContext.Provider>
			),
		});

		expect(result.current).toBeNull();
	});

	it('should return the exact context value supplied by EmojiContext.Provider', () => {
		const contextValue: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={contextValue}>{children}</EmojiContext.Provider>
			),
		});

		expect(result.current).toBe(contextValue);
	});

	it('should return the context value supplied through EmojiContextProvider', () => {
		const contextValue: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContextProvider emojiContextValue={contextValue}>{children}</EmojiContextProvider>
			),
		});

		expect(result.current).toBe(contextValue);
	});

	it('should expose the emoji provider and credit status callback given to EmojiCommonProvider', () => {
		const emojiProvider = createEmojiProvider();
		const getAICreditStatus = jest.fn();

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiCommonProvider emojiProvider={emojiProvider} getAICreditStatus={getAICreditStatus}>
					{children}
				</EmojiCommonProvider>
			),
		});

		expect(result.current?.emoji.emojiProvider).toBe(emojiProvider);
		expect(result.current?.emoji.getAICreditStatus).toBe(getAICreditStatus);
	});

	it('should return null under an EmojiCommonProvider that has no emoji provider', () => {
		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiCommonProvider>{children}</EmojiCommonProvider>
			),
		});

		expect(result.current).toBeNull();
	});

	it('should return the value of the nearest provider when providers are nested', () => {
		const outer: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };
		const inner: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };

		const { result } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={outer}>
					<EmojiContext.Provider value={inner}>{children}</EmojiContext.Provider>
				</EmojiContext.Provider>
			),
		});

		expect(result.current).toBe(inner);
	});

	it('should return the new value when the provided context value changes', () => {
		const first: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };
		const second: EmojiContextType = { emoji: { emojiProvider: createEmojiProvider() } };
		let current: EmojiContextType = first;

		const { result, rerender } = renderHook(() => useEmojiContext(), {
			wrapper: ({ children }: React.PropsWithChildren<{}>) => (
				<EmojiContext.Provider value={current}>{children}</EmojiContext.Provider>
			),
		});
		expect(result.current).toBe(first);

		current = second;
		rerender();
		expect(result.current).toBe(second);

		current = null;
		rerender();
		expect(result.current).toBeNull();
	});
});
