import { App, Editor, MarkdownView, Modal, Notice, Plugin, PluginSettingTab, Setting, requestUrl } from 'obsidian';

interface MathOCRSettings {
	apiProvider: 'mathpix' | 'simpletex' | 'custom';
	mathpixAppId: string;
	mathpixAppKey: string;
	simplexToken: string;
	customApiUrl: string;
	customApiKey: string;
}

const DEFAULT_SETTINGS: MathOCRSettings = {
	apiProvider: 'simpletex',
	mathpixAppId: '',
	mathpixAppKey: '',
	simplexToken: '',
	customApiUrl: '',
	customApiKey: ''
}

export default class MathOCRPlugin extends Plugin {
	settings: MathOCRSettings;

	async onload() {
		await this.loadSettings();

		// Add ribbon icon for screenshot capture
		this.addRibbonIcon('camera', 'Capture Math Formula', async () => {
			await this.captureAndProcessFormula();
		});

		// Add command for screenshot capture
		this.addCommand({
			id: 'capture-math-formula',
			name: 'Capture and convert math formula',
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				await this.captureAndProcessFormula(editor);
			}
		});

		// Add command for processing clipboard image
		this.addCommand({
			id: 'process-clipboard-formula',
			name: 'Process formula from clipboard',
			editorCallback: async (editor: Editor, view: MarkdownView) => {
				await this.processClipboardImage(editor);
			}
		});

		// Add settings tab
		this.addSettingTab(new MathOCRSettingTab(this.app, this));
	}

	async captureAndProcessFormula(editor?: Editor) {
		new Notice('Please take a screenshot and copy it to clipboard, then run "Process formula from clipboard" command');
		new ScreenshotInstructionModal(this.app).open();
	}

	async processClipboardImage(editor: Editor) {
		try {
			// Check if API credentials are configured
			if (this.settings.apiProvider === 'mathpix' && 
				(!this.settings.mathpixAppId || !this.settings.mathpixAppKey)) {
				new Notice('Please configure Mathpix API credentials in settings');
				return;
			}

			if (this.settings.apiProvider === 'simpletex' && !this.settings.simplexToken) {
				new Notice('Please configure SimpleTex API token in settings');
				return;
			}

			if (this.settings.apiProvider === 'custom' && 
				(!this.settings.customApiUrl || !this.settings.customApiKey)) {
				new Notice('Please configure custom API settings');
				return;
			}

			new Notice('Reading image from clipboard...');

			// Get image from clipboard
			const clipboardItems = await navigator.clipboard.read();
			let imageBlob: Blob | null = null;

			for (const item of clipboardItems) {
				for (const type of item.types) {
					if (type.startsWith('image/')) {
						imageBlob = await item.getType(type);
						break;
					}
				}
				if (imageBlob) break;
			}

			if (!imageBlob) {
				new Notice('No image found in clipboard. Please copy a screenshot first.');
				return;
			}

			console.log(`Original image blob: ${(imageBlob.size / 1024).toFixed(2)} KB`);
			
			new Notice('Processing image with OCR...');

			// Send to OCR API (pass blob directly for SimpleTex, base64 for others)
			const latex = await this.recognizeFormula(imageBlob);

			if (latex) {
				// Insert LaTeX into editor
				const mathJax = `$$${latex}$$`;
				editor.replaceSelection(mathJax);
				new Notice('Formula inserted successfully!');
			} else {
				new Notice('Failed to recognize formula');
			}

		} catch (error) {
			console.error('Error processing clipboard image:', error);
			new Notice('Error: ' + error.message);
		}
	}

	async blobToBase64(blob: Blob): Promise<string> {
		return new Promise((resolve, reject) => {
			const reader = new FileReader();
			reader.onloadend = () => {
				const base64 = reader.result as string;
				// Remove data URL prefix
				const base64Data = base64.split(',')[1];
				resolve(base64Data);
			};
			reader.onerror = reject;
			reader.readAsDataURL(blob);
		});
	}

	async compressImage(blob: Blob, maxWidth: number = 800, quality: number = 0.7): Promise<string> {
		return new Promise((resolve, reject) => {
			const img = new Image();
			const canvas = document.createElement('canvas');
			const ctx = canvas.getContext('2d');

			img.onload = () => {
				// Calculate new dimensions
				let width = img.width;
				let height = img.height;

				// More aggressive compression for large images
				if (width > maxWidth) {
					height = (height * maxWidth) / width;
					width = maxWidth;
				}

				canvas.width = width;
				canvas.height = height;

				// Draw image on canvas
				ctx?.drawImage(img, 0, 0, width, height);

				// Convert to base64 with lower quality
				canvas.toBlob(
					(compressedBlob) => {
						if (compressedBlob) {
							const reader = new FileReader();
							reader.onloadend = () => {
								const base64 = reader.result as string;
								const base64Data = base64.split(',')[1];
								
								// Check size and compress more if needed
								const sizeInKB = (base64Data.length * 3) / 4 / 1024;
								if (sizeInKB > 500) {
									// If still too large, compress again with lower quality
									canvas.toBlob(
										(smallerBlob) => {
											if (smallerBlob) {
												const reader2 = new FileReader();
												reader2.onloadend = () => {
													const base64_2 = reader2.result as string;
													const base64Data_2 = base64_2.split(',')[1];
													resolve(base64Data_2);
												};
												reader2.onerror = reject;
												reader2.readAsDataURL(smallerBlob);
											} else {
												resolve(base64Data);
											}
										},
										'image/jpeg',
										0.5
									);
								} else {
									resolve(base64Data);
								}
							};
							reader.onerror = reject;
							reader.readAsDataURL(compressedBlob);
						} else {
							reject(new Error('Failed to compress image'));
						}
					},
					'image/jpeg',
					quality
				);
			};

			img.onerror = reject;
			img.src = URL.createObjectURL(blob);
		});
	}

	async recognizeFormula(imageBlob: Blob): Promise<string | null> {
		try {
			if (this.settings.apiProvider === 'mathpix') {
				const base64Image = await this.blobToBase64(imageBlob);
				return await this.recognizeWithMathpix(base64Image);
			} else if (this.settings.apiProvider === 'simpletex') {
				return await this.recognizeWithSimpleTex(imageBlob);
			} else {
				const base64Image = await this.blobToBase64(imageBlob);
				return await this.recognizeWithCustomAPI(base64Image);
			}
		} catch (error) {
			console.error('OCR recognition error:', error);
			throw error;
		}
	}

	async recognizeWithMathpix(base64Image: string): Promise<string | null> {
		const response = await requestUrl({
			url: 'https://api.mathpix.com/v3/text',
			method: 'POST',
			headers: {
				'app_id': this.settings.mathpixAppId,
				'app_key': this.settings.mathpixAppKey,
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				src: `data:image/png;base64,${base64Image}`,
				formats: ['text', 'latex_styled'],
				data_options: {
					include_asciimath: true,
					include_latex: true
				}
			})
		});

		if (response.status === 200) {
			const data = response.json;
			// Return LaTeX without delimiters
			let latex = data.latex_styled || data.text || '';
			// Remove surrounding delimiters if present
			latex = latex.replace(/^\\\(|\\\)$/g, '').replace(/^\\\[|\\\]$/g, '');
			latex = latex.replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '');
			return latex;
		} else {
			throw new Error(`Mathpix API error: ${response.status}`);
		}
	}

	async recognizeWithSimpleTex(imageBlob: Blob): Promise<string | null> {
		console.log('SimpleTex API Request (multipart/form-data):');
		console.log(`- Image size: ${(imageBlob.size / 1024).toFixed(2)} KB`);
		console.log(`- Token length: ${this.settings.simplexToken.length}`);
		
		// Convert blob to ArrayBuffer for requestUrl
		const arrayBuffer = await imageBlob.arrayBuffer();
		
		// Create boundary for multipart/form-data
		const boundary = '----WebKitFormBoundary' + Math.random().toString(36).substring(2);
		
		// Build multipart body manually (only file, token goes in header)
		const parts: Uint8Array[] = [];
		
		// Add file field
		const fileHeader = new TextEncoder().encode(
			`--${boundary}\r\n` +
			`Content-Disposition: form-data; name="file"; filename="formula.png"\r\n` +
			`Content-Type: image/png\r\n\r\n`
		);
		parts.push(fileHeader);
		parts.push(new Uint8Array(arrayBuffer));
		
		// Add closing boundary
		const closing = new TextEncoder().encode(`\r\n--${boundary}--\r\n`);
		parts.push(closing);
		
		// Combine all parts
		const totalLength = parts.reduce((sum, part) => sum + part.length, 0);
		const body = new Uint8Array(totalLength);
		let offset = 0;
		for (const part of parts) {
			body.set(part, offset);
			offset += part.length;
		}
		
		console.log(`- Request body size: ${(body.length / 1024).toFixed(2)} KB`);
		
		// Use requestUrl (bypasses CORS in Electron)
		// Token goes in header as per SimpleTex UAT documentation
		const response = await requestUrl({
			url: 'https://server.simpletex.cn/api/latex_ocr',
			method: 'POST',
			headers: {
				'token': this.settings.simplexToken.trim(),
				'Content-Type': `multipart/form-data; boundary=${boundary}`
			},
			body: body.buffer
		});

		console.log(`SimpleTex API Response: ${response.status}`);

		if (response.status === 200) {
			const data = response.json;
			if (data.status && data.res && data.res.latex) {
				let latex = data.res.latex;
				// Remove surrounding delimiters if present
				latex = latex.replace(/^\\\(|\\\)$/g, '').replace(/^\\\[|\\\]$/g, '');
				latex = latex.replace(/^\$\$|\$\$$/g, '').replace(/^\$|\$$/g, '');
				return latex;
			} else {
				throw new Error('SimpleTex API returned invalid response');
			}
		} else {
			throw new Error(`SimpleTex API error: ${response.status} - ${response.text || 'Unknown error'}`);
		}
	}

	async recognizeWithCustomAPI(base64Image: string): Promise<string | null> {
		const response = await requestUrl({
			url: this.settings.customApiUrl,
			method: 'POST',
			headers: {
				'Authorization': `Bearer ${this.settings.customApiKey}`,
				'Content-Type': 'application/json'
			},
			body: JSON.stringify({
				image: base64Image
			})
		});

		if (response.status === 200) {
			const data = response.json;
			// Adjust this based on your custom API response format
			return data.latex || data.formula || data.result;
		} else {
			throw new Error(`Custom API error: ${response.status}`);
		}
	}

	async loadSettings() {
		this.settings = Object.assign({}, DEFAULT_SETTINGS, await this.loadData());
	}

	async saveSettings() {
		await this.saveData(this.settings);
	}
}

class ScreenshotInstructionModal extends Modal {
	constructor(app: App) {
		super(app);
	}

	onOpen() {
		const { contentEl } = this;
		contentEl.empty();
		contentEl.createEl('h2', { text: 'How to capture a math formula' });
		
		const instructions = contentEl.createDiv();
		instructions.createEl('p', { text: 'Follow these steps:' });
		
		const list = instructions.createEl('ol');
		list.createEl('li', { text: 'Take a screenshot of the math formula (use system screenshot tool)' });
		list.createEl('li', { text: 'The screenshot will be copied to your clipboard automatically' });
		list.createEl('li', { text: 'Run the command "Process formula from clipboard" or use Ctrl/Cmd+P and search for it' });
		list.createEl('li', { text: 'The formula will be converted to MathJax and inserted at cursor position' });

		const platformNote = instructions.createEl('p', { cls: 'mod-warning' });
		platformNote.createEl('strong', { text: 'Platform-specific shortcuts:' });
		const shortcuts = platformNote.createEl('ul');
		shortcuts.createEl('li', { text: 'macOS: Cmd+Shift+4 (select area) or Cmd+Shift+Ctrl+4 (copy to clipboard)' });
		shortcuts.createEl('li', { text: 'Windows: Win+Shift+S (Snipping Tool)' });
		shortcuts.createEl('li', { text: 'Linux: Use your system screenshot tool with clipboard option' });

		const closeBtn = contentEl.createEl('button', { text: 'Got it!' });
		closeBtn.addEventListener('click', () => {
			this.close();
		});
	}

	onClose() {
		const { contentEl } = this;
		contentEl.empty();
	}
}

class MathOCRSettingTab extends PluginSettingTab {
	plugin: MathOCRPlugin;

	constructor(app: App, plugin: MathOCRPlugin) {
		super(app, plugin);
		this.plugin = plugin;
	}

	display(): void {
		const { containerEl } = this;
		containerEl.empty();

		containerEl.createEl('h2', { text: 'Math OCR Settings' });

		// API Provider selection
		new Setting(containerEl)
			.setName('API Provider')
			.setDesc('Choose the OCR service provider')
			.addDropdown(dropdown => dropdown
				.addOption('simpletex', 'SimpleTex (推荐)')
				.addOption('mathpix', 'Mathpix')
				.addOption('custom', 'Custom API')
				.setValue(this.plugin.settings.apiProvider)
				.onChange(async (value: 'mathpix' | 'simpletex' | 'custom') => {
					this.plugin.settings.apiProvider = value;
					await this.plugin.saveSettings();
					this.display(); // Refresh to show relevant settings
				}));

		// SimpleTex settings
		if (this.plugin.settings.apiProvider === 'simpletex') {
			containerEl.createEl('h3', { text: 'SimpleTex API Settings' });
			
			const simplexInfo = containerEl.createDiv({ cls: 'setting-item-description' });
			simplexInfo.createEl('p', { text: 'SimpleTex 是一个免费的数学公式识别服务。获取 Token: ' });
			simplexInfo.createEl('a', { 
				text: 'https://simpletex.cn/ai/latex_ocr',
				href: 'https://simpletex.cn/ai/latex_ocr'
			});

			new Setting(containerEl)
				.setName('SimpleTex Token')
				.setDesc('Your SimpleTex API token')
				.addText(text => text
					.setPlaceholder('Enter your token')
					.setValue(this.plugin.settings.simplexToken)
					.onChange(async (value) => {
						this.plugin.settings.simplexToken = value;
						await this.plugin.saveSettings();
					}));
		}

		// Mathpix settings
		if (this.plugin.settings.apiProvider === 'mathpix') {
			containerEl.createEl('h3', { text: 'Mathpix API Settings' });
			
			const mathpixInfo = containerEl.createDiv({ cls: 'setting-item-description' });
			mathpixInfo.createEl('p', { text: 'Get your API credentials from: ' });
			mathpixInfo.createEl('a', { 
				text: 'https://mathpix.com/ocr',
				href: 'https://mathpix.com/ocr'
			});

			new Setting(containerEl)
				.setName('Mathpix App ID')
				.setDesc('Your Mathpix application ID')
				.addText(text => text
					.setPlaceholder('Enter your app ID')
					.setValue(this.plugin.settings.mathpixAppId)
					.onChange(async (value) => {
						this.plugin.settings.mathpixAppId = value;
						await this.plugin.saveSettings();
					}));

			new Setting(containerEl)
				.setName('Mathpix App Key')
				.setDesc('Your Mathpix application key')
				.addText(text => text
					.setPlaceholder('Enter your app key')
					.setValue(this.plugin.settings.mathpixAppKey)
					.onChange(async (value) => {
						this.plugin.settings.mathpixAppKey = value;
						await this.plugin.saveSettings();
					}));
		}

		// Custom API settings
		if (this.plugin.settings.apiProvider === 'custom') {
			containerEl.createEl('h3', { text: 'Custom API Settings' });

			new Setting(containerEl)
				.setName('API URL')
				.setDesc('Your custom OCR API endpoint')
				.addText(text => text
					.setPlaceholder('https://your-api.com/ocr')
					.setValue(this.plugin.settings.customApiUrl)
					.onChange(async (value) => {
						this.plugin.settings.customApiUrl = value;
						await this.plugin.saveSettings();
					}));

			new Setting(containerEl)
				.setName('API Key')
				.setDesc('Your custom API key')
				.addText(text => text
					.setPlaceholder('Enter your API key')
					.setValue(this.plugin.settings.customApiKey)
					.onChange(async (value) => {
						this.plugin.settings.customApiKey = value;
						await this.plugin.saveSettings();
					}));
		}

		// Usage instructions
		containerEl.createEl('h3', { text: 'Usage Instructions' });
		const usage = containerEl.createDiv({ cls: 'setting-item-description' });
		usage.createEl('p', { text: '1. Take a screenshot of a math formula using your system screenshot tool' });
		usage.createEl('p', { text: '2. Run the command "Process formula from clipboard" (Ctrl/Cmd+P)' });
		usage.createEl('p', { text: '3. The formula will be converted to MathJax and inserted at cursor position' });
	}
}