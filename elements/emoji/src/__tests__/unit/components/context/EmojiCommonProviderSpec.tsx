import React, { useContext, useEffect, useState } from 'react';

import { render, screen } from '@testing-library/react';
import * as sinon from 'sinon';

import { type EmojiProvider, EmojiResource } from '../../../../api/EmojiResource';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import { EmojiContext, type EmojiContextType } from '../../../../context/EmojiContext';

export const RenderContextStub = (): React.JSX.Element => {
	const stubbedContext = useContext(EmojiContext);
	const [contextState, setContextState] = useState('');

	useEffect(() => {
		if (!stubbedContext) {
			return setContextState('context null');
		} else if (typeof stubbedContext.emoji.emojiProvider === 'string') {
			return setContextState('context legacy');
		}
		setContextState('context prop');
	}, [stubbedContext]);

	return <p>{contextState}</p>;
};

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('<EmojiResourceProvider />', () => {
	test('renders children without context if no context is found', () => {
		const result = render(
			<EmojiCommonProvider>
				<RenderContextStub />
			</EmojiCommonProvider>,
		);
		expect(result.getByText('context null')).not.toBeNull();
	});
	test('provides prop context if no legacy context is provided', () => {
		const emojiProviderStub: sinon.SinonStubbedInstance<EmojiResource> =
			sinon.createStubInstance(EmojiResource);

		const result = render(
			<EmojiCommonProvider emojiProvider={emojiProviderStub}>
				<RenderContextStub />
			</EmojiCommonProvider>,
		);

		expect(result.getByText('context prop')).not.toBeNull();
	});
});

const CreditStatus = () => {
	const context = useContext(EmojiContext);
	const status = context?.emoji.getAICreditStatus?.({ featureName: 'emojiPicker-createEmoji' });
	return <p>{status ? (status.isBlocked ? 'blocked' : 'allowed') : 'no check'}</p>;
};

it('updates the credit callback without fetching the emoji resource again', () => {
	const emojiProvider = sinon.createStubInstance(EmojiResource);
	const blocked = jest.fn(() => ({ isBlocked: true as const, renderCustomContent: () => null }));
	const allowed = jest.fn(() => ({ isBlocked: false as const }));
	const { getByText, rerender } = render(
		<EmojiCommonProvider emojiProvider={emojiProvider} getAICreditStatus={blocked}>
			<CreditStatus />
		</EmojiCommonProvider>,
	);
	expect(getByText('blocked')).toBeInTheDocument();
	expect(blocked).toHaveBeenCalledWith({ featureName: 'emojiPicker-createEmoji' });
	expect(emojiProvider.fetchEmojiProvider.callCount).toBe(1);
	rerender(
		<EmojiCommonProvider emojiProvider={emojiProvider} getAICreditStatus={allowed}>
			<CreditStatus />
		</EmojiCommonProvider>,
	);
	expect(getByText('allowed')).toBeInTheDocument();
	expect(allowed).toHaveBeenCalledWith({ featureName: 'emojiPicker-createEmoji' });
	rerender(
		<EmojiCommonProvider emojiProvider={emojiProvider}>
			<CreditStatus />
		</EmojiCommonProvider>,
	);
	expect(getByText('no check')).toBeInTheDocument();
	expect(emojiProvider.fetchEmojiProvider.callCount).toBe(1);
});

describe('EmojiCommonProvider context value', () => {
	const createEmojiProvider = (): EmojiProvider =>
		({
			fetchEmojiProvider: jest.fn().mockResolvedValue(undefined),
		}) as unknown as EmojiProvider;

	const renderWithCapture = (props: {
		emojiProvider?: EmojiProvider;
		getAICreditStatus?: React.ComponentProps<typeof EmojiCommonProvider>['getAICreditStatus'];
	}) => {
		const captured: EmojiContextType[] = [];
		const Capture = () => {
			captured.push(useContext(EmojiContext));
			return <p>captured child</p>;
		};
		const ui = (nextProps: typeof props) => (
			<EmojiCommonProvider {...nextProps}>
				<Capture />
			</EmojiCommonProvider>
		);
		const result = render(ui(props));
		return {
			latest: () => captured[captured.length - 1],
			rerender: (nextProps: typeof props) => result.rerender(ui(nextProps)),
		};
	};

	it('renders its children when there is no emoji provider', () => {
		render(
			<EmojiCommonProvider>
				<p>first child</p>
				<p>second child</p>
			</EmojiCommonProvider>,
		);

		expect(screen.getByText('first child')).toBeInTheDocument();
		expect(screen.getByText('second child')).toBeInTheDocument();
	});

	it('renders its children when there is an emoji provider', () => {
		render(
			<EmojiCommonProvider emojiProvider={createEmojiProvider()}>
				<p>first child</p>
				<p>second child</p>
			</EmojiCommonProvider>,
		);

		expect(screen.getByText('first child')).toBeInTheDocument();
		expect(screen.getByText('second child')).toBeInTheDocument();
	});

	it('renders nothing without children', () => {
		const { container } = render(<EmojiCommonProvider emojiProvider={createEmojiProvider()} />);

		expect(container).toBeEmptyDOMElement();
	});

	it('provides the given emoji provider instance through the context', () => {
		const emojiProvider = createEmojiProvider();

		const { latest } = renderWithCapture({ emojiProvider });

		expect(latest()?.emoji.emojiProvider).toBe(emojiProvider);
	});

	it('provides the given credit status callback through the context', () => {
		const getAICreditStatus = jest.fn();

		const { latest } = renderWithCapture({
			emojiProvider: createEmojiProvider(),
			getAICreditStatus,
		});

		expect(latest()?.emoji.getAICreditStatus).toBe(getAICreditStatus);
	});

	it('leaves the credit status callback undefined when it is not given', () => {
		const { latest } = renderWithCapture({ emojiProvider: createEmojiProvider() });

		expect(latest()?.emoji.getAICreditStatus).toBeUndefined();
	});

	it('provides no context when only a credit status callback is given', () => {
		const { latest } = renderWithCapture({ getAICreditStatus: jest.fn() });

		expect(latest()).toBeNull();
	});

	it('does not override an outer emoji context when it has no emoji provider itself', () => {
		const outerProvider = createEmojiProvider();
		const seen: EmojiContextType[] = [];
		const Capture = () => {
			seen.push(useContext(EmojiContext));
			return null;
		};

		render(
			<EmojiCommonProvider emojiProvider={outerProvider}>
				<EmojiCommonProvider>
					<Capture />
				</EmojiCommonProvider>
			</EmojiCommonProvider>,
		);

		expect(seen[seen.length - 1]?.emoji.emojiProvider).toBe(outerProvider);
	});

	it('overrides an outer emoji context when it has its own emoji provider', () => {
		const outerProvider = createEmojiProvider();
		const innerProvider = createEmojiProvider();
		const seen: EmojiContextType[] = [];
		const Capture = () => {
			seen.push(useContext(EmojiContext));
			return null;
		};

		render(
			<EmojiCommonProvider emojiProvider={outerProvider}>
				<EmojiCommonProvider emojiProvider={innerProvider}>
					<Capture />
				</EmojiCommonProvider>
			</EmojiCommonProvider>,
		);

		expect(seen[seen.length - 1]?.emoji.emojiProvider).toBe(innerProvider);
	});

	it('keeps the same context value object when re-rendered with the same props', () => {
		const emojiProvider = createEmojiProvider();
		const getAICreditStatus = jest.fn();
		const { latest, rerender } = renderWithCapture({ emojiProvider, getAICreditStatus });
		const initialValue = latest();

		rerender({ emojiProvider, getAICreditStatus });

		expect(latest()).toBe(initialValue);
	});

	it('provides a new context value when the emoji provider changes', () => {
		const firstProvider = createEmojiProvider();
		const secondProvider = createEmojiProvider();
		const { latest, rerender } = renderWithCapture({ emojiProvider: firstProvider });
		const initialValue = latest();

		rerender({ emojiProvider: secondProvider });

		expect(latest()).not.toBe(initialValue);
		expect(latest()?.emoji.emojiProvider).toBe(secondProvider);
	});

	it('fetches each emoji provider once as the provider changes', () => {
		const firstProvider = createEmojiProvider();
		const secondProvider = createEmojiProvider();
		const { rerender } = renderWithCapture({ emojiProvider: firstProvider });

		rerender({ emojiProvider: firstProvider });
		rerender({ emojiProvider: secondProvider });

		expect(firstProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
		expect(secondProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
	});

	it('stops providing a context when the emoji provider is removed', () => {
		const { latest, rerender } = renderWithCapture({ emojiProvider: createEmojiProvider() });
		expect(latest()).not.toBeNull();

		rerender({});

		expect(latest()).toBeNull();
		expect(screen.getByText('captured child')).toBeInTheDocument();
	});

	it('starts providing a context and fetching when an emoji provider is added later', () => {
		const emojiProvider = createEmojiProvider();
		const { latest, rerender } = renderWithCapture({});
		expect(latest()).toBeNull();

		rerender({ emojiProvider });

		expect(latest()?.emoji.emojiProvider).toBe(emojiProvider);
		expect(emojiProvider.fetchEmojiProvider).toHaveBeenCalledTimes(1);
	});
});
