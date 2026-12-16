import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import RouterLinkProvider, { type RouterLinkComponentProps } from '../../src/router-link-provider';
import { useRouterLink } from '../../src/router-link-provider/hooks/use-router-link';

type MyRouterLinkConfig = {
	to: string;
	customProp?: string;
};

const MyRouterLinkComponent = React.forwardRef<
	HTMLAnchorElement,
	RouterLinkComponentProps<MyRouterLinkConfig>
>(({ href, children, ...rest }, ref) => {
	const resolvedHref = typeof href === 'string' ? href : href.to;
	const linkType = typeof href === 'string' ? 'simple' : 'advanced';
	const customAttribute = typeof href === 'string' ? undefined : href.customProp;

	return (
		<div
			ref={ref as React.Ref<HTMLDivElement>}
			data-test-link-type={linkType}
			data-custom-attribute={customAttribute}
			data-href={resolvedHref}
			{...rest}
		>
			{children}
		</div>
	);
});

const testId = 'my-link';

const ComponentWithRouterLink = ({
	href,
	children,
}: {
	href: string | MyRouterLinkConfig;
	children: React.ReactNode;
}) => {
	const RouterLink = useRouterLink<MyRouterLinkConfig>();

	if (!RouterLink) {
		return null;
	}

	return (
		<RouterLink href={href} data-testid={testId}>
			{children}
		</RouterLink>
	);
};

describe('RouterLinkProvider', () => {
	it('does not return a router link component when the AppProvider `routerLinkComponent` is undefined', () => {
		render(
			<RouterLinkProvider>
				<ComponentWithRouterLink href="/home">A link</ComponentWithRouterLink>
			</RouterLinkProvider>,
		);

		const link = screen.queryByTestId(testId);

		expect(link).not.toBeInTheDocument();
	});

	it('does not return a router link component when `useRouterLink()` is used without an AppProvider', () => {
		render(<ComponentWithRouterLink href="/home">A link</ComponentWithRouterLink>);

		const link = screen.queryByTestId(testId);

		expect(link).not.toBeInTheDocument();
	});

	it('renders simple configured links by passing a string to the `href` prop', () => {
		render(
			<RouterLinkProvider routerLinkComponent={MyRouterLinkComponent}>
				<ComponentWithRouterLink href="/home">A link</ComponentWithRouterLink>,
			</RouterLinkProvider>,
		);

		const link = screen.getByTestId(testId);

		expect(link).toHaveAttribute('data-test-link-type', 'simple');
	});

	it('renders advanced links by passing an object to the `href` prop', () => {
		render(
			<RouterLinkProvider routerLinkComponent={MyRouterLinkComponent}>
				<ComponentWithRouterLink
					href={{
						to: '/home',
						customProp: 'foo',
					}}
				>
					A link
				</ComponentWithRouterLink>
				,
			</RouterLinkProvider>,
		);

		const link = screen.getByTestId(testId);

		expect(link).toHaveAttribute('data-test-link-type', 'advanced');
		expect(link).toHaveAttribute('data-custom-attribute', 'foo');
	});
});
