import React, { type ComponentType } from 'react';

import { getSchemaBasedOnStage } from '@atlaskit/adf-schema/schema-default';

import EmailSerializer from '../../index';
import type { MetaDataContext } from '../../interfaces';

const schema = getSchemaBasedOnStage('stage0');
const serializer = new EmailSerializer(schema, {
	isImageStubEnabled: true,
	isInlineCSSEnabled: true,
});

/**
 * Returns a component that shows the email that the serializer makes from the given ADF document.
 */
export function emailComponent(adf: object, context?: MetaDataContext): ComponentType {
	const { result } = serializer.serializeFragmentWithImages(
		schema.nodeFromJSON(adf).content,
		context,
	);
	// The HTML comes from the serializer, which escapes the text of the document.
	// eslint-disable-next-line react/no-danger
	return () => <div dangerouslySetInnerHTML={{ __html: result ?? '' }} />;
}
