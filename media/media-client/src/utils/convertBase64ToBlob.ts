export const convertBase64ToBlob = (base64: string): Blob => {
	const sliceSize = 512;
	const base64Data = base64.split(',')[1];

	// @ts-expect-error - TS2769 - No overload matches this call.
	const byteCharacters = atob(base64Data);
	const byteArrays: Uint8Array[] = [];

	for (let offset = 0; offset < byteCharacters.length; offset += sliceSize) {
		const slice = byteCharacters.slice(offset, offset + sliceSize);

		const byteNumbers = slice.split('').map((_, i) => slice.charCodeAt(i));
		const byteArray = new Uint8Array(byteNumbers);

		byteArrays.push(byteArray);
	}

	// @ts-ignore - TS2345 TypeScript 5.9.2 upgrade
	return new Blob(byteArrays, { type: 'image/jpeg' });
};
