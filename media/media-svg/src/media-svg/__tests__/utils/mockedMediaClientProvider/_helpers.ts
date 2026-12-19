export const normaliseInput = <T>(input?: T | T[]): T[] =>
	!input ? [] : input instanceof Array ? input : [input];

export const dataURItoBlob = (dataURI: string): Blob => {
	// @ts-expect-error - TS2769 - The test helper decodes the payload segment of a data URI.
	const byteString = atob(dataURI.split(',')[1]);
	// @ts-expect-error - TS2532 - The test helper parses the media type from a valid data URI.
	const mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
	const ab = new ArrayBuffer(byteString.length);
	const ia = new Uint8Array(ab);
	for (let i = 0; i < byteString.length; i++) {
		ia[i] = byteString.charCodeAt(i);
	}
	const blob = new Blob([ab], { type: mimeString });
	return blob;
};
