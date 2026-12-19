import { merge, type PartialResponseFileItem } from '@atlaskit/media-client/test-helpers';

import { type FileItemGenerator, generateSampleFileItem } from '../sampleFileItems';
import { artifactSets } from './artifactSets';
import { createItemWithBinaries } from './createItemWithBinaries';
import type { ArtifactsSet, ItemWithBinariesGenerator } from './types';

const createItemWithBinariesGenerator =
	(
		fileItemGenerator: FileItemGenerator,
		artifactsSet: ArtifactsSet,
		override?: PartialResponseFileItem,
	): ItemWithBinariesGenerator =>
	async (overrideItem) => {
		const [fileItem, identifier] = fileItemGenerator(merge(override, overrideItem));
		const itemWithBinaries = await createItemWithBinaries(fileItem, artifactsSet);
		return [itemWithBinaries, identifier];
	};

const workingImgWithRemotePreview = {
	jpgCat: createItemWithBinariesGenerator(
		generateSampleFileItem.workingImgWithRemotePreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.jpgCat,
	),
};

const workingJpegWithRemotePreview = {
	jpgCat: createItemWithBinariesGenerator(
		generateSampleFileItem.workingJpegWithRemotePreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.jpgCat,
	),
};

const workingImgWithRemotePreviewInRecentsCollection = {
	jpgCat: createItemWithBinariesGenerator(
		generateSampleFileItem.workingImgWithRemotePreviewInRecentsCollection,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.jpgCat,
	),
};

const workingPdfWithRemotePreview = {
	pdfAnatomy: createItemWithBinariesGenerator(
		generateSampleFileItem.workingPdfWithRemotePreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.pdfAnatomy,
	),
};

const workingPdfWithoutRemotePreview = {
	pdfAnatomy: createItemWithBinariesGenerator(
		generateSampleFileItem.workingPdfWithoutRemotePreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.pdfAnatomyNoPreview,
	),
};

const workingPdfWithLocalPreview = {
	pdfAnatomy: createItemWithBinariesGenerator(
		generateSampleFileItem.workingPdfWithLocalPreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.pdfAnatomy,
	),
};

const workingAudioWithoutRemotePreview = {
	mp3Sonata: createItemWithBinariesGenerator(
		generateSampleFileItem.workingAudioWithoutRemotePreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.mp3Sonata,
	),
};

const passwordPdf = {
	passwordPdf: createItemWithBinariesGenerator(
		generateSampleFileItem.passwordPdf,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.passwordPdf,
	),
};

const workingVideo = {
	videoTeacup: createItemWithBinariesGenerator(
		generateSampleFileItem.workingVideo,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.videoTeacup,
	),
	videoFire: createItemWithBinariesGenerator(
		generateSampleFileItem.workingVideo,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.videoFire,
	),

	videoCaptions: createItemWithBinariesGenerator(
		generateSampleFileItem.videoCaptions,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.videoCaptions,
	),
};

const svg = {
	// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
	svgCar: createItemWithBinariesGenerator(generateSampleFileItem.svg, artifactSets.svgCar),
	// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
	svgOpenWeb: createItemWithBinariesGenerator(generateSampleFileItem.svg, artifactSets.svgOpenWeb, {
		details: { name: 'OpenWeb.svg' },
	}),
	svgAjDigitalCamera: createItemWithBinariesGenerator(
		generateSampleFileItem.svg,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.svgAjDigitalCamera,
		{ details: { name: 'ajDigitalCamera.svg' } },
	),
	// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
	svgAtom: createItemWithBinariesGenerator(generateSampleFileItem.svg, artifactSets.svgAtom, {
		details: { name: 'atom.svg' },
	}),
	failedProcessing: createItemWithBinariesGenerator(
		generateSampleFileItem.svgFailedProcessing,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.svgAjDigitalCamera,
		{ details: { name: 'ajDigitalCamera-failed-processing.svg' } },
	),
	binaryCorrupted: createItemWithBinariesGenerator(
		generateSampleFileItem.svg,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.svgAjDigitalCameraCorrupted,
		{ details: { name: 'ajDigitalCamera-corrupted.svg' } },
	),
};

const abuse = {
	// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
	image: createItemWithBinariesGenerator(generateSampleFileItem.abuseImage, artifactSets.jpgCat),
	svg: createItemWithBinariesGenerator(
		generateSampleFileItem.abuseSvg,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.svgAjDigitalCameraCorrupted,
		{ details: { name: 'corrupted-binary.svg' } },
	),
	pdfNoPreview: createItemWithBinariesGenerator(
		generateSampleFileItem.abusePdfNoPreview,
		// @ts-expect-error TS2345: this named sample fixture is declared in the complete artifactSets map.
		artifactSets.pdfAnatomyNoPreview,
	),
};

/* type GenerateItemWithBinaries = {
  [key in keyof typeof generateSampleFileItem]: Record<
    string,
    ItemWithBinariesGenerator
  >;
}; */

// TODO: enforce type GenerateItemWithBinaries
export const generateItemWithBinaries: {
	workingImgWithRemotePreview: {
		jpgCat: ItemWithBinariesGenerator;
	};
	workingImgWithRemotePreviewInRecentsCollection: {
		jpgCat: ItemWithBinariesGenerator;
	};
	workingJpegWithRemotePreview: {
		jpgCat: ItemWithBinariesGenerator;
	};
	workingPdfWithRemotePreview: {
		pdfAnatomy: ItemWithBinariesGenerator;
	};
	workingPdfWithoutRemotePreview: {
		pdfAnatomy: ItemWithBinariesGenerator;
	};
	workingPdfWithLocalPreview: {
		pdfAnatomy: ItemWithBinariesGenerator;
	};
	workingVideo: {
		videoTeacup: ItemWithBinariesGenerator;
		videoFire: ItemWithBinariesGenerator;
		videoCaptions: ItemWithBinariesGenerator;
	};
	workingAudioWithoutRemotePreview: {
		mp3Sonata: ItemWithBinariesGenerator;
	};
	passwordPdf: {
		passwordPdf: ItemWithBinariesGenerator;
	};
	svg: {
		svgCar: ItemWithBinariesGenerator;
		svgOpenWeb: ItemWithBinariesGenerator;
		svgAjDigitalCamera: ItemWithBinariesGenerator;
		svgAtom: ItemWithBinariesGenerator;
		failedProcessing: ItemWithBinariesGenerator;
		binaryCorrupted: ItemWithBinariesGenerator;
	};
	abuse: {
		image: ItemWithBinariesGenerator;
		svg: ItemWithBinariesGenerator;
		pdfNoPreview: ItemWithBinariesGenerator;
	};
} = {
	workingImgWithRemotePreview,
	workingImgWithRemotePreviewInRecentsCollection,
	workingJpegWithRemotePreview,
	workingPdfWithRemotePreview,
	workingPdfWithoutRemotePreview,
	workingPdfWithLocalPreview,
	workingVideo,
	workingAudioWithoutRemotePreview,
	passwordPdf,
	svg,
	abuse,
	// workingArchive,
	// workingUnknown,
	// workingGif,
	// failedPdf,
	// processingPdf,
	// failedVideo,
};
