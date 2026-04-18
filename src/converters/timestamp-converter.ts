import {TIMESTAMP_PATTERN, TRIPLE_BREAK_BOM_PATTERN, TRIPLE_BREAK_EMPTY_PATTERN} from '../utils/constants';

/**
 * Convert standalone timestamps in content to Obsidian video wiki links.
 * e.g. "1:23" → "[[video.mp4#t=1:23.00|1:23]]"
 */
export function convertTimestamps(content: string, videoFilename: string): string {
	// Reset lastIndex since we reuse global patterns
	TIMESTAMP_PATTERN.lastIndex = 0;

	let result = content.replace(TIMESTAMP_PATTERN, (_match, timestamp: string) => {
		const formatted = `${timestamp}.00`;
		return `[[${videoFilename}#t=${formatted}|${timestamp}]]`;
	});

	// Clean up excessive line breaks around timestamp links
	TRIPLE_BREAK_BOM_PATTERN.lastIndex = 0;
	result = result.replace(TRIPLE_BREAK_BOM_PATTERN, (_match, link: string) => ` ${link}\n`);

	TRIPLE_BREAK_EMPTY_PATTERN.lastIndex = 0;
	result = result.replace(TRIPLE_BREAK_EMPTY_PATTERN, (_match, link: string) => ` ${link}\n`);

	return result;
}
