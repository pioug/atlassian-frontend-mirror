import { useState, useMemo, type Dispatch, type SetStateAction } from 'react';

import type { FileIdentifier } from '@atlaskit/media-client/identifier';

export const useSelectOptions = (
	identifiers: FileIdentifier[],
	fileKeys: string[],
): {
	options: {
		label: string;
		value: FileIdentifier;
	}[];
	defaultOption: {
		label: string;
		value: FileIdentifier;
	};
	identifier: FileIdentifier;
	setIdentifier: Dispatch<SetStateAction<FileIdentifier>>;
} => {
	const defaultOption = useMemo(
		() => ({ label: fileKeys[0], value: identifiers[0] }),
		[identifiers, fileKeys],
	);

	const options = useMemo(
		() =>
			identifiers.map((identifier, index) => ({
				label: fileKeys[index],
				value: identifier,
			})),
		[identifiers, fileKeys],
	);
	// @ts-expect-error - TS2345 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	const [identifier, setIdentifier] = useState<FileIdentifier>(defaultOption.value);

	// @ts-expect-error - TS2322 - Checked indexed access can be undefined under noUncheckedIndexedAccess.
	return { options, defaultOption, identifier, setIdentifier };
};
