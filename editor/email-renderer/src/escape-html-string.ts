export const escapeHtmlString = (content: string | undefined | null): string => {
	if (!content) {
		return '';
	}

	const escapedContent = content.replace(/</gu, '&lt;').replace(/>/gu, '&gt;');

	return escapedContent;
};
