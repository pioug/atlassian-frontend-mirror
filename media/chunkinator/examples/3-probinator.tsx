import React, { type ChangeEvent } from 'react';

import { map } from 'rxjs/operators/map';

import { type SlicedBlob } from '../src/domain';
import { slicenator } from '../src/slicenator';

const createHash = (slicedBlob: SlicedBlob) => {
	console.log('createHash', slicedBlob.blob.size);

	return {
		blob: slicedBlob.blob,
		hash: performance.now().toString(),
		partNumber: slicedBlob.partNumber,
	};
};

const onChange = (e: ChangeEvent<HTMLInputElement>) => {
	const { currentTarget } = e;
	const files = currentTarget.files;
	// @ts-expect-error - TS2345 - The probinator demo slices the file selected by its input handler.
	const observable = slicenator(files![0], { size: 1000 }).pipe(map(createHash));

	observable.subscribe();
};

export default (): React.JSX.Element => (
	<div>
		<input type="file" onChange={onChange} />
	</div>
);
