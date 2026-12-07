import React, { type ContextType, PureComponent, useContext } from 'react';

import { render, screen } from '@testing-library/react';

import type { EmojiProvider } from '../../../../api/EmojiResource';
import { EmojiContext, type EmojiContextType } from '../../../../context/EmojiContext';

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
