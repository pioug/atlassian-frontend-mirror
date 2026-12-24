import { fg } from '@atlaskit/platform-feature-flags/fg';

const padZero = (n: number) => (n < 10 ? `0${n}` : `${n}`);

const formatUtc = (date: Date) => ({
	formattedDate: `${date.getUTCFullYear()}${padZero(date.getUTCMonth() + 1)}${padZero(
		date.getUTCDate(),
	)}`,
	formattedTime: `${padZero(date.getUTCHours())}${padZero(date.getUTCMinutes())}${padZero(
		date.getUTCSeconds(),
	)}`,
});

// Uses the user's local time zone, matching the names the OS gives to saved screenshots.
const formatLocal = (date: Date) => ({
	formattedDate: `${date.getFullYear()}${padZero(date.getMonth() + 1)}${padZero(date.getDate())}`,
	formattedTime: `${padZero(date.getHours())}${padZero(date.getMinutes())}${padZero(
		date.getSeconds(),
	)}`,
});

export const appendTimestamp = (fileName: string, timestamp: number) => {
	const dotPosition = fileName.lastIndexOf('.');
	const containsDot = dotPosition > 0;
	const fileNameWithoutExtension = containsDot ? fileName.substring(0, dotPosition) : fileName;
	const extension = containsDot ? fileName.substring(dotPosition) : '';
	const date = new Date(timestamp);

	const { formattedDate, formattedTime } = fg('platform_media_picker_clipboard_local_time')
		? formatLocal(date)
		: formatUtc(date);

	return `${fileNameWithoutExtension}-${formattedDate}-${formattedTime}${extension}`;
};
