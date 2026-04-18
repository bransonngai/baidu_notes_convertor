import * as OpenCC from 'opencc-js';

type ChineseVariant = 'tw' | 'twp' | 'hk';

let cachedVariant: ChineseVariant | null = null;
let cachedConverter: ((input: string) => string) | null = null;

function getConverter(variant: ChineseVariant): (input: string) => string {
	if (cachedConverter && cachedVariant === variant) {
		return cachedConverter;
	}
	const converter = OpenCC.Converter({from: 'cn', to: variant});
	cachedConverter = converter;
	cachedVariant = variant;
	return converter;
}

/**
 * Parse the ignore words setting (one word per line) into an array.
 */
function parseIgnoreWords(raw: string): string[] {
	return raw.split('\n').map(w => w.trim()).filter(w => w.length > 0);
}

/**
 * Parse custom replacements setting (format: "source → target" per line).
 */
function parseCustomReplacements(raw: string): Array<[string, string]> {
	const pairs: Array<[string, string]> = [];
	for (const line of raw.split('\n')) {
		const trimmed = line.trim();
		if (!trimmed) continue;
		// Support both → and -> as separators
		const sep = trimmed.includes('→') ? '→' : '->';
		const parts = trimmed.split(sep);
		if (parts.length === 2) {
			const from = parts[0]!.trim();
			const to = parts[1]!.trim();
			if (from && to) {
				pairs.push([from, to]);
			}
		}
	}
	return pairs;
}

// Use a unique ASCII-only token that OpenCC won't modify
const PH_PREFIX = '%%BNCPH_';
const PH_SUFFIX = '_%%';

/**
 * Protect markdown structural elements (image paths, wiki links, code blocks,
 * inline code, frontmatter) from Chinese conversion by replacing them with
 * ASCII-only placeholders, then restoring after conversion.
 */
function protectMarkdownElements(content: string): { text: string; restore: (converted: string) => string } {
	const saved: string[] = [];

	function save(match: string): string {
		const idx = saved.length;
		saved.push(match);
		return `${PH_PREFIX}${idx}${PH_SUFFIX}`;
	}

	let text = content;

	// Protect YAML frontmatter (--- ... ---), handle both \n and \r\n
	text = text.replace(/^---\r?\n[\s\S]*?\r?\n---/m, save);

	// Protect fenced code blocks (``` ... ```)
	text = text.replace(/```[\s\S]*?```/g, save);

	// Protect inline code (`...`)
	text = text.replace(/`[^`]+`/g, save);

	// Protect wiki links [[...]] (including nested like [[file#heading|display]])
	text = text.replace(/\[\[[^\]]+\]\]/g, save);

	// Protect markdown images ![...](...)
	text = text.replace(/!\[[^\]]*\]\([^)]+\)/g, save);

	// Protect markdown links [text](url)
	text = text.replace(/\[[^\]]*\]\([^)]+\)/g, save);

	// Protect HTML tags (e.g. <img src="...">, <a href="...">)
	text = text.replace(/<[^>]+>/g, save);

	function restore(converted: string): string {
		let result = converted;
		for (let i = 0; i < saved.length; i++) {
			result = result.split(`${PH_PREFIX}${i}${PH_SUFFIX}`).join(saved[i]!);
		}
		return result;
	}

	return {text, restore};
}

export function convertChineseContent(
	content: string,
	variant: ChineseVariant,
	ignoreWordsRaw: string,
	customReplacementsRaw: string,
): string {
	const converter = getConverter(variant);
	const ignoreWords = parseIgnoreWords(ignoreWordsRaw);

	// Protect markdown structural elements (paths, links, code, frontmatter)
	const {text: markdownProtected, restore} = protectMarkdownElements(content);

	// Protect ignored words with placeholders before conversion
	const placeholders: Array<[string, string]> = [];
	let protected_ = markdownProtected;
	for (let i = 0; i < ignoreWords.length; i++) {
		const word = ignoreWords[i]!;
		const placeholder = `${PH_PREFIX}IGN${i}${PH_SUFFIX}`;
		placeholders.push([placeholder, word]);
		protected_ = protected_.split(word).join(placeholder);
	}

	// Run OpenCC conversion
	let result = converter(protected_);

	// Restore ignored words
	for (const [placeholder, word] of placeholders) {
		result = result.split(placeholder).join(word);
	}

	// Restore markdown elements
	result = restore(result);

	// Apply custom replacements
	const customPairs = parseCustomReplacements(customReplacementsRaw);
	for (const [from, to] of customPairs) {
		result = result.split(from).join(to);
	}

	return result;
}
