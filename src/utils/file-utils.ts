import {TFile, TFolder} from 'obsidian';
import {MEDIA_NOTE_PREFIX, VIDEO_EXTENSIONS} from './constants';

export function isVideoFile(file: TFile): boolean {
	return VIDEO_EXTENSIONS.has(file.extension.toLowerCase());
}

export function isMediaNote(file: TFile): boolean {
	return file.extension === 'md' && file.name.startsWith(MEDIA_NOTE_PREFIX);
}

export function getMediaNoteName(videoFile: TFile): string {
	return `${MEDIA_NOTE_PREFIX}${videoFile.basename}.md`;
}

export function getMediaNotePath(videoFile: TFile): string {
	const folder = videoFile.parent;
	const name = getMediaNoteName(videoFile);
	return folder ? `${folder.path}/${name}` : name;
}

/**
 * Find the video file that corresponds to a "Media Note - X.md" file.
 * Searches the same folder for any video file whose basename matches.
 */
export function getVideoForMediaNote(mdFile: TFile): TFile | null {
	if (!mdFile.name.startsWith(MEDIA_NOTE_PREFIX)) return null;
	const videoBasename = mdFile.basename.slice(MEDIA_NOTE_PREFIX.length);
	const folder = mdFile.parent;
	if (!folder) return null;

	for (const child of folder.children) {
		if (child instanceof TFile && isVideoFile(child) && child.basename === videoBasename) {
			return child;
		}
	}
	return null;
}

/**
 * Recursively collect files from a folder that match a filter function.
 */
export function getFilesRecursive(folder: TFolder, filter: (f: TFile) => boolean): TFile[] {
	const results: TFile[] = [];
	for (const child of folder.children) {
		if (child instanceof TFile && filter(child)) {
			results.push(child);
		} else if (child instanceof TFolder) {
			results.push(...getFilesRecursive(child, filter));
		}
	}
	return results;
}

export function getVideoFilesInFolder(folder: TFolder): TFile[] {
	return getFilesRecursive(folder, isVideoFile);
}

export function getMediaNoteFilesInFolder(folder: TFolder): TFile[] {
	return getFilesRecursive(folder, isMediaNote);
}
