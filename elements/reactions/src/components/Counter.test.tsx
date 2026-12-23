import React from 'react';

import { fireEvent, screen } from '@testing-library/react';

import { itemAt } from '../__tests__/_required';
import {
	mockReactDomWarningGlobal,
	renderWithIntl,
	useFakeTimers,
} from '../__tests__/_testing-library';
import {
	Counter,
	RENDER_COUNTER_TESTID,
	type CounterProps,
	RENDER_LABEL_TESTID,
	RENDER_COMPONENT_WRAPPER,
} from './Counter';

jest.mock('@atlaskit/motion/exiting-persistence', () => ({
	...jest.requireActual('@atlaskit/motion/exiting-persistence'),
	__esModule: true,
	default: ({ children }: { children: React.ReactNode }) => children,
}));

const renderCounter = (props: CounterProps) => {
	return renderWithIntl(<Counter {...props} />);
};

describe('@atlaskit/reactions/components/Counter', () => {
	mockReactDomWarningGlobal();
	useFakeTimers();

	it('should render counter', async () => {
		const value = 10;
		renderCounter({ value });
		const labelWrapper = await screen.findByTestId(RENDER_LABEL_TESTID);
		expect(labelWrapper).toBeInTheDocument();
		expect(labelWrapper.textContent).toEqual(value.toString());

		const wrapper = await screen.findByTestId(RENDER_COMPONENT_WRAPPER);
		expect(wrapper).toBeInTheDocument();
		expect(wrapper).toHaveCompiledCss('color', 'var(--ds-text-subtlest,#6b6e76)');
	});

	it('rolls only changed, non-empty labels and clears a reversed transition', () => {
		const { rerender } = renderCounter({ value: 0, rollCount: true });
		const wrapper = screen.getByTestId(RENDER_COMPONENT_WRAPPER);
		const layers = () => Array.from(wrapper.querySelectorAll('[aria-hidden="true"]'));

		rerender(<Counter value={1} rollCount />);
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toHaveTextContent('1');
		expect(layers()).toHaveLength(0);

		rerender(<Counter value={2} rollCount />);
		expect(layers().map((layer) => layer.textContent)).toEqual(['1', '2']);
		rerender(<Counter value={1} rollCount />);
		expect(layers().map((layer) => layer.textContent)).toEqual(['2', '1']);

		fireEvent.animationEnd(itemAt(layers(), 1));
		expect(layers()).toHaveLength(0);
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toHaveTextContent('1');

		rerender(<Counter value={0} rollCount />);
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toBeEmptyDOMElement();
		expect(layers()).toHaveLength(0);
	});

	it('does not animate a raw count change that leaves the compact label unchanged', () => {
		const { rerender } = renderCounter({ value: 1100, rollCount: true });
		rerender(<Counter value={1101} rollCount />);
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toHaveTextContent('1.1K');
		expect(
			screen.getByTestId(RENDER_COMPONENT_WRAPPER).querySelector('[aria-hidden="true"]'),
		).toBeNull();
	});

	it('should render counter with darker font if useDarkerFont is true', async () => {
		const value = 10;
		renderCounter({ value, useDarkerFont: true });
		const wrapper = await screen.findByTestId(RENDER_COMPONENT_WRAPPER);
		expect(wrapper).toBeInTheDocument();
		expect(wrapper).toHaveCompiledCss('color', 'var(--ds-text-subtle,#505258)');
	});

	it('should render counter with margin top if useUpdatedStyles is true', async () => {
		const value = 10;
		renderCounter({ value, useUpdatedStyles: true });
		const wrapper = await screen.findByTestId(RENDER_COMPONENT_WRAPPER);
		expect(wrapper).toBeInTheDocument();
		expect(wrapper).toHaveCompiledCss('margin-top', 'var(--ds-space-025,2px)');
	});

	it('should render each number breakpoint', () => {
		renderCounter({ value: 100 });
		const count1 = screen.getByText('100');
		expect(count1).toBeDefined();

		renderCounter({ value: 1000 });
		const count2 = screen.getByText('1K');
		expect(count2).toBeDefined();

		renderCounter({ value: 1476 });
		const count3 = screen.getByText('1.4K');
		expect(count3).toBeDefined();

		renderCounter({ value: 18000 });
		const count4 = screen.getByText('18K');
		expect(count4).toBeDefined();

		renderCounter({ value: 987576 });
		const count5 = screen.getByText('987.5K');
		expect(count5).toBeDefined();

		renderCounter({ value: 77777777 });
		const count6 = screen.getByText('77.7M');
		expect(count6).toBeDefined();
	});

	it('should render using custom limit and label', async () => {
		const value = 10;
		const limit = 10;
		const overLimitLabel = '9+';
		renderCounter({
			value,
			limit,
			overLimitLabel,
		});
		const labelWrapper = await screen.findByTestId(RENDER_LABEL_TESTID);
		expect(labelWrapper).toBeInTheDocument();
		expect(labelWrapper.textContent).toEqual(overLimitLabel);
	});

	it('should add highlight class', async () => {
		const value = 10;
		const highlight = true;
		renderCounter({ value, highlight });
		const labelWrapper = await screen.findByTestId(RENDER_LABEL_TESTID);
		expect(labelWrapper).toBeInTheDocument();
		expect(labelWrapper).toHaveCompiledCss('color', 'var(--ds-text-selected,#1868db)');
	});

	describe('should update number', () => {
		it('new entering ', async () => {
			const { rerender } = renderCounter({
				value: 5,
				animationDuration: 'large',
			});

			const animatedContainer = await screen.findByTestId(RENDER_COUNTER_TESTID);
			expect(animatedContainer).toBeInTheDocument();

			rerender(<Counter value={6} animationDuration="large" />);
			const labelWrapper = await screen.findByTestId(RENDER_LABEL_TESTID);
			expect(labelWrapper).toBeInTheDocument();
			expect(labelWrapper).toHaveTextContent('6');
		});

		it('value decreases', async () => {
			const { rerender } = renderCounter({
				value: 5,
				animationDuration: 'large',
			});

			const animatedContainer = await screen.findByTestId(RENDER_COUNTER_TESTID);
			expect(animatedContainer).toBeInTheDocument();

			rerender(<Counter value={4} animationDuration="large" />);
			const labelWrapper = await screen.findByTestId(RENDER_LABEL_TESTID);
			expect(labelWrapper).toBeInTheDocument();
			expect(labelWrapper).toHaveTextContent('4');
		});
	});

	it('clears the label at zero and switches to the overflow label at the limit', () => {
		const options = { limit: 10, overLimitLabel: '9+' };
		const { rerender } = renderCounter({ ...options, value: 9 });
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toHaveTextContent(/^9$/);

		rerender(<Counter {...options} value={10} />);
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toHaveTextContent('9+');

		rerender(<Counter {...options} value={0} />);
		expect(screen.getByTestId(RENDER_LABEL_TESTID)).toBeEmptyDOMElement();
	});
});
