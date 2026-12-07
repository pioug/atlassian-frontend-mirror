import React, { PureComponent, type ContextType, useContext } from 'react';

import { render, screen, waitFor } from '@testing-library/react';
import * as sinon from 'sinon';

import EmojiResource, { type EmojiProvider } from '../../../../api/EmojiResource';
import { EmojiContext } from '../../../../context/EmojiContext';
import { EmojiContextProvider } from '../../../../context/EmojiContextProvider';
import { enableLogger } from '../../../../util/logger';

jest.mock('../../../../api/EmojiResource');

class ClassContextChild extends PureComponent {
	static contextType = EmojiContext;
	context!: ContextType<typeof EmojiContext>;

	render() {
		const emoji = this.context?.emoji.emojiProvider.findByShortName('foo');
		return <span>{JSON.stringify(emoji)}</span>;
	}
}

const FunctionContextChild = () => {
	const emojiContext = useContext(EmojiContext);
	const emoji = emojiContext?.emoji.emojiProvider.findByShortName('foo');
	return <span>{JSON.stringify(emoji)}</span>;
};

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('the emoji context provider', () => {
	let emojiProviderStub: sinon.SinonStubbedInstance<EmojiResource>;
	beforeEach(() => {
		emojiProviderStub = sinon.createStubInstance(EmojiResource);
	});

	afterEach(() => {
		jest.resetAllMocks();
	});

	it('passes down the emoji context into functional components', () => {
		emojiProviderStub.findByShortName.returns('foo-stubbed');
		const emojiContextValue = {
			emoji: {
				emojiProvider: emojiProviderStub,
			},
		};

		render(
			<EmojiContextProvider emojiContextValue={emojiContextValue}>
				<FunctionContextChild />
			</EmojiContextProvider>,
		);

		expect(screen.getByText('"foo-stubbed"')).toBeInTheDocument();
	});

	it('passed down the emoji context into class based components', () => {
		emojiProviderStub.findByShortName.returns('foo-stubbed');
		const emojiContextValue = {
			emoji: {
				emojiProvider: emojiProviderStub,
			},
		};

		render(
			<EmojiContextProvider emojiContextValue={emojiContextValue}>
				<ClassContextChild />
			</EmojiContextProvider>,
		);

		expect(screen.getByText('"foo-stubbed"')).toBeInTheDocument();
	});

	it('does not fetch providers if fetching on demand only', async () => {
		const onlyFetchOnDemand = true;
		const newEmojiResource = new EmojiResource({
			providers: [
				{
					url: 'test-url',
				},
			],
			options: {
				onlyFetchOnDemand,
			},
		});
		newEmojiResource.onlyFetchOnDemand = jest.fn(() => onlyFetchOnDemand);

		const emojiContextValue = {
			emoji: {
				emojiProvider: newEmojiResource,
			},
		};

		await render(
			<EmojiContextProvider emojiContextValue={emojiContextValue}></EmojiContextProvider>,
		);

		expect(newEmojiResource.fetchEmojiProvider).not.toHaveBeenCalled();
	});

	it('does fetch providers if not fetching on demand only', async () => {
		const onlyFetchOnDemand = false;
		const newEmojiResource = new EmojiResource({
			providers: [
				{
					url: 'test-url',
				},
			],
			options: {
				onlyFetchOnDemand,
			},
		});
		newEmojiResource.onlyFetchOnDemand = jest.fn(() => onlyFetchOnDemand);

		const emojiContextValue = {
			emoji: {
				emojiProvider: newEmojiResource,
			},
		};

		await render(
			<EmojiContextProvider emojiContextValue={emojiContextValue}></EmojiContextProvider>,
		);

		expect(newEmojiResource.fetchEmojiProvider).toHaveBeenCalled();
	});
});

describe('EmojiContextProvider fetching and context value', () => {
	const createEmojiProvider = (overrides: Record<string, unknown> = {}): EmojiProvider =>
		({
			fetchEmojiProvider: jest.fn().mockResolvedValue(undefined),
			...overrides,
		}) as unknown as EmojiProvider;

	const ContextProbe = () => {
		const emojiContext = useContext(EmojiContext);
		return <span data-testid="context-probe">{emojiContext ? 'has context' : 'no context'}</span>;
	};

	it('renders its children', () => {
		render(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider: createEmojiProvider() } }}>
				<p>first child</p>
				<p>second child</p>
			</EmojiContextProvider>,
		);

		expect(screen.getByText('first child')).toBeInTheDocument();
		expect(screen.getByText('second child')).toBeInTheDocument();
	});

	it('provides the exact context value object to consumers', () => {
		const emojiContextValue = {
			emoji: { emojiProvider: createEmojiProvider(), getAICreditStatus: jest.fn() },
		};
		const seen: unknown[] = [];
		const Capture = () => {
			seen.push(useContext(EmojiContext));
			return null;
		};

		render(
			<EmojiContextProvider emojiContextValue={emojiContextValue}>
				<Capture />
			</EmojiContextProvider>,
		);

		expect(seen[seen.length - 1]).toBe(emojiContextValue);
	});

	it('renders children with a null context when the context value is null', () => {
		render(
			<EmojiContextProvider emojiContextValue={null}>
				<ContextProbe />
			</EmojiContextProvider>,
		);

		expect(screen.getByTestId('context-probe')).toHaveTextContent('no context');
	});

	it('fetches the emoji provider once on mount when the provider has no onlyFetchOnDemand method', () => {
		const emojiProvider = createEmojiProvider();

		render(<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }} />);

		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledWith();
	});

	it('asks the provider whether to fetch on demand and fetches when it answers false', () => {
		const onlyFetchOnDemand = jest.fn(() => false);
		const emojiProvider = createEmojiProvider({ onlyFetchOnDemand });

		render(<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }} />);

		expect(onlyFetchOnDemand).toHaveBeenCalledTimes(1);
		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
	});

	it('does not fetch when the provider answers that it only fetches on demand', () => {
		const onlyFetchOnDemand = jest.fn(() => true);
		const emojiProvider = createEmojiProvider({ onlyFetchOnDemand });

		render(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }}>
				<ContextProbe />
			</EmojiContextProvider>,
		);

		expect(onlyFetchOnDemand).toHaveBeenCalledTimes(1);
		expect(emojiProvider.fetchEmojiProvider).not.toHaveBeenCalled();
		expect(screen.getByTestId('context-probe')).toHaveTextContent('has context');
	});

	it('does not fetch again when re-rendered with a new context value for the same provider', () => {
		const emojiProvider = createEmojiProvider();
		const { rerender } = render(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }} />,
		);

		rerender(
			<EmojiContextProvider
				emojiContextValue={{ emoji: { emojiProvider, getAICreditStatus: jest.fn() } }}
			/>,
		);

		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
	});

	it('fetches the new provider when the emoji provider changes', () => {
		const firstProvider = createEmojiProvider();
		const secondProvider = createEmojiProvider();
		const { rerender } = render(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider: firstProvider } }} />,
		);

		rerender(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider: secondProvider } }} />,
		);

		expect(firstProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
		expect(secondProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
	});

	it('starts fetching when the context value changes from null to a provider', () => {
		const emojiProvider = createEmojiProvider();
		const { rerender } = render(
			<EmojiContextProvider emojiContextValue={null}>
				<ContextProbe />
			</EmojiContextProvider>,
		);

		rerender(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }}>
				<ContextProbe />
			</EmojiContextProvider>,
		);

		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
		expect(screen.getByTestId('context-probe')).toHaveTextContent('has context');
	});

	it('provides a null context again when the context value is removed', () => {
		const emojiProvider = createEmojiProvider();
		const { rerender } = render(
			<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }}>
				<ContextProbe />
			</EmojiContextProvider>,
		);

		rerender(
			<EmojiContextProvider emojiContextValue={null}>
				<ContextProbe />
			</EmojiContextProvider>,
		);

		expect(screen.getByTestId('context-probe')).toHaveTextContent('no context');
		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
	});

	describe('when fetching the emoji provider fails', () => {
		let consoleLog: jest.SpyInstance;

		beforeEach(() => {
			consoleLog = jest.spyOn(console, 'log').mockImplementation(() => {});
			enableLogger(true);
		});

		afterEach(() => {
			enableLogger(false);
			consoleLog.mockRestore();
		});

		it('swallows a rejected fetch, logs it for debugging and keeps rendering children', async () => {
			const error = new Error('fetch failed');
			const emojiProvider = createEmojiProvider({
				fetchEmojiProvider: jest.fn().mockRejectedValue(error),
			});

			render(
				<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }}>
					<ContextProbe />
				</EmojiContextProvider>,
			);

			await waitFor(() =>
				expect(consoleLog).toHaveBeenCalledWith(
					'fetchEmojiProvider error catched from outside',
					error,
				),
			);
			expect(screen.getByTestId('context-probe')).toHaveTextContent('has context');
		});

		it('swallows an error thrown synchronously by the fetch', async () => {
			const error = new Error('fetch threw');
			const emojiProvider = createEmojiProvider({
				fetchEmojiProvider: jest.fn(() => {
					throw error;
				}),
			});

			expect(() =>
				render(
					<EmojiContextProvider emojiContextValue={{ emoji: { emojiProvider } }}>
						<ContextProbe />
					</EmojiContextProvider>,
				),
			).not.toThrow();

			await waitFor(() =>
				expect(consoleLog).toHaveBeenCalledWith(
					'fetchEmojiProvider error catched from outside',
					error,
				),
			);
			expect(screen.getByTestId('context-probe')).toHaveTextContent('has context');
		});
	});
});
