import React from 'react';

import { render } from '@testing-library/react';

import type { Layout as RichMediaLayout } from '@atlaskit/adf-schema/rich-media-common';
import '@atlaskit/link-test-helpers/jest';
import UIMediaSingle from '@atlaskit/editor-common/MediaSingle';
import { WidthContext } from '@atlaskit/editor-common/WidthProvider';
import Client from '@atlaskit/link-provider/client';
import { SmartCardProvider as Provider } from '@atlaskit/link-provider/smart-card-provider';
import { Pressable } from '@atlaskit/primitives/compiled/pressable';
import type { RendererAppearance } from '@atlaskit/renderer/types';
import { Card } from '@atlaskit/smart-card/card/lazy';
import { CardSSR } from '@atlaskit/smart-card/ssr';
import { mockExpDisabled } from '@atlassian/experiment-test-utils/mock-exp-disabled';
import { mockExpEnabled } from '@atlassian/experiment-test-utils/mock-exp-enabled';

import EmbedCard from '../../../../react/nodes/embedCard';
import { getCardClickHandler } from '../../../../react/utils/getCardClickHandler';

jest.mock('@atlaskit/smart-card/card/lazy', () => ({
	...jest.requireActual('@atlaskit/smart-card/card/lazy'),
	Card: jest.fn(() => <div data-testid="smart-card" />),
}));

jest.mock('@atlaskit/smart-card/ssr', () => ({
	CardSSR: jest.fn(() => <div data-testid="smart-card-ssr" />),
}));

jest.mock('@atlaskit/tmp-editor-statsig/editor-experiment', () => ({
	...jest.requireActual('@atlaskit/tmp-editor-statsig/editor-experiment'),
	editorExperiment: () => false,
}));

// eslint-disable-next-line @atlassian/a11y/require-jest-coverage
describe('Renderer - React/Nodes/EmbedCard', () => {
	const url =
		'https://pug.jira-dev.com/wiki/spaces/CE/blog/2017/08/18/3105751050/A+better+REST+API+for+Confluence+Cloud+via+Swagger';

	it('renders an SSR card when SSR is enabled', () => {
		jest.clearAllMocks();
		render(
			<Provider client={new Client('staging')}>
				<EmbedCard url={url} layout="full-width" smartLinks={{ ssr: true }} />
			</Provider>,
		);

		expect(CardSSR).toHaveBeenCalledTimes(1);
		expect(Card).not.toHaveBeenCalled();
	});

	it('renders a client card when SSR is disabled', () => {
		jest.clearAllMocks();
		render(
			<Provider client={new Client('staging')}>
				<EmbedCard url={url} layout="full-width" smartLinks={{ ssr: false }} />
			</Provider>,
		);

		expect(CardSSR).not.toHaveBeenCalled();
		expect(Card).toHaveBeenCalledTimes(1);
	});

	it('should call consumer onClick with destinationUrl from Card when provided', () => {
		const mockedOnClick = jest.fn();
		const mockedEvent = { target: {} } as unknown as React.MouseEvent<HTMLElement>;

		// Test getCardClickHandler directly — the Card mock calls onClick(e) without the
		// second argument, so we test the closure in isolation to verify the destinationUrl
		// extraction logic without the mock Card interfering.
		const onCardClick = getCardClickHandler({ smartCard: { onClick: mockedOnClick } }, url);

		// Card/CardSSR now calls onClick(e, { destinationUrl }) — simulate that
		onCardClick!(mockedEvent, {
			destinationUrl: 'https://resolved.com',
			url: 'https://original.com',
		});

		// Consumer (e.g. Confluence router) receives the resolved url, not the ADF url
		expect(mockedOnClick).toHaveBeenCalledWith(mockedEvent, 'https://resolved.com');
	});

	it('should fall back to ADF url when Card onClick fires with no destinationUrl', () => {
		const mockedOnClick = jest.fn();
		const mockedEvent = { target: {} } as unknown as React.MouseEvent<HTMLElement>;

		const onCardClick = getCardClickHandler({ smartCard: { onClick: mockedOnClick } }, url);

		// Card fires onClick with empty meta (no destinationUrl)
		onCardClick!(mockedEvent, {});

		// Falls back to the ADF node's url when destinationUrl is absent
		expect(mockedOnClick).toHaveBeenCalledWith(mockedEvent, url);
	});

	it('should render Card with frameStyle if provided as SmartLinks prop', () => {
		render(
			<Provider client={new Client('staging')}>
				<EmbedCard url={url} layout={'full-width'} smartLinks={{ frameStyle: 'hide' }} />
			</Provider>,
		);
		expect((Card as unknown as jest.Mock).mock.lastCall?.[0]).toEqual(
			expect.objectContaining({
				frameStyle: 'hide',
				appearance: 'embed',
			}),
		);
	});

	describe('width', () => {
		const mediaSingleSelector = '.mediaSingleView-content-wrap';

		const mountEmbedCard = (
			documentWidth: number = 0,
			props?: Partial<React.ComponentProps<typeof EmbedCard>>,
		) =>
			render(
				<Provider client={new Client('staging')}>
					<WidthContext.Provider value={{ width: documentWidth, breakpoint: 'S' }}>
						<EmbedCard layout="full-width" url={url} {...props} />
					</WidthContext.Provider>
				</Provider>,
			);

		const runTest = (
			documentWidth: number,
			rendererAppearance: RendererAppearance,
			layout: RichMediaLayout,
			expectedWidth: string,
			isInsideOfInlineExtension = false,
		) => {
			it(`should set container width to ${expectedWidth}`, () => {
				const { baseElement } = mountEmbedCard(documentWidth, {
					layout,
					rendererAppearance,
					isInsideOfInlineExtension,
				});

				expect(baseElement.querySelector(mediaSingleSelector)).toHaveStyleDeclaration(
					'width',
					expectedWidth,
				);
			});
		};

		const runScenarios = (
			documentWidth: number,
			scenarios: { [key: string]: string },
			isInsideOfInlineExtension?: boolean,
		) => {
			describe(`when document width is ${documentWidth}`, () => {
				describe.each([['comment'], ['full-page'], ['full-width'], ['mobile']])(
					'with renderer appearance %s',
					(rendererAppearance: string) => {
						describe.each(Object.entries(scenarios))(
							'with layout %s',
							(layout: string, expectedWidth: string) => {
								runTest(
									documentWidth,
									rendererAppearance as RendererAppearance,
									layout as RichMediaLayout,
									expectedWidth,
									isInsideOfInlineExtension,
								);
							},
						);
					},
				);
			});
		};

		runScenarios(2000, { 'full-width': '1800px', wide: '1010px' });
		runScenarios(1000, { 'full-width': '904px', wide: '904px' });
		runScenarios(600, { 'full-width': '504px', wide: '100%' });
		runScenarios(200, { 'full-width': '104px', wide: '100%' });

		// when embedcard is rendered inside of inline extension
		runScenarios(2000, { 'full-width': '1800px', wide: '1010px' });
		runScenarios(1000, { 'full-width': '904px', wide: '904px' });
		runScenarios(600, { 'full-width': '504px', wide: '600px' }, true);
		runScenarios(200, { 'full-width': '104px', wide: '200px' }, true);

		describe('allowEmbedDisplayAsBlock', () => {
			it.each([
				{ allowEmbedDisplayAsBlock: true, documentWidth: 400, expectedAppearance: 'block' },
				{ allowEmbedDisplayAsBlock: false, documentWidth: 400, expectedAppearance: 'embed' },
				{ allowEmbedDisplayAsBlock: undefined, documentWidth: 400, expectedAppearance: 'embed' },
				{ allowEmbedDisplayAsBlock: true, documentWidth: 1000, expectedAppearance: 'embed' },
			])(
				'renders $expectedAppearance appearance at document width $documentWidth when allowEmbedDisplayAsBlock is $allowEmbedDisplayAsBlock',
				({ allowEmbedDisplayAsBlock, documentWidth, expectedAppearance }) => {
					mockExpEnabled('platform_editor_add_allow_embed_display_as_block');
					mockExpEnabled('platform_editor_preview_panel_responsiveness');
					jest.clearAllMocks();
					mountEmbedCard(documentWidth, { smartLinks: { allowEmbedDisplayAsBlock } });

					expect(jest.mocked(Card).mock.calls.at(-1)?.[0].appearance).toBe(expectedAppearance);
				},
			);

			it.each([
				{ allowEmbedDisplayAsBlock: true, expectedAppearance: 'block' },
				{ allowEmbedDisplayAsBlock: false, expectedAppearance: 'embed' },
				{ allowEmbedDisplayAsBlock: undefined, expectedAppearance: 'embed' },
			])(
				'renders $expectedAppearance with option $allowEmbedDisplayAsBlock when the legacy experiment is off',
				({ allowEmbedDisplayAsBlock, expectedAppearance }) => {
					mockExpEnabled('platform_editor_add_allow_embed_display_as_block');
					mockExpDisabled('platform_editor_preview_panel_responsiveness');
					jest.clearAllMocks();
					mountEmbedCard(400, { smartLinks: { allowEmbedDisplayAsBlock } });

					expect(jest.mocked(Card).mock.calls.at(-1)?.[0].appearance).toBe(expectedAppearance);
				},
			);

			describe('when platform_editor_add_allow_embed_display_as_block is off', () => {
				it.each([
					{ isResponsivenessEnabled: true, allowEmbedDisplayAsBlock: false, expected: 'block' },
					{ isResponsivenessEnabled: true, allowEmbedDisplayAsBlock: undefined, expected: 'block' },
					{ isResponsivenessEnabled: false, allowEmbedDisplayAsBlock: true, expected: 'embed' },
				])(
					'renders $expected appearance when platform_editor_preview_panel_responsiveness is $isResponsivenessEnabled and allowEmbedDisplayAsBlock is $allowEmbedDisplayAsBlock',
					({ isResponsivenessEnabled, allowEmbedDisplayAsBlock, expected }) => {
						mockExpDisabled('platform_editor_add_allow_embed_display_as_block');
						if (isResponsivenessEnabled) {
							mockExpEnabled('platform_editor_preview_panel_responsiveness');
						} else {
							mockExpDisabled('platform_editor_preview_panel_responsiveness');
						}
						jest.clearAllMocks();
						mountEmbedCard(400, { smartLinks: { allowEmbedDisplayAsBlock } });

						expect(jest.mocked(Card).mock.calls.at(-1)?.[0].appearance).toBe(expected);
					},
				);
			});
		});

		describe('height-only embed collapse repro (EDSD-2436)', () => {
			const mediaWrapperSelector = '.mediaSingleView-content-wrap > div';
			const originalHeight = 480;

			// Live scenario: NCE Confluence embed provides an absolute height (data-card-original-height="480")
			// but NO originalWidth. data-width is 100 (percentage). We reproduce across document widths.
			// The height-only path never reaches the ratio fallback branch.
			it('a height-only embed (no originalWidth) emits an explicit height spacer', () => {
				const { baseElement } = render(
					<Provider client={new Client('staging')}>
						<WidthContext.Provider value={{ width: 680, breakpoint: 'S' }}>
							<EmbedCard layout="center" url={url} originalHeight={originalHeight} />
						</WidthContext.Provider>
					</Provider>,
				);

				const wrapper = baseElement.querySelector(mediaWrapperSelector);
				// Height-only mode must produce an explicit height (independent of parent width),
				// otherwise the embed collapses to 0.
				expect(wrapper).toHaveStyleDeclaration('height', `${originalHeight}px`, {
					target: '::after',
				});
				// And it must NOT use a padding-bottom ratio (which collapses when width resolves to 0).
				expect(wrapper).not.toHaveStyleDeclaration('padding-bottom', expect.anything(), {
					target: '::after',
				});
			});

			it.each([2000, 1000, 680, 200, 0])(
				'height-only embed keeps an explicit height spacer at document width %d',
				(documentWidth) => {
					const { baseElement } = render(
						<Provider client={new Client('staging')}>
							<WidthContext.Provider value={{ width: documentWidth, breakpoint: 'S' }}>
								<EmbedCard layout="center" url={url} originalHeight={originalHeight} />
							</WidthContext.Provider>
						</Provider>,
					);

					expect(baseElement.querySelector(mediaWrapperSelector)).toHaveStyleDeclaration(
						'height',
						`${originalHeight}px`,
						{ target: '::after' },
					);
				},
			);

			// The live broken DOM showed data-width-type="percentage" (ratio path), so the embed
			// had BOTH width and height. Reproduce that path and inspect the emitted padding-bottom.
			it.each([2000, 1000, 680, 200, 0])(
				'ratio-path embed (finite width+height) never emits NaN padding-bottom at document width %d',
				(documentWidth) => {
					const { baseElement } = render(
						<Provider client={new Client('staging')}>
							<WidthContext.Provider value={{ width: documentWidth, breakpoint: 'S' }}>
								<EmbedCard
									layout="center"
									url={url}
									originalHeight={originalHeight}
									originalWidth={640}
								/>
							</WidthContext.Provider>
						</Provider>,
					);

					const wrapper = baseElement.querySelector(mediaWrapperSelector);
					// The ratio path must never emit a NaN padding-bottom (which collapses the box).
					// calc(NaN% + 32px) would be the live-bug signature.
					expect(wrapper).not.toHaveStyleDeclaration('padding-bottom', 'calc(NaN% + 32px)', {
						target: '::after',
					});
					expect(wrapper).not.toHaveStyleDeclaration('padding-bottom', 'calc(NaN% + 32px)');
				},
			);

			// Direct MediaSingle repro: ratio path with a zero/non-finite lineLength (editorWidth)
			// is what collapses the box in the live bug. getMediaSinglePixelWidth(100, 0) -> 0,
			// then (height/width)*0 -> 0, then (0/0)*100 -> NaN -> calc(NaN% + 32px).
			const msSelector = '.mediaSingleView-content-wrap > div';

			it.each([0, undefined, NaN])(
				'MediaSingle ratio path with lineLength=%p falls back to explicit height (fix)',
				(lineLength) => {
					const { baseElement } = render(
						<UIMediaSingle
							layout="center"
							width={640}
							height={480}
							pctWidth={100}
							nodeType="embedCard"
							lineLength={lineLength as unknown as number}
							hasFallbackContainer
						>
							<div />
						</UIMediaSingle>,
					);

					const wrapper = baseElement.querySelector(msSelector);
					// Fix: falls back to the absolute height (+32px embed header, matching the ratio
					// path's `calc(... + 32px)`), no NaN padding-bottom.
					expect(wrapper).toHaveStyleDeclaration('height', '512px', { target: '::after' });
					expect(wrapper).not.toHaveStyleDeclaration('padding-bottom', 'calc(NaN% + 32px)', {
						target: '::after',
					});
				},
			);
		});

		describe('with ssr', () => {
			const mountEmbedCardSSR = (rendererAppearance: RendererAppearance = 'full-width') =>
				mountEmbedCard(0, {
					rendererAppearance,
					smartLinks: { ssr: true },
				});

			it(`should set container width to editor full layout width on renderer appearance full-width`, () => {
				const { baseElement } = mountEmbedCardSSR();

				expect(baseElement.querySelector(mediaSingleSelector)).toHaveStyleDeclaration(
					'width',
					'1704px',
				);
			});

			it(`should set container width to editor default layout width on renderer appearance that is not full-width`, () => {
				const { baseElement } = mountEmbedCardSSR('full-page');

				expect(baseElement.querySelector(mediaSingleSelector)).toHaveStyleDeclaration(
					'width',
					'664px',
				);
			});

			describe('when isSSR is true', () => {
				const BASE_ENV = process.env;
				const mountEmbedCardSSR = (rendererAppearance: RendererAppearance = 'full-width') =>
					mountEmbedCard(0, {
						rendererAppearance,
						smartLinks: { ssr: true },
						layout: 'center',
					});
				beforeEach(() => {
					process.env = {
						...process.env,
						REACT_SSR: '1',
					};
				});

				afterEach(() => {
					process.env = BASE_ENV;
				});

				it('should media container has correct max width', () => {
					// this test is to ensure the embed card media container has correct max-width applied
					// HOT-117393 https://ops.internal.atlassian.com/jira/browse/HOT-117393?src=confmacro
					const { baseElement } = mountEmbedCardSSR();
					const mediaSingleElement = baseElement.querySelector(mediaSingleSelector);
					expect(mediaSingleElement).toHaveAttribute('data-width-type', 'percentage');
					expect(mediaSingleElement).toHaveStyleDeclaration(
						'max-width',
						'var(--ak-editor-max-container-width)',
					);
				});
			});
		});
	});
});

describe('Renderer - React/Nodes/EmbedCard - CompetitorPrompt', () => {
	const MockCompetitorPrompt = jest.fn(() => (
		<Pressable role="button" aria-label="competitor prompt">
			Prompt
		</Pressable>
	));

	beforeEach(() => {
		MockCompetitorPrompt.mockClear();
	});

	it('should pass through CompetitorPrompt compeont when provided', () => {
		render(
			<Provider client={new Client('staging')}>
				<EmbedCard
					url={'test.com'}
					layout={'full-width'}
					smartLinks={{
						CompetitorPrompt: MockCompetitorPrompt,
					}}
				/>
			</Provider>,
		);

		expect((Card as unknown as jest.Mock).mock.lastCall?.[0]).toEqual(
			expect.objectContaining({
				CompetitorPrompt: MockCompetitorPrompt,
				url: 'test.com',
			}),
		);
	});
});
