/**
 * @jsxRuntime classic
 * @jsx jsx
 */
import {
	type KeyboardEvent,
	type MouseEvent,
	useCallback,
	useContext,
	useEffect,
	useRef,
	useState,
} from 'react';

import { useIntl } from 'react-intl';

import { getDocument } from '@atlaskit/browser-apis';
import Button from '@atlaskit/button/default/button';
import AkCodeBlock from '@atlaskit/code/code-block';
import { cssMap, jsx } from '@atlaskit/css';
import {
	ACTION,
	ACTION_SUBJECT,
	ACTION_SUBJECT_ID,
	EVENT_TYPE,
} from '@atlaskit/editor-common/analytics/types/enums';
import { CodeBlockSharedCssClassName } from '@atlaskit/editor-common/styles/code-block';
import { expValEquals } from '@atlaskit/tmp-editor-statsig/exp-val-equals';
import { token } from '@atlaskit/tokens';
import { useThemeObserver } from '@atlaskit/tokens/use-theme-observer';

import AnalyticsContext from '../../../../analytics/analyticsContext';
import { type MermaidErrorReason, PLATFORM } from '../../../../analytics/events';
import { mermaidCodeBlockMessages } from '../../../../messages';
import CodeBlock, { type Props as CodeBlockProps } from '../codeBlock';
import CodeBlockContainer from '../components/codeBlockContainer';
import {
	CODE_BLOCK_START_POS_ATTRIBUTE,
	getCodeBlockStartPosAttributes,
} from '../components/codeBlockStartPos';
import { type MermaidThemeMode, renderMermaidDataUri } from './renderMermaid';

type ViewMode = 'diagram' | 'source';

type RenderState =
	| { status: 'loading' }
	| { dataUri: string; source: string; status: 'ready' }
	| { reason: MermaidErrorReason; source: string; status: 'error' };

/** Accept Mermaid diagrams alongside the languages supported by the stock code block. */
export type MermaidCodeBlockProps = Omit<CodeBlockProps, 'language'> & {
	language: CodeBlockProps['language'] | 'mermaid';
};

const ACC_TITLE_PATTERN = /^[ \t]*accTitle[ \t]*:[ \t]*([^\r\n]+)$/imu;

const extractMermaidAccTitle = (source: string): string | null => {
	const match = ACC_TITLE_PATTERN.exec(source);
	const title = match?.[1]?.trim();
	return title ? title : null;
};

const isMermaidLanguage = (language?: string): boolean =>
	typeof language === 'string' && language.trim().toLowerCase() === 'mermaid';

const classifyRenderError = (error: unknown): MermaidErrorReason => {
	if (!(error instanceof Error)) {
		return 'render_failed';
	}
	if (error.message === 'Mermaid diagram source is empty.') {
		return 'empty';
	}
	if (error.message.startsWith('Mermaid diagram exceeds maximum supported length')) {
		return 'too_large';
	}
	if (
		error.name === 'ChunkLoadError' ||
		error.message.startsWith('Failed to fetch dynamically imported module') ||
		error.message.startsWith('Importing a module script failed') ||
		error.message.startsWith('error loading dynamically imported module')
	) {
		return 'chunk_load_failed';
	}
	if (
		error.name === 'UnknownDiagramError' ||
		error instanceof SyntaxError ||
		error.message.startsWith('Parse error on line') ||
		error.message.startsWith('Lexical error on line')
	) {
		return 'invalid_syntax';
	}
	return 'render_failed';
};

const renderStockCodeBlock = (props: MermaidCodeBlockProps): React.JSX.Element => (
	<CodeBlock
		// eslint-disable-next-line react/jsx-props-no-spreading -- Preserve all stock code block props except the unsupported language.
		{...props}
		language={props.language === 'mermaid' ? 'text' : props.language}
	/>
);

const styles = cssMap({
	container: {
		position: 'relative',
		maxWidth: '100%',
		borderWidth: token('border.width'),
		borderStyle: 'solid',
		borderColor: token('color.border'),
		borderRadius: token('radius.small'),
		backgroundColor: token('elevation.surface.raised'),
		overflow: 'hidden',
	},
	header: {
		display: 'flex',
		alignItems: 'center',
		justifyContent: 'space-between',
		gap: token('space.100'),
		paddingBlock: token('space.050'),
		paddingInline: token('space.150'),
		borderBottomWidth: token('border.width'),
		borderBottomStyle: 'solid',
		borderBottomColor: token('color.border'),
		backgroundColor: token('elevation.surface.sunken'),
	},
	headerLabel: {
		color: token('color.text.subtle'),
		font: token('font.body.small'),
		fontWeight: token('font.weight.semibold'),
	},
	toggleGroup: {
		display: 'flex',
		alignItems: 'center',
		gap: token('space.050'),
	},
	diagramViewport: {
		paddingBlock: token('space.200'),
		paddingInline: token('space.200'),
		overflowX: 'auto',
		backgroundColor: token('elevation.surface.raised'),
	},
	diagramImage: {
		display: 'block',
		marginInline: 'auto',
		maxWidth: '100%',
		height: 'auto',
	},
	errorBanner: {
		paddingBlock: token('space.075'),
		paddingInline: token('space.150'),
		borderBottomWidth: token('border.width'),
		borderBottomStyle: 'solid',
		borderBottomColor: token('color.border.warning'),
		backgroundColor: token('color.background.warning'),
		color: token('color.text.warning'),
		font: token('font.body.small'),
	},
});

const MermaidDiagramBlock = (props: MermaidCodeBlockProps): React.JSX.Element => {
	const {
		allowCopyToClipboard = false,
		allowDownloadCodeBlock = false,
		allowWrapCodeBlock = false,
		codeBidiWarningTooltipEnabled,
		hideLineNumbers = false,
		language,
		localId,
		startPos,
		text,
		wrap,
	} = props;
	const intl = useIntl();
	const { fireAnalyticsEvent } = useContext(AnalyticsContext);
	const report = useRef(fireAnalyticsEvent);
	const hasReportedFailure = useRef(false);

	// The renderer recreates the callback on updates. Only source and theme changes should redraw the diagram.
	useEffect(() => {
		report.current = fireAnalyticsEvent;
	}, [fireAnalyticsEvent]);

	const { colorMode } = useThemeObserver();
	const themeMode: MermaidThemeMode = colorMode === 'dark' ? 'dark' : 'light';

	const [viewMode, setViewMode] = useState<ViewMode>('diagram');
	const [wrapLongLines, setWrapLongLines] = useState<boolean>(
		() =>
			expValEquals('platform_editor_code_block_q4_lovability', 'isEnabled', true) && Boolean(wrap),
	);
	const [renderState, setRenderState] = useState<RenderState>({ status: 'loading' });

	// A theme change redraws the same source and must not count its failure twice.
	useEffect(() => {
		hasReportedFailure.current = false;
	}, [text]);

	useEffect(() => {
		if (!getDocument()) {
			return;
		}

		let cancelled = false;

		renderMermaidDataUri(text, themeMode)
			.then((dataUri) => {
				if (!cancelled) {
					setRenderState({ status: 'ready', dataUri, source: text });
				}
			})
			.catch((error: unknown) => {
				if (!cancelled) {
					const reason = classifyRenderError(error);
					setRenderState({ status: 'error', reason, source: text });
					if (hasReportedFailure.current) {
						return;
					}
					hasReportedFailure.current = true;
					report.current({
						action: ACTION.ERRORED,
						actionSubject: ACTION_SUBJECT.RENDERER,
						actionSubjectId: ACTION_SUBJECT_ID.CODE_BLOCK,
						eventType: EVENT_TYPE.OPERATIONAL,
						attributes: { platform: PLATFORM.WEB, language: 'mermaid', reason },
					});
				}
			});

		return () => {
			cancelled = true;
		};
	}, [text, themeMode]);

	const handleSelectDiagram = useCallback((event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		setViewMode('diagram');
	}, []);

	const handleSelectSource = useCallback((event: MouseEvent<HTMLButtonElement>) => {
		event.stopPropagation();
		setViewMode('source');
	}, []);

	const handleToggleKeyDown = useCallback((event: KeyboardEvent<HTMLButtonElement>) => {
		event.stopPropagation();
	}, []);

	// Progressive enhancement: during SSR or initial load, render the stock CodeBlock unchanged.
	if (renderState.status === 'loading') {
		return renderStockCodeBlock(props);
	}

	// Keep the controls mounted during edits without showing a previous source's image or error.
	const currentResult = renderState.source === text ? renderState : null;
	const startPosValue = getCodeBlockStartPosAttributes(startPos)[CODE_BLOCK_START_POS_ATTRIBUTE];
	const accTitle = extractMermaidAccTitle(text);
	const diagramAlt = accTitle
		? intl.formatMessage(mermaidCodeBlockMessages.mermaidDiagramTitledAlt, { title: accTitle })
		: intl.formatMessage(mermaidCodeBlockMessages.mermaidDiagramAlt);

	const innerSourceBlock = (
		<CodeBlockContainer
			allowCopyToClipboard={allowCopyToClipboard}
			allowDownloadCodeBlock={allowDownloadCodeBlock}
			allowWrapCodeBlock={allowWrapCodeBlock}
			language={language}
			setWrapLongLines={setWrapLongLines}
			text={text}
			wrapLongLines={wrapLongLines}
		>
			<AkCodeBlock
				codeBidiWarningTooltipEnabled={codeBidiWarningTooltipEnabled}
				hasBidiWarnings={false}
				language="text"
				shouldShowLineNumbers={
					!(
						expValEquals('platform_editor_code_block_q4_lovability', 'isEnabled', true) &&
						hideLineNumbers
					)
				}
				shouldWrapLongLines={allowWrapCodeBlock && wrapLongLines}
				testId="renderer-code-block"
				text={text}
			/>
		</CodeBlockContainer>
	);

	return (
		<div
			// eslint-disable-next-line @atlaskit/ui-styling-standard/no-classname-prop -- The renderer uses this class for contextual code block spacing.
			className={[CodeBlockSharedCssClassName.CODEBLOCK_CONTAINER, props.className].join(' ')}
			css={styles.container}
			data-local-id={localId}
			data-renderer-code-block-start-pos={startPosValue}
			data-testid="renderer-mermaid-code-block"
		>
			{currentResult?.status === 'error' ? (
				<div
					css={styles.errorBanner}
					data-error-reason={currentResult.reason}
					data-testid="renderer-mermaid-error"
					role="status"
				>
					{intl.formatMessage(mermaidCodeBlockMessages.mermaidRenderError)}
				</div>
			) : (
				<div css={styles.header}>
					<span css={styles.headerLabel}>
						{intl.formatMessage(mermaidCodeBlockMessages.mermaidDiagramLabel)}
					</span>
					<div
						aria-label={intl.formatMessage(mermaidCodeBlockMessages.mermaidViewModeGroupLabel)}
						css={styles.toggleGroup}
						role="group"
					>
						<Button
							appearance="subtle"
							aria-pressed={viewMode === 'diagram'}
							isSelected={viewMode === 'diagram'}
							onClick={handleSelectDiagram}
							onKeyDown={handleToggleKeyDown}
							spacing="compact"
							testId="renderer-mermaid-view-diagram"
						>
							{intl.formatMessage(mermaidCodeBlockMessages.mermaidViewDiagram)}
						</Button>
						<Button
							appearance="subtle"
							aria-pressed={viewMode === 'source'}
							isSelected={viewMode === 'source'}
							onClick={handleSelectSource}
							onKeyDown={handleToggleKeyDown}
							spacing="compact"
							testId="renderer-mermaid-view-source"
						>
							{intl.formatMessage(mermaidCodeBlockMessages.mermaidViewSource)}
						</Button>
					</div>
				</div>
			)}
			{currentResult?.status === 'ready' && viewMode === 'diagram' ? (
				<div css={styles.diagramViewport} data-testid="renderer-mermaid-diagram">
					<img
						alt={diagramAlt}
						css={styles.diagramImage}
						data-testid="renderer-mermaid-diagram-img"
						src={currentResult.dataUri}
					/>
				</div>
			) : (
				innerSourceBlock
			)}
		</div>
	);
};

/** Let consumers opt into diagrams while preserving regular code blocks in the same document. */
export const MermaidCodeBlock = (props: MermaidCodeBlockProps): React.JSX.Element => {
	if (!isMermaidLanguage(props.language)) {
		return renderStockCodeBlock(props);
	}
	// eslint-disable-next-line react/jsx-props-no-spreading -- Both components share the same public props.
	return <MermaidDiagramBlock {...props} />;
};
