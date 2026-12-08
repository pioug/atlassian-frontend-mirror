/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import type { ReactElement, ReactNode } from 'react';

import { defineMessages, useIntl } from 'react-intl';

import { cssMap, jsx } from '@atlaskit/css';
import type { ExtractInjectionAPI } from '@atlaskit/editor-common/types/next-editor-plugin';
import { useSharedPluginStateWithSelector } from '@atlaskit/editor-common/useSharedPluginStateWithSelector';
import PrimitiveMention from '@atlaskit/mention/primitive-mention';
import { MentionType, type MentionDescription } from '@atlaskit/mention/types';
import { token } from '@atlaskit/tokens';

import { isItemDisabled } from '../pm-plugins/item-is-disabled';
import type { TypeAheadPlugin } from '../typeAheadPluginType';

const styles = cssMap({
	text: {
		color: token('color.text.accent.blue'),
	},
	query: {
		display: 'inline-grid',
		alignItems: 'baseline',
		maxWidth: '100%',
		marginInlineStart: token('space.025'),
		verticalAlign: 'baseline',
	},
	layer: {
		gridColumn: '1',
		gridRow: '1',
		minWidth: 0,
		overflowWrap: 'anywhere',
	},
	placeholder: {
		gridColumn: '1',
		gridRow: '1',
		minWidth: 0,
		color: token('color.text.subtle'),
		pointerEvents: 'none',
		userSelect: 'none',
		overflowWrap: 'anywhere',
		'&::before': {
			content: 'attr(data-placeholder)',
		},
	},
});

const messages = defineMessages({
	search: {
		id: 'editor-plugin-type-ahead.MentionQuery.search',
		defaultMessage: 'Search',
		description:
			'Inline placeholder after @ when the mention search query is empty. Replaced visually by the active mention result name during navigation.',
	},
});

export type MentionQueryOptions = {
	api: ExtractInjectionAPI<TypeAheadPlugin> | undefined;
};

type MentionQueryProps = MentionQueryOptions & {
	children: ReactNode;
	isEmpty: boolean;
	prefix: string;
};

export const MentionQuery = ({
	api,
	children,
	isEmpty,
	prefix,
}: MentionQueryProps): ReactElement => {
	const intl = useIntl();
	const { selectedItem, connectivityMode } = useSharedPluginStateWithSelector(
		api,
		['typeAhead', 'connectivity'],
		(states) => {
			const typeAheadState = states.typeAheadState;
			return {
				selectedItem: typeAheadState?.items[typeAheadState.selectedIndex],
				connectivityMode: states.connectivityState?.mode,
			};
		},
	);
	const mention = selectedItem?.mention as MentionDescription | undefined;
	const isDisabled = isItemDisabled(selectedItem, connectivityMode);
	const previewName = !isDisabled && mention && !mention.isPlaceholder ? mention.name?.trim() : '';
	const placeholder = previewName || intl.formatMessage(messages.search);

	return (
		<PrimitiveMention
			mentionType={MentionType.DEFAULT}
			isInteractive={false}
			data-testid="mention-query-pill"
		>
			<span css={styles.text}>
				{prefix}
				<span css={styles.query}>
					<span css={styles.layer}>{children}</span>
					{isEmpty && (
						<span
							css={styles.placeholder}
							aria-hidden="true"
							contentEditable={false}
							data-placeholder={placeholder}
							data-testid="mention-query-placeholder"
						/>
					)}
				</span>
			</span>
		</PrimitiveMention>
	);
};
