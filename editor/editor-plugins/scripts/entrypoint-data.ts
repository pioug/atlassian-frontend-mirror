// Ignored via go/ees005
// eslint-disable-next-line import/no-namespace
import * as fs from 'fs';
import path from 'path';

// Ignored via go/ees005
// eslint-disable-next-line import/no-namespace
import * as ts from 'typescript';

interface ExtractedExportData {
	absoluteFilePath: string;
	atlaskitImportName: string;
	newExportKey: string;
	newExportValue: string;
	newRelativeFilePath: string;
}

interface FileData {
	fileContent: string;
	newRelativeFilePath: string;
}

interface NewExportData {
	newExportKey: string;
	newExportValue: string;
}

export interface EntryPointData {
	atlaskitImportName: string;
	exportData: NewExportData;
	fileData: FileData;
}

function getExports(folderPath: string) {
	const packageJsonPath = path.join(folderPath, 'package.json');
	const packageJson = JSON.parse(fs.readFileSync(packageJsonPath, 'utf8'));

	const exportsValue = packageJson['exports'];
	if (!exportsValue) {
		throw new Error(`Could not find exports in package.json at ${packageJsonPath}`);
	}

	const folderName = path.basename(folderPath);
	const data: ExtractedExportData[] = [];

	for (const key in exportsValue) {
		if (exportsValue.hasOwnProperty(key)) {
			const exportValue: unknown = exportsValue[key];
			// Entries with a `publish: null` condition are not published, so the public
			// editor-plugins package must not re-export them.
			if (
				typeof exportValue === 'object' &&
				exportValue !== null &&
				'publish' in exportValue &&
				exportValue.publish === null
			) {
				continue;
			}
			if (typeof exportValue !== 'string') {
				throw new Error(
					`Unsupported value for export "${key}" in ${packageJsonPath}: ${JSON.stringify(exportValue)}`,
				);
			}
			// Normalize the key
			const normalizedKey = key.startsWith('.') ? key.substring(1) : key;
			const normalizedValue = exportValue.startsWith('.') ? exportValue.substring(1) : exportValue;
			// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
			const shortenedFolderName = folderName.split('-').slice(2).join('-');
			// eslint-disable-next-line @atlassian/perf-linting/no-expensive-split-replace -- Ignored via go/ees017 (to be fixed)
			const newRelativeFilePath = exportValue.replace(
				'./src',
				path.join('src', shortenedFolderName),
			);
			data.push({
				newRelativeFilePath: newRelativeFilePath,
				newExportKey: './' + path.join(shortenedFolderName, normalizedKey),
				newExportValue: './' + newRelativeFilePath,
				atlaskitImportName: path.join('@atlaskit', folderName, normalizedKey),
				absoluteFilePath: path.join(folderPath, normalizedValue),
			});
		}
	}

	return data;
}

function getFileTopLevelStatements(fileName: string): string[] {
	const fileContents = fs.readFileSync(fileName, 'utf8');
	const sourceFile = ts.createSourceFile(fileName, fileContents, ts.ScriptTarget.Latest, true);

	const statements = sourceFile.statements.map((statement) => {
		// Using the TypeScript printer to get the full text of each top-level statement
		const printer = ts.createPrinter({
			newLine: ts.NewLineKind.LineFeed,
			removeComments: true,
		});
		return printer.printNode(ts.EmitHint.Unspecified, statement, sourceFile);
	});

	return statements;
}

function isTypeExport(exportName: string, statements: string[]): boolean {
	// Ignored via go/ees005
	// eslint-disable-next-line require-unicode-regexp
	const wholeExportNameRegex = new RegExp(`\\b${exportName}\\b`);
	const statement = statements.find(
		(statement) => wholeExportNameRegex.test(statement) && statement.startsWith('export'),
	);
	return (
		(statement?.startsWith('export type') ||
			statement?.startsWith('export interface') ||
			statement?.includes(`type ${exportName}`)) ??
		false
	);
}

function createExportStatementsForExport(importName: string, filePath: string) {
	const { variableExports, typeExports } = findExportedVariablesAndTypes(filePath);

	const exportStatements = [
		'// THIS FILE IS GENERATED via packages/editor/editor-plugins/scripts/update-editor-plugins.ts. DO NOT MODIFY IT MANUALLY.',
		'// Disable no-re-export rule for entry point files',
		'/* eslint-disable @atlaskit/editor/no-re-export */',
	];

	if (variableExports.length > 0) {
		const variableExportStatement = `export { ${variableExports.join(
			', ',
		)} } from '${importName}';`;
		exportStatements.push(variableExportStatement);
	}

	if (typeExports.length > 0) {
		const typeExportStatement = `export type { ${typeExports.join(', ')} } from '${importName}';`;
		exportStatements.push(typeExportStatement);
	}

	return exportStatements.join('\n');
}

export function findExportedVariablesAndTypes(fileName: string): {
	variableExports: string[];
	typeExports: string[];
} {
	const exportNames = getFileExportNames(fileName);
	const statements = getFileTopLevelStatements(fileName);
	const variableExports: string[] = [];
	const typeExports: string[] = [];
	exportNames.forEach((exportName) => {
		if (isTypeExport(exportName, statements)) {
			typeExports.push(exportName);
		} else {
			variableExports.push(exportName);
		}
	});
	return { variableExports, typeExports };
}

function getFileExportNames(fileName: string) {
	const exports: string[] = [];

	// Read the file content
	const sourceCode = ts.sys.readFile(fileName);
	if (!sourceCode) {
		throw new Error(`Could not read file: ${fileName}`);
	}

	// Create a source file
	const sourceFile = ts.createSourceFile(fileName, sourceCode, ts.ScriptTarget.Latest);

	// Function to traverse the AST
	const visit = (node: ts.Node) => {
		if (ts.isExportDeclaration(node)) {
			const exportClause = node.exportClause;
			if (exportClause && ts.isNamedExports(exportClause)) {
				exportClause.elements.forEach((exportedElement) => {
					// Ignored via go/ees005
					exports.push(exportedElement.name.text);
				});
			}
		} else if (
			ts.isTypeAliasDeclaration(node) ||
			ts.isInterfaceDeclaration(node) ||
			ts.isEnumDeclaration(node)
		) {
			if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
				// Ignored via go/ees005
				exports.push(node.name.text);
			}
		} else if (ts.isVariableStatement(node)) {
			if (node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword)) {
				node.declarationList.declarations.forEach((declaration) => {
					if (ts.isIdentifier(declaration.name)) {
						// Ignored via go/ees005
						exports.push(declaration.name.text);
					}
				});
			}
		} else if (ts.isFunctionDeclaration(node) || ts.isClassDeclaration(node)) {
			if (
				node.modifiers?.some((modifier) => modifier.kind === ts.SyntaxKind.ExportKeyword) &&
				node.name
			) {
				// Ignored via go/ees005
				exports.push(node.name.text);
			}
		} else if (ts.isExportAssignment(node)) {
			if (ts.isIdentifier(node.expression)) {
				// Ignored via go/ees005
				exports.push(node.expression.text);
			}
		}

		ts.forEachChild(node, visit);
	};

	// Start traversing
	visit(sourceFile);

	return exports;
}

export function getEntryPointDataForPlugin(pluginPath: string): EntryPointData[] {
	const exportsValue = getExports(pluginPath);
	const newExportData: EntryPointData[] = [];

	for (const {
		newRelativeFilePath,
		newExportKey,
		newExportValue,
		atlaskitImportName,
		absoluteFilePath,
	} of exportsValue) {
		const exportStatements = createExportStatementsForExport(atlaskitImportName, absoluteFilePath);
		newExportData.push({
			fileData: {
				newRelativeFilePath,
				fileContent: exportStatements,
			},
			exportData: {
				newExportKey,
				newExportValue,
			},
			atlaskitImportName,
		});
	}

	return newExportData;
}
