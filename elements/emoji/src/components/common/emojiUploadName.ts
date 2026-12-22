const supportedEmojiUploadMimeTypes = new Set(['image/png', 'image/jpeg', 'image/gif']);
const supportedEmojiUploadExtensions = ['.png', '.jpg', '.jpeg', '.gif'];

const disallowedReplacementsMap = new Map([
	[':', ''],
	['!', ''],
	['@', ''],
	['#', ''],
	['%', ''],
	['^', ''],
	['&', ''],
	['*', ''],
	['(', ''],
	[')', ''],
	[' ', '_'],
]);

export const sanitizeName = (name: string): string => {
	// prevent / replace certain characters, allow others
	disallowedReplacementsMap.forEach((replaceWith, exclude) => {
		name = name.split(exclude).join(replaceWith);
	});
	return name;
};

export const maxNameLength = 50;

export const toEmojiName = (uploadName: string): string => {
	const name = uploadName.split('_').join(' ');
	return `${name.substr(0, 1).toLocaleUpperCase()}${name.substr(1)}`;
};

export const toDefaultUploadName = (fileName: string): string => {
	const nameWithoutExtension = fileName.replace(/\.[^/.]+$/, '');
	return sanitizeName(nameWithoutExtension).slice(0, maxNameLength);
};

export const isSupportedEmojiUploadFileType = (file: File): boolean => {
	if (supportedEmojiUploadMimeTypes.has(file.type)) {
		return true;
	}

	const lowerCaseFileName = file.name.toLowerCase();
	return supportedEmojiUploadExtensions.some((extension) => lowerCaseFileName.endsWith(extension));
};
