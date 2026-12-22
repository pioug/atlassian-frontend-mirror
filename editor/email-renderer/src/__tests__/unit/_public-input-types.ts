/**
 * Compile-only consumer test for the public input types.
 * The file name starts with "_", so Jest does not run it. The typecheck does.
 * Each function is a call that a consumer can make on the published types.
 * If a change narrows one of these input types, this file stops compiling.
 */
import type { Fragment, Mark } from '@atlaskit/editor-prosemirror/model';

import type { MarkSerializerOpts } from '../../entry-points/interfaces';
import type { EmailSerializer } from '../../index';

// `Serializer<T>` accepts four arguments, so `EmailSerializer.serializeFragment` must accept them too.
export const serializeFragmentWithFourArguments = (
	email: EmailSerializer,
	fragment: Fragment,
	baseURL: string,
): string => email.serializeFragment(fragment, { baseURL }, undefined, 'key');

// `MarkSerializerOpts.context` accepts keys that `MetaDataContext` does not declare.
export const markSerializerOptsWithLocale = (
	mark: Mark,
	text: string,
	baseURL: string,
): MarkSerializerOpts => ({ mark, text, context: { baseURL, locale: 'en' } });
