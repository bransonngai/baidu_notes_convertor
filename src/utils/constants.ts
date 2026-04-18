export const VIDEO_EXTENSIONS = new Set([
	'mp4', 'mov', 'mkv', 'ogv', 'webm', 'avi', 'wmv', 'flv',
]);

export const MEDIA_NOTE_PREFIX = 'Media Note - ';

/** Matches standalone timestamps like 1:23 or 1:23:45, not already inside [[ ]] wiki links */
export const TIMESTAMP_PATTERN = /(?<!\[\[)(?<![|\]])\b(\d{1,2}:\d{2}(?::\d{2})?)\b(?![^\[]*\]\])/g;

/** Matches triple repetitions of alphanumeric+symbol patterns */
export const TRIPLE_REPEAT_PATTERN = /([A-Za-z0-9=.×/\-+()<>]+)\1\1(?![A-Za-z0-9=.×/\-+()<>])/g;

/** Patterns for lines with only spaces (4/8/12) */
export const SPACE_LINE_PATTERNS = [
	/\n {4}\r?\n/g,
	/\n {8}\r?\n/g,
	/\n {12}\r?\n/g,
];

/** Excessive line breaks around timestamp links */
export const TRIPLE_BREAK_BOM_PATTERN = /\n\n\ufeff\n\n(\[\[[^\]]*#t=\d{1,2}:\d{2}(?::\d{2})?\.\d{2}\|[^\]]*\]\])\n\n\ufeff\n\n/g;
export const TRIPLE_BREAK_EMPTY_PATTERN = /\n\n\n(\[\[[^\]]*#t=\d{1,2}:\d{2}(?::\d{2})?\.\d{2}\|[^\]]*\]\])\n\n\n/g;
