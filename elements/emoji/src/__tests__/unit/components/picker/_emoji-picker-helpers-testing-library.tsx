import { fireEvent, screen, within } from '@testing-library/react';
// These imports are not included in the manifest file to avoid circular package dependencies blocking our Typescript and bundling tooling
import userEvent from '@testing-library/user-event';

import { emojiActionsTestId } from '../../../../components/common/EmojiActions';
import { emojiErrorMessageTestId } from '../../../../components/common/EmojiErrorMessage';
import { emojiPlaceholderTestId } from '../../../../components/common/emojiPlaceholderTestId';
import { cancelEmojiUploadPickerTestId } from '../../../../components/common/EmojiUploadPicker';
import {
	chooseFileButtonTestId,
	dropzoneTestId,
	fileUploadInputTestId,
} from '../../../../components/common/FileChooser';
import { categorySelectorComponentTestId } from '../../../../components/picker/CategorySelector';
import { categorySelectorCategoryTestId } from '../../../../components/picker/categorySelectorCategoryTestId';
import { emojiPickerFooterTestId } from '../../../../components/picker/EmojiPickerFooter';
import { emojiPickerSearchTestId } from '../../../../components/picker/EmojiPickerListSearch';
import { virtualListScrollContainerTestId } from '../../../../components/picker/VirtualList';

export function getEmojiActionsSection(): HTMLElement {
	return screen.getByTestId(emojiActionsTestId);
}

export function queryEmojiActonsSection(): HTMLElement | null {
	return screen.queryByTestId(emojiActionsTestId);
}

export async function getAddCustomEmojiButton(): Promise<HTMLElement> {
	return await screen.findByRole('button', { name: /Add( your own| custom)? emoji/ });
}

export function queryAddCustomEmojiButton(): HTMLElement | null {
	return screen.queryByRole('button', { name: /Add( your own| custom)? emoji/ });
}

export function getUploadEmojiNameInput(): HTMLElement {
	return screen.getByLabelText('Enter a name for the new emoji');
}

export async function typeEmojiName(
	user: ReturnType<typeof userEvent.setup>,
	value: string,
): Promise<void> {
	const input = getUploadEmojiNameInput();
	await user.clear(input);
	await user.type(input, value);
}

export async function chooseFile(
	user: ReturnType<typeof userEvent.setup>,
	file: any,
): Promise<void> {
	const chooseFileButton = screen.getByTestId(chooseFileButtonTestId);
	await user.click(chooseFileButton);
	const fileUploadInput = screen.getByTestId(fileUploadInputTestId);
	await user.upload(fileUploadInput, file);
}

export function getUploadPreview(): HTMLElement {
	const preview = screen.getByTestId(dropzoneTestId).querySelector('img');
	if (!preview) {
		throw new Error('Unable to find the emoji upload preview image');
	}
	return preview;
}

export function getUploadEmojiButton(): HTMLElement {
	return screen.getByRole('button', { name: 'Add emoji' });
}

export async function uploadNewEmoji(user: ReturnType<typeof userEvent.setup>): Promise<void> {
	await user.click(getUploadEmojiButton());
}

export async function cancelUpload(user: ReturnType<typeof userEvent.setup>): Promise<void> {
	const cancelUploadButton = screen.getByTestId(cancelEmojiUploadPickerTestId);
	await user.click(cancelUploadButton);
}

export function getVirtualList(): HTMLElement {
	return screen.getByTestId(virtualListScrollContainerTestId);
}

export function scrollToIndex(index: number): void {
	// JSDOM requires an explicit scroll event after the viewport offset changes.
	fireEvent.scroll(getVirtualList(), { target: { scrollTop: 40 * index } });
}

export function getEmojiPickerFooter(): HTMLElement {
	return screen.getByTestId(emojiPickerFooterTestId);
}

export function queryUploadPreview(): HTMLElement | null {
	return screen.queryByTestId(dropzoneTestId)?.querySelector('img') ?? null;
}

export function getEmojiErrorMessage(): HTMLElement {
	return screen.getByTestId(emojiErrorMessageTestId);
}

export function getEmojiSearchInput(): HTMLElement {
	return screen.getByTestId(emojiPickerSearchTestId);
}

export async function searchEmoji(name: string): Promise<void> {
	const searchInput = getEmojiSearchInput();

	await userEvent.type(searchInput, name);
}

export function getEmojiCategoryHeader(title: string): HTMLElement {
	return screen.getByText(title);
}

export function queryEmojiCategoryHeader(title: string): HTMLElement | null {
	return within(getVirtualList()).queryByText(title);
}

export async function selectCategory(categoryId: string): Promise<void> {
	const categoryButton = await screen.findByTestId(categorySelectorCategoryTestId(categoryId));
	await userEvent.click(categoryButton);
}

export function queryCategorySelector(categoryId: string): HTMLElement | null {
	return screen.queryByTestId(categorySelectorCategoryTestId(categoryId));
}

export function getCategorySelector(): HTMLElement {
	return screen.getByTestId(categorySelectorComponentTestId);
}

export function getEmojiPlaceholder(shortName: string): HTMLElement {
	return within(getVirtualList()).getByTestId(emojiPlaceholderTestId(shortName));
}
