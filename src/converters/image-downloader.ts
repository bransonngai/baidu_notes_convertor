import {App, TFile, requestUrl, normalizePath} from 'obsidian';

interface DownloadResult {
	content: string;
	downloaded: number;
	failed: number;
	skipped: number;
}

/**
 * Extract all external image URLs from markdown content.
 * Matches both ![alt](url) patterns and standalone URLs on Baidu CDN.
 */
function extractImageUrls(content: string): string[] {
	const urlSet = new Set<string>();

	// Match markdown image syntax: ![...](https://...)
	const mdImagePattern = /!\[[^\]]*\]\((https?:\/\/[^)]+)\)/g;
	let match: RegExpExecArray | null;
	while ((match = mdImagePattern.exec(content)) !== null) {
		urlSet.add(match[1]!);
	}

	// Match standalone URLs that are likely images (Baidu CDN or common image hosts)
	const standalonePattern = /(?<!\()(https?:\/\/\S+?\.(?:jpg|jpeg|png|gif|webp|bmp)(?:\?[^\s)]*)?)/gi;
	while ((match = standalonePattern.exec(content)) !== null) {
		urlSet.add(match[0]!);
	}

	return Array.from(urlSet);
}

/**
 * Determine file extension from Content-Type header or URL.
 */
function getExtension(url: string, contentType?: string): string {
	if (contentType) {
		const typeMap: Record<string, string> = {
			'image/jpeg': 'jpg',
			'image/png': 'png',
			'image/gif': 'gif',
			'image/webp': 'webp',
			'image/bmp': 'bmp',
		};
		for (const [mime, ext] of Object.entries(typeMap)) {
			if (contentType.includes(mime)) return ext;
		}
	}
	// Fallback: try to extract from URL
	const urlMatch = url.match(/\.(jpg|jpeg|png|gif|webp|bmp)/i);
	if (urlMatch) return urlMatch[1]!.toLowerCase() === 'jpeg' ? 'jpg' : urlMatch[1]!.toLowerCase();
	return 'jpg';
}

/**
 * Download all external images in the markdown content, save them locally,
 * and replace the URLs with local paths.
 */
export async function downloadAndReplaceImages(
	content: string,
	mdFile: TFile,
	app: App,
): Promise<DownloadResult> {
	const urls = extractImageUrls(content);
	if (urls.length === 0) {
		return {content, downloaded: 0, failed: 0, skipped: 0};
	}

	const vault = app.vault;
	const folder = mdFile.parent;
	const folderPath = folder ? folder.path : '';

	// Create img subfolder: img/{note_basename_with_underscores}/
	const noteBasename = mdFile.basename.replace(/ /g, '_').replace(/\.\.\./g, '');
	const imgFolderPath = normalizePath(`${folderPath}/img/${noteBasename}`);

	// Ensure the img folder exists
	if (!vault.getFolderByPath(imgFolderPath)) {
		await vault.createFolder(imgFolderPath);
	}

	let downloaded = 0;
	let failed = 0;
	let skipped = 0;
	let updatedContent = content;

	for (let i = 0; i < urls.length; i++) {
		const url = urls[i]!;
		const index = String(i + 1).padStart(3, '0');

		try {
			// We'll determine the extension after download; use a placeholder first
			// Check if any file with this index already exists
			const existingFiles = vault.getFolderByPath(imgFolderPath)?.children ?? [];
			const existing = existingFiles.find(
				f => f instanceof TFile && f.basename === index
			);

			if (existing) {
				// Image already downloaded, just replace the URL
				const localPath = `img/${noteBasename}/${(existing as TFile).name}`;
				updatedContent = replaceUrl(updatedContent, url, localPath);
				skipped++;
				continue;
			}

			const response = await requestUrl({url, method: 'GET'});
			const ext = getExtension(url, response.headers['content-type']);
			const filename = `${index}.${ext}`;
			const filePath = normalizePath(`${imgFolderPath}/${filename}`);

			await vault.createBinary(filePath, response.arrayBuffer);

			const localPath = `img/${noteBasename}/${filename}`;
			updatedContent = replaceUrl(updatedContent, url, localPath);
			downloaded++;
		} catch {
			console.error(`Failed to download image: ${url}`);
			failed++;
		}
	}

	return {content: updatedContent, downloaded, failed, skipped};
}

/**
 * Replace a URL in content, handling both ![](url) and standalone url patterns.
 */
function replaceUrl(content: string, url: string, localPath: string): string {
	const replacement = `![](${localPath})`;

	// Replace ![...](url) pattern
	const escaped = url.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
	const mdPattern = new RegExp(`!\\[[^\\]]*\\]\\(${escaped}\\)`, 'g');
	content = content.replace(mdPattern, replacement);

	// Replace any remaining standalone occurrences of the URL
	content = content.split(url).join(replacement);

	return content;
}
