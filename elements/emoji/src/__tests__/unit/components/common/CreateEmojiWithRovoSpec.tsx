import React from 'react';

import { act, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import * as sinon from 'sinon';

import { generateEmojiImage } from '../../../../api/ai/generateEmojiImage';
import { EmojiResource } from '../../../../api/EmojiResource';
import CreateEmojiWithRovo, {
	createEmojiWithRovoTestId,
	createEmojiWithRovoPromptTestId,
	createEmojiWithRovoGenerateTestId,
} from '../../../../components/common/CreateEmojiWithRovo';
import { EmojiCommonProvider } from '../../../../context/EmojiCommonProvider';
import type { EmojiAICreditStatus, GetAICreditStatus } from '../../../../credit-check';
import { renderWithIntl } from '../../_testing-library';

jest.mock('../../../../api/ai/generateEmojiImage', () => ({
	generateEmojiImage: jest.fn(),
}));

const mockGenerateEmojiImage = generateEmojiImage as jest.MockedFunction<typeof generateEmojiImage>;

describe('CreateEmojiWithRovo', () => {
	const contentId = 'content-123';

	const renderComponent = (
		overrides: Partial<React.ComponentProps<typeof CreateEmojiWithRovo>> & {
			getAICreditStatus?: GetAICreditStatus;
		} = {},
	) => {
		const { getAICreditStatus, ...componentProps } = overrides;
		const emojiProvider = sinon.createStubInstance(EmojiResource);
		const onEmojiGenerated = jest.fn();
		const fireAnalytics = jest.fn();
		const result = renderWithIntl(
			<EmojiCommonProvider emojiProvider={emojiProvider} getAICreditStatus={getAICreditStatus}>
				<CreateEmojiWithRovo
					contentId={contentId}
					fireAnalytics={fireAnalytics}
					onEmojiGenerated={onEmojiGenerated}
					{...componentProps}
				/>
			</EmojiCommonProvider>,
		);
		return { onEmojiGenerated, fireAnalytics, ...result };
	};

	const typePrompt = async (user: ReturnType<typeof userEvent.setup>, value: string) => {
		const input = screen.getByTestId(createEmojiWithRovoPromptTestId) as HTMLInputElement;
		await user.clear(input);
		await user.type(input, value);
		return input;
	};

	beforeEach(() => {
		jest.clearAllMocks();
	});

	it('renders the section with prompt input and generate button', () => {
		renderComponent();
		expect(screen.getByTestId(createEmojiWithRovoTestId)).toBeInTheDocument();
		expect(screen.getByTestId(createEmojiWithRovoPromptTestId)).toBeInTheDocument();
		expect(screen.getByTestId(createEmojiWithRovoGenerateTestId)).toBeInTheDocument();
	});

	it('supports keyboard generation through the named prompt and action', async () => {
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const user = userEvent.setup();
		const { container, onEmojiGenerated } = renderComponent();
		const prompt = screen.getByRole('textbox', { name: 'Describe the emoji you want to generate' });
		const generate = screen.getByRole('button', { name: 'Generate' });

		expect(generate).toBeDisabled();
		await expect(container).toBeAccessible();
		await user.tab();
		expect(prompt).toHaveFocus();
		await user.keyboard('a cat');
		await user.tab();
		expect(generate).toHaveFocus();
		await user.keyboard('{Enter}');
		await waitFor(() => expect(onEmojiGenerated).toHaveBeenCalledTimes(1));
		await expect(container).toBeAccessible();
	});

	it('disables the generate button when the prompt is empty and enables it once text is entered', async () => {
		const user = userEvent.setup();
		renderComponent();
		const generateButton = screen.getByTestId(createEmojiWithRovoGenerateTestId);
		expect(generateButton).toBeDisabled();

		await typePrompt(user, 'a cat wearing a hard hat');
		expect(generateButton).toBeEnabled();
	});

	it('keeps a whitespace-only prompt disabled and trims a valid prompt on submit', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { onEmojiGenerated } = renderComponent();
		const generateButton = screen.getByTestId(createEmojiWithRovoGenerateTestId);
		await typePrompt(user, '   ');
		expect(generateButton).toBeDisabled();
		expect(mockGenerateEmojiImage).not.toHaveBeenCalled();

		await typePrompt(user, '  cat in space  ');
		await user.click(generateButton);

		expect(mockGenerateEmojiImage).toHaveBeenCalledWith({ contentId, prompt: 'cat in space' });
		await waitFor(() =>
			expect(onEmojiGenerated).toHaveBeenCalledWith(
				'data:image/png;base64,BASE64DATA',
				'cat_in_space',
			),
		);
	});

	it('prevents a second request while generation is pending and re-enables the form on completion', async () => {
		const user = userEvent.setup();
		let finishGeneration!: (result: { imageData: string }) => void;
		mockGenerateEmojiImage.mockReturnValueOnce(
			new Promise((resolve) => {
				finishGeneration = resolve;
			}),
		);
		const { container, onEmojiGenerated } = renderComponent();

		const prompt = await typePrompt(user, 'happy dog');
		const generate = screen.getByTestId(createEmojiWithRovoGenerateTestId);
		await user.click(generate);

		expect(prompt).toBeDisabled();
		expect(generate).toBeDisabled();
		await expect(container).toBeAccessible();
		await user.click(generate);
		expect(mockGenerateEmojiImage).toHaveBeenCalledTimes(1);
		expect(onEmojiGenerated).not.toHaveBeenCalled();

		await act(async () => {
			finishGeneration({ imageData: 'BASE64DATA' });
		});

		expect(prompt).toBeEnabled();
		expect(generate).toBeEnabled();
		expect(onEmojiGenerated).toHaveBeenCalledTimes(1);
	});

	it('wires the generated image and slugified name into onEmojiGenerated', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { onEmojiGenerated } = renderComponent();

		await typePrompt(user, 'a cat wearing a hard hat');
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() => expect(onEmojiGenerated).toHaveBeenCalledTimes(1));
		expect(mockGenerateEmojiImage).toHaveBeenCalledWith({
			contentId,
			prompt: 'a cat wearing a hard hat',
		});
		expect(onEmojiGenerated).toHaveBeenCalledWith(
			'data:image/png;base64,BASE64DATA',
			'cat_wearing_a_hard_hat',
		);
	});

	it('fires started and completed analytics on a successful generation', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { fireAnalytics } = renderComponent();

		await typePrompt(user, 'happy dog');
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() => {
			const actions = fireAnalytics.mock.calls.map(([event]) => event.action);
			expect(actions).toContain('started');
			expect(actions).toContain('completed');
		});
	});

	it('shows an inline error and fires failed analytics when generation fails', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockRejectedValue(new Error('boom'));
		const { container, fireAnalytics, onEmojiGenerated } = renderComponent();

		await typePrompt(user, 'broken prompt');
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() =>
			expect(fireAnalytics.mock.calls.map(([event]) => event.action)).toContain('failed'),
		);
		expect(onEmojiGenerated).not.toHaveBeenCalled();
		await expect(container).toBeAccessible();
	});

	it('records a generic generation failure when the rejection has no Error message', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockRejectedValueOnce('unavailable');
		const { fireAnalytics, onEmojiGenerated } = renderComponent();

		await typePrompt(user, 'happy dog');
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() =>
			expect(fireAnalytics).toHaveBeenCalledWith(
				expect.objectContaining({
					action: 'failed',
					attributes: expect.objectContaining({ errorType: 'generation_failed' }),
				}),
			),
		);
		expect(onEmojiGenerated).not.toHaveBeenCalled();
	});

	it('clears the error state when the user edits the prompt again', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockRejectedValueOnce(new Error('boom'));
		renderComponent();

		await typePrompt(user, 'broken prompt');
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		// Error surfaces after the failed generation.
		await waitFor(() => expect(mockGenerateEmojiImage).toHaveBeenCalled());

		// Editing the prompt should clear the error state (allowing a retry).
		mockGenerateEmojiImage.mockResolvedValueOnce({ imageData: 'OK' });
		await typePrompt(user, 'a fixed prompt');
		expect(screen.getByTestId(createEmojiWithRovoGenerateTestId)).toBeEnabled();
	});

	it('does not throw when fireAnalytics is not provided', async () => {
		const user = userEvent.setup();
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { onEmojiGenerated } = renderComponent({ fireAnalytics: undefined });

		await typePrompt(user, 'no analytics');
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() => expect(onEmojiGenerated).toHaveBeenCalled());
	});
	it('replaces only generation controls with product feedback when credits are blocked', () => {
		const getAICreditStatus: GetAICreditStatus = jest.fn((): EmojiAICreditStatus => ({
			isBlocked: true,
			renderCustomContent: () => <span>Out of Rovo credits</span>,
		}));
		renderComponent({ getAICreditStatus });
		expect(screen.getByText('Create an emoji with Rovo')).toBeVisible();
		expect(screen.getByRole('status')).toHaveTextContent('Out of Rovo credits');
		expect(screen.queryByTestId(createEmojiWithRovoPromptTestId)).not.toBeInTheDocument();
		expect(screen.queryByTestId(createEmojiWithRovoGenerateTestId)).not.toBeInTheDocument();
		expect(getAICreditStatus).toHaveBeenCalledWith({ featureName: 'emojiPicker-createEmoji' });
		expect(mockGenerateEmojiImage).not.toHaveBeenCalled();
	});

	it('keeps the generation controls available when the advisory credit callback throws', async () => {
		const user = userEvent.setup();
		renderComponent({
			getAICreditStatus: () => {
				throw new Error('unavailable');
			},
		});
		await typePrompt(user, 'happy dog');
		expect(screen.getByTestId(createEmojiWithRovoGenerateTestId)).toBeEnabled();
	});
	it('prevents generation if credits deplete after the form was rendered', async () => {
		const user = userEvent.setup();
		let status: EmojiAICreditStatus = { isBlocked: false };
		const { fireAnalytics, onEmojiGenerated } = renderComponent({
			getAICreditStatus: () => status,
		});
		await typePrompt(user, 'happy dog');
		status = { isBlocked: true, renderCustomContent: () => <span>Out of credits</span> };
		await user.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));
		expect(mockGenerateEmojiImage).not.toHaveBeenCalled();
		expect(onEmojiGenerated).not.toHaveBeenCalled();
		expect(fireAnalytics).not.toHaveBeenCalled();
	});
});
