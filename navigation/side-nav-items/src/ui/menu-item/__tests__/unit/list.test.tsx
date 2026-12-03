import React from 'react';

import { screen } from '@atlassian/testing-library/screen';
import { render } from '@atlassian/testing-library/testing-library/react';

import { List } from '../../list';
import { ListItem } from '../../list-item';

describe('List', () => {
	describe('renders for correct semantic components', () => {
		const originalNodeEnv = process.env.NODE_ENV;

		beforeEach(() => {
			process.env.NODE_ENV = originalNodeEnv;
		});

		it('should render for list items', () => {
			render(
				<List>
					<ListItem>Hello world</ListItem>
				</List>,
			);

			expect(screen.getByText('Hello world')).toBeInTheDocument();
		});

		it('should render interactive content inside list items', () => {
			render(
				<List>
					<ListItem>
						<button type="button">Hello world</button>
					</ListItem>
				</List>,
			);

			expect(screen.getByText('Hello world')).toBeInTheDocument();
		});

		it('should render in production', () => {
			process.env.NODE_ENV = 'production';

			render(
				<List>
					<ListItem>
						<button type="button">Hello world</button>
					</ListItem>
				</List>,
			);

			expect(screen.getByText('Hello world')).toBeInTheDocument();
		});

		it('should render list items wrapped in non-semantic divs', () => {
			render(
				<List>
					<div>
						<ListItem>
							<button type="button">Hello world</button>
						</ListItem>
					</div>
				</List>,
			);

			expect(screen.getByText('Hello world')).toBeInTheDocument();
		});

		it('should render each list item', () => {
			render(
				<List>
					<ListItem>Apple</ListItem>
					<ListItem>
						<button type="button">Banana</button>
					</ListItem>
					<ListItem>
						<button type="button">Cherry</button>
					</ListItem>
				</List>,
			);

			expect(screen.getByText('Apple')).toBeInTheDocument();
			expect(screen.getByText('Banana')).toBeInTheDocument();
			expect(screen.getByText('Cherry')).toBeInTheDocument();
		});
	});
});
