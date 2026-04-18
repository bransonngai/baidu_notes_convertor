import {App, PluginSettingTab, Setting} from "obsidian";
import type BaiduNotesPlugin from "./main";

export type ChineseVariant = 'tw' | 'twp' | 'hk';

export interface BaiduNotesSettings {
	convertChinese: boolean;
	chineseVariant: ChineseVariant;
	ignoreWords: string;
	customReplacements: string;
	downloadImages: boolean;
	convertTimestamps: boolean;
	cleanupContent: boolean;
}

export const DEFAULT_SETTINGS: BaiduNotesSettings = {
	convertChinese: true,
	chineseVariant: 'tw',
	ignoreWords: '',
	customReplacements: '',
	downloadImages: true,
	convertTimestamps: true,
	cleanupContent: true,
};

export class BaiduNotesSettingTab extends PluginSettingTab {
	plugin: BaiduNotesPlugin;

	constructor(app: App, plugin: BaiduNotesPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const {containerEl} = this;
		containerEl.empty();

		containerEl.createEl('h2', {text: 'Baidu notes converter'});

		new Setting(containerEl)
			.setName('Convert Chinese')
			.setDesc('Convert Simplified Chinese to Traditional Chinese')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.convertChinese)
				.onChange(async (value) => {
					this.plugin.settings.convertChinese = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Chinese variant')
			.setDesc('Target Traditional Chinese variant')
			.addDropdown(dropdown => dropdown
				.addOption('tw', 'Taiwan')
				.addOption('twp', 'Taiwan (with phrase conversion)')
				.addOption('hk', 'Hong Kong')
				.setValue(this.plugin.settings.chineseVariant)
				.onChange(async (value) => {
					this.plugin.settings.chineseVariant = value as ChineseVariant;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Ignore words')
			.setDesc('Words to keep as Simplified Chinese (one per line)')
			.addTextArea(text => text
				.setPlaceholder('程序\n服务器')
				.setValue(this.plugin.settings.ignoreWords)
				.onChange(async (value) => {
					this.plugin.settings.ignoreWords = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Custom replacements')
			.setDesc('Custom word replacements after conversion (format: source → target, one per line)')
			.addTextArea(text => text
				.setPlaceholder('自行車 → 單車\n計算機 → 電腦')
				.setValue(this.plugin.settings.customReplacements)
				.onChange(async (value) => {
					this.plugin.settings.customReplacements = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Download images')
			.setDesc('Download external images and save locally')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.downloadImages)
				.onChange(async (value) => {
					this.plugin.settings.downloadImages = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Convert timestamps')
			.setDesc('Convert timestamps to video wiki links (e.g. 1:23 → [[video.mp4#t=1:23.00|1:23]])')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.convertTimestamps)
				.onChange(async (value) => {
					this.plugin.settings.convertTimestamps = value;
					await this.plugin.saveSettings();
				}));

		new Setting(containerEl)
			.setName('Cleanup content')
			.setDesc('Remove BOM characters, fix triple repetitions, clean whitespace')
			.addToggle(toggle => toggle
				.setValue(this.plugin.settings.cleanupContent)
				.onChange(async (value) => {
					this.plugin.settings.cleanupContent = value;
					await this.plugin.saveSettings();
				}));
	}
}
