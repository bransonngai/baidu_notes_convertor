import {MarkdownView, Notice, Plugin, TFile, TFolder} from 'obsidian';
import {BaiduNotesSettings, BaiduNotesSettingTab, DEFAULT_SETTINGS} from './settings';
import {createMediaNoteForVideo, createMediaNotesForFolder} from './commands/create-media-notes';
import {convertMediaNote, convertMediaNotesInFolder} from './commands/convert-notes';
import {isVideoFile, isMediaNote} from './utils/file-utils';

export default class BaiduNotesPlugin extends Plugin {
	settings: BaiduNotesSettings;

	async onload() {
		await this.loadSettings();

		// Settings tab
		this.addSettingTab(new BaiduNotesSettingTab(this.app, this));

		// === Context menus ===

		// File explorer context menu (right-click on files/folders)
		this.registerEvent(
			this.app.workspace.on('file-menu', (menu, file) => {
				if (file instanceof TFolder) {
					menu.addItem((item) => {
						item.setTitle('Create media notes for videos')
							.setIcon('video')
							.onClick(() => {
								createMediaNotesForFolder(file, this.app.vault);
							});
					});
					menu.addItem((item) => {
						item.setTitle('Convert Baidu notes')
							.setIcon('languages')
							.onClick(() => {
								convertMediaNotesInFolder(file, this);
							});
					});
				}

				if (file instanceof TFile && isVideoFile(file)) {
					menu.addItem((item) => {
						item.setTitle('Create media note')
							.setIcon('file-plus')
							.onClick(async () => {
								const created = await createMediaNoteForVideo(file, this.app.vault);
								new Notice(created ? `Created media note for ${file.name}` : 'Media note already exists');
							});
					});
				}

				if (file instanceof TFile && isMediaNote(file)) {
					menu.addItem((item) => {
						item.setTitle('Convert Baidu note')
							.setIcon('languages')
							.onClick(() => {
								convertMediaNote(file, this);
							});
					});
				}
			})
		);

		// Editor context menu (right-click inside open markdown)
		this.registerEvent(
			this.app.workspace.on('editor-menu', (menu, _editor, view) => {
				const file = view.file;
				if (file && isMediaNote(file)) {
					menu.addItem((item) => {
						item.setTitle('Convert Baidu note')
							.setIcon('languages')
							.onClick(() => {
								convertMediaNote(file, this);
							});
					});
				}
			})
		);

		// === Command palette commands ===

		this.addCommand({
			id: 'create-media-notes',
			name: 'Create media notes for videos in current folder',
			checkCallback: (checking: boolean) => {
				const file = this.app.workspace.getActiveFile();
				const folder = file?.parent;
				if (folder) {
					if (!checking) {
						createMediaNotesForFolder(folder, this.app.vault);
					}
					return true;
				}
				return false;
			},
		});

		this.addCommand({
			id: 'convert-current-note',
			name: 'Convert current Baidu note',
			checkCallback: (checking: boolean) => {
				const view = this.app.workspace.getActiveViewOfType(MarkdownView);
				const file = view?.file;
				if (file && isMediaNote(file)) {
					if (!checking) {
						convertMediaNote(file, this);
					}
					return true;
				}
				return false;
			},
		});
	}

	onunload() {
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData() as Partial<BaiduNotesSettings>);
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}
