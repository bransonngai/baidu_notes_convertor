import {Notice, TFile, TFolder, Vault} from 'obsidian';
import {getMediaNotePath, getVideoFilesInFolder, isVideoFile} from '../utils/file-utils';
import {MEDIA_NOTE_PREFIX} from '../utils/constants';

/**
 * Create a "Media Note - {video}.md" file with frontmatter for a single video file.
 * Returns true if a new file was created.
 */
export async function createMediaNoteForVideo(videoFile: TFile, vault: Vault): Promise<boolean> {
	if (!isVideoFile(videoFile)) return false;

	const mdPath = getMediaNotePath(videoFile);
	if (vault.getFileByPath(mdPath)) {
		return false; // Already exists
	}

	const frontmatter = `---\nvideo: "[[${videoFile.name}]]"\n---\n`;
	await vault.create(mdPath, frontmatter);
	return true;
}

/**
 * Recursively create media notes for all video files in a folder.
 * Returns the number of files created.
 */
export async function createMediaNotesForFolder(folder: TFolder, vault: Vault): Promise<number> {
	const videoFiles = getVideoFilesInFolder(folder);
	let created = 0;

	for (const video of videoFiles) {
		const wasCreated = await createMediaNoteForVideo(video, vault);
		if (wasCreated) created++;
	}

	const skipped = videoFiles.length - created;
	new Notice(
		`Media notes: ${created} created, ${skipped} already existed (${videoFiles.length} videos found)`
	);
	return created;
}

/**
 * Create media notes for all video files in the same folder as the given file.
 */
export async function createMediaNotesForFileParent(file: TFile | TFolder, vault: Vault): Promise<number> {
	const folder = file instanceof TFolder ? file : file.parent;
	if (!folder) {
		new Notice('Cannot determine folder');
		return 0;
	}
	return createMediaNotesForFolder(folder, vault);
}
