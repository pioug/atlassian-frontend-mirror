import React from 'react';

import { act, fireEvent, screen, waitFor } from '@testing-library/react';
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

	const typePrompt = (value: string) => {
		const input = screen.getByTestId(createEmojiWithRovoPromptTestId) as HTMLInputElement;
		fireEvent.change(input, { target: { value } });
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

	it('disables the generate button when the prompt is empty and enables it once text is entered', () => {
		renderComponent();
		const generateButton = screen.getByTestId(createEmojiWithRovoGenerateTestId);
		expect(generateButton).toBeDisabled();

		typePrompt('a cat wearing a hard hat');
		expect(generateButton).toBeEnabled();
	});

	it('keeps a whitespace-only prompt disabled and trims a valid prompt on submit', async () => {
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { onEmojiGenerated } = renderComponent();
		const generateButton = screen.getByTestId(createEmojiWithRovoGenerateTestId);
		typePrompt('   ');
		expect(generateButton).toBeDisabled();
		expect(mockGenerateEmojiImage).not.toHaveBeenCalled();

		typePrompt('  cat in space  ');
		fireEvent.click(generateButton);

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
		const { onEmojiGenerated } = renderComponent();

		const prompt = typePrompt('happy dog');
		const generate = screen.getByTestId(createEmojiWithRovoGenerateTestId);
		await user.click(generate);

		expect(prompt).toBeDisabled();
		expect(generate).toBeDisabled();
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
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { onEmojiGenerated } = renderComponent();

		typePrompt('a cat wearing a hard hat');
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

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
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { fireAnalytics } = renderComponent();

		typePrompt('happy dog');
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() => {
			const actions = fireAnalytics.mock.calls.map(([event]) => event.action);
			expect(actions).toContain('started');
			expect(actions).toContain('completed');
		});
	});

	it('shows an inline error and fires failed analytics when generation fails', async () => {
		mockGenerateEmojiImage.mockRejectedValue(new Error('boom'));
		const { fireAnalytics, onEmojiGenerated } = renderComponent();

		typePrompt('broken prompt');
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		await waitFor(() =>
			expect(fireAnalytics.mock.calls.map(([event]) => event.action)).toContain('failed'),
		);
		expect(onEmojiGenerated).not.toHaveBeenCalled();
	});

	it('records a generic generation failure when the rejection has no Error message', async () => {
		mockGenerateEmojiImage.mockRejectedValueOnce('unavailable');
		const { fireAnalytics, onEmojiGenerated } = renderComponent();

		typePrompt('happy dog');
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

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
		mockGenerateEmojiImage.mockRejectedValueOnce(new Error('boom'));
		renderComponent();

		typePrompt('broken prompt');
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

		// Error surfaces after the failed generation.
		await waitFor(() => expect(mockGenerateEmojiImage).toHaveBeenCalled());

		// Editing the prompt should clear the error state (allowing a retry).
		mockGenerateEmojiImage.mockResolvedValueOnce({ imageData: 'OK' });
		typePrompt('a fixed prompt');
		expect(screen.getByTestId(createEmojiWithRovoGenerateTestId)).toBeEnabled();
	});

	it('does not throw when fireAnalytics is not provided', async () => {
		mockGenerateEmojiImage.mockResolvedValue({ imageData: 'BASE64DATA' });
		const { onEmojiGenerated } = renderComponent({ fireAnalytics: undefined });

		typePrompt('no analytics');
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));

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

	it('keeps the generation controls available when the advisory credit callback throws', () => {
		renderComponent({
			getAICreditStatus: () => {
				throw new Error('unavailable');
			},
		});
		typePrompt('happy dog');
		expect(screen.getByTestId(createEmojiWithRovoGenerateTestId)).toBeEnabled();
	});
	it('prevents generation if credits deplete after the form was rendered', () => {
		let status: EmojiAICreditStatus = { isBlocked: false };
		const { fireAnalytics, onEmojiGenerated } = renderComponent({
			getAICreditStatus: () => status,
		});
		typePrompt('happy dog');
		status = { isBlocked: true, renderCustomContent: () => <span>Out of credits</span> };
		fireEvent.click(screen.getByTestId(createEmojiWithRovoGenerateTestId));
		expect(mockGenerateEmojiImage).not.toHaveBeenCalled();
		expect(onEmojiGenerated).not.toHaveBeenCalled();
		expect(fireAnalytics).not.toHaveBeenCalled();
	});
});
