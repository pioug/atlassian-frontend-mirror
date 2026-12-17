import React, {
	createContext,
	Suspense,
	useCallback,
	useContext,
	useEffect,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
	type ReactNode,
	type RefObject,
} from 'react';

import { ErrorBoundary } from 'react-error-boundary';

import type {
	LinkProviderCustomHoverProps,
	LinkProviderHoverResource,
} from '@atlaskit/link-provider/types';
import { usePlugins } from '@atlaskit/link-provider/use-plugins';
import { fg } from '@atlaskit/platform-feature-flags/fg';

import { useAnalyticsEvents } from '../../../common/analytics/generated/use-analytics-events';
import { CardDisplay } from '../../../constants';
import { succeedUfoExperience } from '../../../state/analytics/succeedUfoExperience';
import { getExtensionKey } from '../../../state/getExtensionKey';

const InsideCustomHover = createContext(false);

type Props = Pick<LinkProviderCustomHoverProps, 'onTitleInteraction'> & {
	children: ReactNode;
	loading?: ReactNode;
	id?: string;
	contentRef?: RefObject<HTMLDivElement>;
	onDismiss: () => void;
	onInteraction?: (interacting: boolean) => void;
	onLayoutChange: () => void;
	resource: LinkProviderHoverResource;
	shouldFocus?: boolean;
};

const StandardHoverFallback = ({
	children,
	onMount,
}: {
	children: ReactNode;
	onMount: () => () => void;
}) => {
	useLayoutEffect(onMount, [onMount]);
	return <>{children}</>;
};

const CustomHoverSession = ({
	children,
	loading,
	id,
	contentRef,
	onDismiss,
	onInteraction,
	onLayoutChange,
	resource,
	shouldFocus,
	onTitleInteraction,
}: Props) => {
	const { customHover } = usePlugins();
	const { fireEvent } = useAnalyticsEvents();
	const isNested = useContext(InsideCustomHover);
	const [unavailable, setUnavailable] = useState(false);
	const ownRef = useRef<HTMLDivElement>(null);
	const hasFocused = useRef(false);
	const hasReportedReady = useRef(false);
	const mountedFallbacks = useRef(0);
	const ref = contentRef ?? ownRef;
	// Suspense and renderer-supplied fallbacks must opt out before focus effects run.
	const onFallbackMount = useCallback(() => {
		mountedFallbacks.current += 1;
		onInteraction?.(false);
		return () => {
			mountedFallbacks.current -= 1;
		};
	}, [onInteraction]);
	const onCustomInteraction = useCallback(() => {
		if (mountedFallbacks.current === 0) {
			onInteraction?.(true);
		}
	}, [onInteraction]);
	const fallback = (
		<StandardHoverFallback onMount={onFallbackMount}>{children}</StandardHoverFallback>
	);
	const loadingView = (
		<StandardHoverFallback onMount={onFallbackMount}>{loading ?? children}</StandardHoverFallback>
	);
	const Renderer = useMemo(() => {
		if (isNested) {
			return undefined;
		}
		// Selection runs outside the component boundary: a faulty plugin must also fall back here.
		try {
			return customHover?.getRenderer(resource);
		} catch {
			return undefined;
		}
	}, [customHover, isNested, resource]);
	const onUnavailable = useCallback(() => {
		if (ref.current?.contains(ref.current.ownerDocument.activeElement)) {
			ref.current.focus();
		}
		setUnavailable(true);
	}, [ref]);
	const onReady = useCallback(() => {
		if (unavailable || mountedFallbacks.current > 0 || hasReportedReady.current) {
			return;
		}
		hasReportedReady.current = true;
		succeedUfoExperience('smart-link-rendered', id || 'NULL', {
			extensionKey: getExtensionKey(resource.response),
			display: CardDisplay.HoverCardPreview,
		});
		succeedUfoExperience('smart-link-authenticated', id || 'NULL', {
			display: CardDisplay.HoverCardPreview,
		});
		fireEvent('ui.smartLink.renderSuccess', { display: CardDisplay.HoverCardPreview });
	}, [fireEvent, id, resource.response, unavailable]);

	useEffect(() => {
		const element = ref.current;
		if (Renderer && element && shouldFocus && !unavailable && !hasFocused.current) {
			hasFocused.current = true;
			element.focus();
		}
	}, [Renderer, ref, shouldFocus, unavailable]);

	useEffect(() => {
		const element = ref.current;
		if (!Renderer || !element) {
			return;
		}
		onLayoutChange();
		if (typeof ResizeObserver === 'undefined') {
			return;
		}
		const observer = new ResizeObserver(onLayoutChange);
		observer.observe(element);
		return () => observer.disconnect();
	}, [Renderer, onLayoutChange, ref, unavailable]);

	if (!Renderer) {
		return fallback;
	}

	const data = resource.response.data;
	const title = data && 'name' in data ? data.name : undefined;
	return (
		<div
			ref={ref}
			role="group"
			aria-label={typeof title === 'string' ? title : resource.url}
			tabIndex={-1}
			onFocusCapture={onCustomInteraction}
			onPointerDownCapture={onCustomInteraction}
		>
			<ErrorBoundary fallback={fallback} onError={onUnavailable}>
				{unavailable ? (
					fallback
				) : (
					<InsideCustomHover.Provider value={true}>
						<Suspense fallback={loadingView}>
							<Renderer
								onReady={onReady}
								fallback={fallback}
								loading={loadingView}
								onDismiss={onDismiss}
								onLayoutChange={onLayoutChange}
								onUnavailable={onUnavailable}
								resource={resource}
								onTitleInteraction={onTitleInteraction}
							/>
						</Suspense>
					</InsideCustomHover.Provider>
				)}
			</ErrorBoundary>
		</div>
	);
};

/** A separate session resets failures on URL changes and when the popup is reopened. */
export const CustomHoverCardContent = (props: Props): React.JSX.Element =>
	fg('rovo_smartlink_enable_inferred_project_hover') ? (
		<CustomHoverSession key={props.resource.url} {...props} />
	) : (
		<>{props.children}</>
	);
