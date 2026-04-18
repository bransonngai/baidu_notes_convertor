import {TRIPLE_REPEAT_PATTERN, SPACE_LINE_PATTERNS} from '../utils/constants';

/**
 * Check if a repeated pattern is valid (not just special chars or single-char repeats).
 */
function isValidPattern(pattern: string): boolean {
	const unwanted = [
		/^-+$/,
		/^@+$/,
		/^\*+$/,
		/^%+$/,
		/^#+$/,
		/^\++$/,
		/^_+$/,
		/^=+$/,
		/^\.+$/,
		/^(.)\1*$/,  // Single character repetitions (111, ppp, VVV)
	];

	for (const re of unwanted) {
		if (re.test(pattern)) return false;
	}

	// Ensure pattern has at least 2 different characters or contains special math symbols
	if (new Set(pattern).size < 2 && !/[=.×/+\-]/.test(pattern)) {
		return false;
	}

	return true;
}

/**
 * Clean markdown content: remove BOM, fix triple repetitions, clean whitespace patterns.
 */
export function cleanContent(content: string): string {
	let result = content;

	// 1. Remove BOM characters
	result = result.replace(/\ufeff/g, '');

	// 2. Remove lines with only spaces (4/8/12 spaces)
	for (const pattern of SPACE_LINE_PATTERNS) {
		pattern.lastIndex = 0;
		result = result.replace(pattern, '\n');
	}

	// 3. Fix triple repetitions
	TRIPLE_REPEAT_PATTERN.lastIndex = 0;
	result = result.replace(TRIPLE_REPEAT_PATTERN, (fullMatch, basePattern: string) => {
		if (isValidPattern(basePattern)) {
			return basePattern;
		}
		return fullMatch;
	});

	return result;
}
