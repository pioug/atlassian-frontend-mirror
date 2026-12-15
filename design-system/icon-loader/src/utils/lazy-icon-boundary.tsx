import React, { Component, useEffect, useRef } from 'react';

import { LazySuspense } from 'react-loosely-lazy';

import type { IconSet, LoadableIconError } from '../types';

type ErrorBoundaryProps = {
	children: React.ReactNode;
	fallback: React.ReactNode;
	name: string;
	set: IconSet;
	onError?: (error: LoadableIconError) => void;
};

type ErrorBoundaryState = { hasError: boolean };

/**
 * Suspense handles pending imports, but deliberately does not handle rejected imports. This boundary
 * turns a rejected chunk into the documented terminal fallback and diagnostic callback.
 */
// eslint-disable-next-line @repo/internal/react/no-class-components -- React 18 error boundaries require a class component.
class IconLoadErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
	state: ErrorBoundaryState = { hasError: false };

	static getDerivedStateFromError(): ErrorBoundaryState {
		return { hasError: true };
	}

	componentDidCatch(cause: unknown): void {
		const { name, onError, set } = this.props;
		onError?.({ cause, name, reason: 'load-failed', set, type: 'icon' });
	}

	render(): React.ReactNode {
		return this.state.hasError ? this.props.fallback : this.props.children;
	}
}

type ResolvedIconProps<Props extends object> = {
	Icon: React.ComponentType<Props> | null;
	iconProps: Props;
	onUnsupportedName: () => void;
	terminalFallback: React.ReactNode;
};

function UnsupportedName({ onUnsupportedName }: { onUnsupportedName: () => void }): null {
	const onUnsupportedNameRef = useRef(onUnsupportedName);
	onUnsupportedNameRef.current = onUnsupportedName;
	const hasReportedRef = useRef(false);
	useEffect(() => {
		if (!hasReportedRef.current) {
			hasReportedRef.current = true;
			onUnsupportedNameRef.current();
		}
	}, []);
	return null;
}

/**
 * Keeps the RLL component inside its boundary. In transformed server builds RLL resolves the
 * component synchronously; in browsers it loads the icon chunk and uses the supplied fallback.
 */
function IconContent<Props extends object>({
	Icon,
	iconProps,
	onUnsupportedName,
	terminalFallback,
}: ResolvedIconProps<Props>): React.ReactNode {
	if (!Icon) {
		return (
			<>
				<UnsupportedName onUnsupportedName={onUnsupportedName} />
				{terminalFallback}
			</>
		);
	}

	return <Icon {...iconProps} />;
}

type LazyIconBoundaryProps<Props extends object> = {
	loadingFallback: React.ReactNode;
	Icon: React.ComponentType<Props> | null;
	iconProps: Props;
	name: string;
	set: IconSet;
	onError?: (error: LoadableIconError) => void;
	terminalFallback: React.ReactNode;
};

/**
 * Renders a lazy icon with its loading state, unsupported-name and load-failure handling.
 */
export function LazyIconBoundary<Props extends object>({
	loadingFallback,
	Icon,
	iconProps,
	name,
	set,
	onError,
	terminalFallback,
}: LazyIconBoundaryProps<Props>): React.ReactNode {
	const onUnsupportedName = React.useCallback(
		() => onError?.({ name, reason: 'unsupported-name', set, type: 'icon' }),
		[name, onError, set],
	);

	return (
		<IconLoadErrorBoundary
			fallback={terminalFallback}
			key={`${set}/${name}`}
			name={name}
			onError={onError}
			set={set}
		>
			<LazySuspense fallback={loadingFallback}>
				<IconContent
					Icon={Icon}
					iconProps={iconProps}
					onUnsupportedName={onUnsupportedName}
					terminalFallback={terminalFallback}
				/>
			</LazySuspense>
		</IconLoadErrorBoundary>
	);
}
