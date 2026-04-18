# Baidu Notes Converter

An [Obsidian](https://obsidian.md) plugin that converts Baidu AI video notes into a clean, local Obsidian format. It handles Simplified → Traditional Chinese conversion, downloads cloud-hosted images to your vault, converts timestamps into clickable video links, and cleans up common OCR artifacts — all from right-click context menus.

## Features

- **Create media notes** — Automatically generate a `Media Note - {video name}.md` file with frontmatter for every video file in a folder (`.mp4`, `.mov`, `.mkv`, `.ogv`, `.webm`, `.avi`, `.wmv`, `.flv`).
- **Simplified → Traditional Chinese** — Fully offline conversion powered by [opencc-js](https://github.com/nk2028/opencc-js). Supports Taiwan, Taiwan (with phrase conversion), and Hong Kong variants.
  - **Ignore words** — Keep specific Simplified Chinese words as-is (e.g. technical terms).
  - **Custom replacements** — Define your own word mappings applied after conversion (e.g. 自行車 → 單車).
- **Download images locally** — Detects external image URLs in the markdown, downloads them into an `img/` subfolder, and replaces the URLs with local paths.
- **Timestamp → video links** — Converts standalone timestamps like `1:23` or `1:02:30` into Obsidian wiki links: `[[video.mp4#t=1:23.00|1:23]]`.
- **Content cleanup** — Removes BOM characters, fixes triple-repeated text patterns (common in Baidu AI transcription), and cleans up whitespace-only lines.

## Usage

### Creating media notes

1. In the **file explorer**, right-click a **folder** → select **Create media notes for videos**.
   - This recursively scans for video files and creates a paired `Media Note - {video name}.md` for each one (skips if already exists).
2. Or right-click a **single video file** → select **Create media note**.

### Converting Baidu notes

1. Right-click a `Media Note - *.md` file in the **file explorer** → select **Convert Baidu note**.
2. Or **open** a media note, right-click in the **editor** → select **Convert Baidu note**.
3. Or right-click a **folder** → select **Convert Baidu notes** to batch-convert all media notes recursively.

You can also use the **Command palette** (`Ctrl/Cmd + P`):
- **Create media notes for videos in current folder**
- **Convert current Baidu note**

### Settings

Go to **Settings → Community plugins → Baidu Notes Converter** to configure:

| Setting | Description | Default |
|---|---|---|
| **Convert Chinese** | Enable Simplified → Traditional conversion | On |
| **Chinese variant** | Taiwan / Taiwan (with phrases) / Hong Kong | Taiwan |
| **Ignore words** | Words to keep as Simplified Chinese (one per line) | — |
| **Custom replacements** | Word mappings after conversion (format: `source → target` or `source -> target`, one per line) | — |
| **Download images** | Download external images and save locally | On |
| **Convert timestamps** | Convert timestamps to video wiki links | On |
| **Cleanup content** | Remove BOM, fix repetitions, clean whitespace | On |

#### Ignore words example

```
程序
服务器
```

These words will remain as Simplified Chinese after conversion.

#### Custom replacements example

```
自行車 → 單車
計算機 → 電腦
軟件 → 軟體
```

These replacements are applied *after* the standard OpenCC conversion, so use Traditional Chinese on the left side.

## Recommended companion plugin

For the best experience with video notes, use this plugin together with [Media Extended](https://github.com/PKM-er/media-extended). Media Extended lets you play videos directly inside Obsidian and click timestamp links to jump to specific moments in the video.

## Installation

### From community plugins (coming soon)

1. Open **Settings → Community plugins → Browse**.
2. Search for **Baidu Notes Converter**.
3. Select **Install**, then **Enable**.

### Manual installation

1. Download `main.js`, `manifest.json`, and `styles.css` from the [latest release](https://github.com/bransonngai/baidu-notes-converter/releases).
2. Create a folder: `<your vault>/.obsidian/plugins/baidu-notes-converter/`.
3. Place the downloaded files into that folder.
4. Reload Obsidian and enable the plugin in **Settings → Community plugins**.

## Development

```bash
# Install dependencies
npm install

# Development build (watch mode)
npm run dev

# Production build
npm run build
```

## Author

**Branson Ngai**

- GitHub: [github.com/bransonngai](https://github.com/bransonngai)

## Support

If you find this plugin useful, consider buying me a coffee:

<a href="https://buymeacoffee.com/bransonngai" target="_blank"><img src="https://cdn.buymeacoffee.com/buttons/v2/default-yellow.png" alt="Buy Me A Coffee" width="200"></a>

## License

[0-BSD](LICENSE)
