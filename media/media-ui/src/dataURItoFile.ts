export function dataURItoFile(dataURI: string, filename: string = 'untitled'): File {
	if (dataURI.length === 0) {
		throw new Error('dataURI not found');
	}

	// convert base64/URLEncoded data component to raw binary data held in a string
	const dataURIParts = dataURI.split(',');
	const byteString =
		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		dataURIParts[0].indexOf('base64') >= 0
			? // @ts-expect-error - TS2769 - No overload matches this call.
				atob(dataURIParts[1])
			: // @ts-expect-error - TS2345 - Argument of type 'string | undefined' is not assignable to parameter of type 'string'.
				decodeURIComponent(dataURIParts[1]);

	// separate out the mime component
	let mimeString;
	try {
		// @ts-expect-error - TS2532 - Object is possibly 'undefined'.
		mimeString = dataURI.split(',')[0].split(':')[1].split(';')[0];
	} catch (e) {
		// https://stackoverflow.com/questions/1176022/unknown-file-type-mime
		mimeString = 'application/octet-stream';
	}

	// write the bytes of the string to a typed array
	const intArray = new Uint8Array(byteString.length);
	for (let i = 0; i < byteString.length; i++) {
		intArray[i] = byteString.charCodeAt(i);
	}

	const blob = new Blob([intArray], { type: mimeString });
	try {
		return new File([blob], filename, { type: mimeString });
	} catch (e) {
		// IE11 does not allow the File constructor (yay!)
		// we get around this by decorating the blob instance with File properties
		// effectively casting up from Blob to File.
		const ie11File: any = blob;
		const date = new Date();
		ie11File.lastModified = date.getTime();
		ie11File.lastModifiedDate = date;
		ie11File.name = filename;
		ie11File.webkitRelativePath = '';
		return ie11File;
	}
}
