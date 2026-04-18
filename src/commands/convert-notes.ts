import {Notice, TFile, TFolder} from 'obsidian';
import type BaiduNotesPlugin from '../main';
import {convertChineseContent} from '../converters/chinese-converter';
import {downloadAndReplaceImages} from '../converters/image-downloader';
import {convertTimestamps} from '../converters/timestamp-converter';
import {cleanContent} from '../converters/content-cleaner';
import {getVideoForMediaNote, getMediaNoteFilesInFolder} from '../utils/file-utils';

/**
 * Convert a single Baidu media note:
 * 1. Download images (must be first — URLs are in original content)
 * 2. Convert Simplified → Traditional Chinese
 * 3. Convert timestamps → video wiki links
 * 4. Clean up content (BOM, repetitions, whitespace)
 */
export async function convertMediaNote(mdFile: TFile, plugin: BaiduNotesPlugin): Promise<void> {
	const {vault} = plugin.app;
	const settings = plugin.settings;
	let content = await vault.read(mdFile);
	const originalContent = content;
	const summary: string[] = [];

	// 1. Download images
	if (settings.downloadImages) {
		const result = await downloadAndReplaceImages(content, mdFile, plugin.app);
		content = result.content;
		if (result.downloaded > 0 || result.failed > 0) {
			summary.push(`Images: ${result.downloaded} downloaded, ${result.skipped} skipped, ${result.failed} failed`);
		}
	}

	// 2. Convert Chinese
	if (settings.convertChinese) {
		content = convertChineseContent(
			content,
			settings.chineseVariant,
			settings.ignoreWords,
			settings.customReplacements,
		);
		summary.push('Chinese converted');
	}

	// 3. Convert timestamps
	if (settings.convertTimestamps) {
		const videoFile = getVideoForMediaNote(mdFile);
		if (videoFile) {
			content = convertTimestamps(content, videoFile.name);
			summary.push('Timestamps converted');
		}
	}

	// 4. Clean content
	if (settings.cleanupContent) {
		content = cleanContent(content);
		summary.push('Content cleaned');
	}

	// Write back only if content changed
	if (content !== originalContent) {
		await vault.modify(mdFile, content);
		new Notice(`Converted: ${mdFile.name}\n${summary.join(', ')}`);
	} else {
		new Notice(`No changes needed: ${mdFile.name}`);
	}
}

/**
 * Recursively convert all media notes in a folder.
 */
export async function convertMediaNotesInFolder(folder: TFolder, plugin: BaiduNotesPlugin): Promise<void> {
	const mdFiles = getMediaNoteFilesInFolder(folder);
	if (mdFiles.length === 0) {
		new Notice('No media notes found in folder');
		return;
	}

	new Notice(`Converting ${mdFiles.length} media notes...`);
	let converted = 0;
	let errors = 0;

	for (const mdFile of mdFiles) {
		try {
			await convertMediaNote(mdFile, plugin);
			converted++;
		} catch (e) {
			console.error(`Error converting ${mdFile.path}:`, e);
			errors++;
		}
	}

	new Notice(`Done: ${converted} converted, ${errors} errors (${mdFiles.length} total)`);
}
