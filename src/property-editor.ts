import { UmbTextStyles } from '@umbraco-cms/backoffice/style';
import { html, customElement, LitElement, css, property } from '@umbraco-cms/backoffice/external/lit';
import { UmbElementMixin } from '@umbraco-cms/backoffice/element-api';
import { Editor } from '@tiptap/core';
import { FloatingMenu } from '@tiptap/extension-floating-menu';
import { BubbleMenu } from '@tiptap/extension-bubble-menu';
import { Image } from '@tiptap/extension-image';
import { CodeBlock } from '@tiptap/extension-code-block';
import * as Prism from 'prismjs';
import 'prismjs/components/prism-javascript';
import 'prismjs/components/prism-typescript';
import 'prismjs/components/prism-css';
import 'prismjs/components/prism-markup';
import 'prismjs/components/prism-json';
import 'prismjs/components/prism-python';
import 'prismjs/components/prism-java';
import 'prismjs/components/prism-csharp';
import 'prismjs/components/prism-php';
import 'prismjs/components/prism-sql';
import 'prismjs/components/prism-bash';
import 'prismjs/components/prism-yaml';
import 'prismjs/components/prism-xml-doc';
import { Heading } from '@tiptap/extension-heading';
import { Blockquote } from '@tiptap/extension-blockquote';
import { Link } from '@tiptap/extension-link';
import { Bold } from '@tiptap/extension-bold';
import { Italic } from '@tiptap/extension-italic';
import { Document } from '@tiptap/extension-document';
import { Paragraph } from '@tiptap/extension-paragraph';
import { Text } from '@tiptap/extension-text';
import { History } from '@tiptap/extension-history';
import { Placeholder } from '@tiptap/extension-placeholder';
import { Node, mergeAttributes } from '@tiptap/core';
import { TextSelection } from '@tiptap/pm/state';
import { ZenFloatingMenuElement } from './ui/FloatingMenu.element.js';
import { ZenBubbleMenuElement } from './ui/BubbleMenu.element.js';
import { ZenCodeBlockLanguageSelector } from './ui/CodeBlockLanguageSelector.element.js';
import { UMB_MODAL_MANAGER_CONTEXT } from '@umbraco-cms/backoffice/modal';
import { UMB_MEDIA_PICKER_MODAL, UMB_MEDIA_CAPTION_ALT_TEXT_MODAL } from '@umbraco-cms/backoffice/media';
import { UmbImagingRepository } from '@umbraco-cms/backoffice/imaging';
import { UmbMediaUrlRepository } from '@umbraco-cms/backoffice/media';
import { ImageCropModeModel } from '@umbraco-cms/backoffice/external/backend-api';
import type { UmbMediaCaptionAltTextModalValue } from '@umbraco-cms/backoffice/media';

// Custom Figure extension for image captions
// Figure can contain: paragraph (with inline image) and figcaption
const Figure = Node.create({
	name: 'figure',
	group: 'block',
	content: 'paragraph figcaption?', // Paragraph (with inline image) followed by optional figcaption
	draggable: true,
	selectable: true,
	isolating: true,
	atom: false, // Changed from true - atom nodes don't render their content
	parseHTML() {
		return [
			{
				tag: 'figure',
			},
		];
	},
	renderHTML({ HTMLAttributes }) {
		return ['figure', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
	},
});

// Custom Figcaption extension
const Figcaption = Node.create({
	name: 'figcaption',
	group: 'block',
	content: 'inline*',
	selectable: false,
	draggable: false,
	parseHTML() {
		return [
			{
				tag: 'figcaption',
			},
		];
	},
	renderHTML({ HTMLAttributes }) {
		return ['figcaption', mergeAttributes(this.options.HTMLAttributes, HTMLAttributes), 0];
	},
});

// Custom Embed extension for iframes
const Embed = Node.create({
	name: 'embed',
	group: 'block',
	atom: false, // Not atomic - needs to render iframe content
	selectable: true,
	draggable: true,
	addAttributes() {
		return {
			src: {
				default: '',
			},
		};
	},
	parseHTML() {
		return [
			{
				tag: 'div',
				getAttrs: (node) => {
					const element = node as HTMLElement;
					if (element.classList.contains('embed-wrapper')) {
						const iframe = element.querySelector('iframe');
						return {
							src: iframe?.getAttribute('src') || '',
						};
					}
					if (element.classList.contains('video-wrapper')) {
						const video = element.querySelector('video');
						return {
							src: video?.getAttribute('src') || '',
						};
					}
					return false;
				},
			},
		];
	},
	renderHTML({ HTMLAttributes }) {
		if (!HTMLAttributes.src) {
			return ['div', { class: 'embed-wrapper' }];
		}
		
		// Check if it's a video file (MP4, WebM, etc.) or an embed URL (YouTube, Vimeo, etc.)
		const src = HTMLAttributes.src;
		const isVideoFile = /\.(mp4|webm|ogg|mov|avi|wmv|flv|mkv)(\?|$)/i.test(src);
		
		if (isVideoFile) {
			// Use HTML5 video element for video files
			return [
				'div',
				{ class: 'video-wrapper' },
				['video', { 
					src: src,
					controls: '',
					width: '100%',
					style: 'display: block;'
				}],
			];
		} else {
			// Use iframe for embed URLs (YouTube, Vimeo, etc.)
			return [
				'div',
				{ class: 'embed-wrapper' },
				['iframe', { 
					src: src, 
					frameborder: '0', 
					allowfullscreen: '',
					width: '100%',
					height: '100%',
					style: 'position: absolute; top: 0; left: 0;'
				}],
			];
		}
	},
});

// Custom Separator extension (3 dots like Medium)
const Separator = Node.create({
	name: 'separator',
	group: 'block',
	atom: true,
	selectable: false,
	draggable: false,
	parseHTML() {
		return [
			{
				tag: 'hr',
				getAttrs: (node) => {
					const element = node as HTMLElement;
					if (element.classList && element.classList.contains('separator')) {
						return {};
					}
					// Also match plain hr tags and convert them to separators
					return {};
				},
			},
		];
	},
	renderHTML({ HTMLAttributes }) {
		return ['hr', mergeAttributes({ class: 'separator' }, HTMLAttributes)];
	},
});

/**
 * Zen Editor Property Editor
 * A Medium-style rich text editor using Tiptap
 */
@customElement('zen-property-editor')
export class ZenPropertyEditor extends UmbElementMixin(LitElement) {
	private editor: Editor | null = null;
	private floatingMenuElement: HTMLElement | null = null;
	private bubbleMenuElement: HTMLElement | null = null;
	private codeBlockLanguageSelectorElement: HTMLElement | null = null;
	private floatingMenuComponent: ZenFloatingMenuElement | null = null;
	private bubbleMenuComponent: ZenBubbleMenuElement | null = null;
	private codeBlockLanguageSelectorComponent: ZenCodeBlockLanguageSelector | null = null;
	private imagingRepository!: UmbImagingRepository;
	private mediaUrlRepository!: UmbMediaUrlRepository;

	@property({ type: String })
	value?: string = '';

	@property({ type: Object })
	config?: any;

	override connectedCallback() {
		super.connectedCallback();
		this.imagingRepository = new UmbImagingRepository(this);
		this.mediaUrlRepository = new UmbMediaUrlRepository(this);
		this.initializeEditor();
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		if (this.editor) {
			this.editor.destroy();
			this.editor = null;
		}
	}

	private initializeEditor() {
		// Create container elements for menus
		this.floatingMenuElement = document.createElement('div');
		this.floatingMenuElement.style.position = 'absolute';
		this.floatingMenuElement.style.zIndex = '1000';

		this.bubbleMenuElement = document.createElement('div');
		this.bubbleMenuElement.style.position = 'absolute';
		this.bubbleMenuElement.style.zIndex = '1000';

		// Create menu components
		this.floatingMenuComponent = new ZenFloatingMenuElement();
		this.floatingMenuComponent.onSelectCommand = (command: string) => {
			this.handleFloatingMenuCommand(command);
		};
		this.floatingMenuElement.appendChild(this.floatingMenuComponent);

		this.bubbleMenuComponent = new ZenBubbleMenuElement();
		this.bubbleMenuElement.appendChild(this.bubbleMenuComponent);

		this.codeBlockLanguageSelectorElement = document.createElement('div');
		this.codeBlockLanguageSelectorElement.style.position = 'absolute';
		this.codeBlockLanguageSelectorElement.style.zIndex = '1001';
		this.codeBlockLanguageSelectorElement.style.display = 'none';

		this.codeBlockLanguageSelectorComponent = new ZenCodeBlockLanguageSelector();
		this.codeBlockLanguageSelectorComponent.addEventListener('language-selected', ((e: CustomEvent) => {
			this.onCodeBlockLanguageChanged(e.detail.language);
		}) as EventListener);
		this.codeBlockLanguageSelectorElement.appendChild(this.codeBlockLanguageSelectorComponent);

		// Initialize Tiptap editor
		// Note: We'll use a different approach since useEditor is React-specific
		// We'll use Editor directly from @tiptap/core
		this.setupTiptapEditor();
	}

	private setupTiptapEditor() {
		// Wait for next frame to ensure DOM is ready
		requestAnimationFrame(() => {
			const editorContainer = this.shadowRoot?.querySelector('#editor-container') as HTMLElement;
			if (!editorContainer) {
				console.error('Editor container not found');
				return;
			}

			// Append menu elements to shadow root
			if (this.floatingMenuElement) {
				this.shadowRoot?.appendChild(this.floatingMenuElement);
			}
			if (this.bubbleMenuElement) {
				this.shadowRoot?.appendChild(this.bubbleMenuElement);
			}
			if (this.codeBlockLanguageSelectorElement) {
				this.shadowRoot?.appendChild(this.codeBlockLanguageSelectorElement);
			}

			// Create Tiptap editor instance
			this.editor = new Editor({
				element: editorContainer,
				extensions: [
					Document,
					Paragraph.extend({
						content: 'inline*', // Explicitly allow all inline content (including images)
					}),
					Text,
					Bold,
					Italic,
					History,
					Placeholder.configure({
						placeholder: 'Tell your story...',
						showOnlyWhenEditable: true,
						showOnlyCurrent: false,
					}),
					Heading.configure({
						levels: [1, 2, 3],
					}),
					Blockquote,
					CodeBlock.extend({
						addAttributes() {
							return {
								...this.parent?.(),
								language: {
									default: null,
									parseHTML: (element) => {
										const { className } = element as HTMLElement;
										const match = className?.match(/language-(\w+)/);
										return match ? match[1] : null;
									},
									rendered: false,
								},
							};
						},
						renderHTML({ HTMLAttributes }) {
							const language = HTMLAttributes.language;
							const preAttrs: any = {};
							const codeAttrs: any = {};
							
							if (language) {
								preAttrs.class = `language-${language}`;
								codeAttrs.class = `language-${language}`;
							}
							
							return ['pre', preAttrs, ['code', codeAttrs, 0]];
						},
					}),
					Image.configure({
						inline: true, // Allow images to be inline (inside paragraphs)
					}),
					Figure,
					Figcaption,
					Embed,
					Separator,
					Link.configure({
						openOnClick: false,
					}),
					FloatingMenu.configure({
						element: this.floatingMenuElement!,
						shouldShow: ({ state }: { state: any }) => {
							const { selection } = state;
							const { $anchor } = selection;
							const parent = $anchor.parent;
							
							// Only show on empty paragraphs (not at the end of paragraphs with content)
							if (
								parent.type.name === 'paragraph' &&
								parent.textContent === '' &&
								parent.childCount === 0
							) {
								return true;
							}
							
							// Show when cursor is at the start of an empty paragraph that follows a figure/image
							if (
								parent.type.name === 'paragraph' &&
								parent.textContent === '' &&
								parent.childCount === 0 &&
								$anchor.parentOffset === 0
							) {
								// Check if there's a figure/image before this paragraph
								const pos = $anchor.before($anchor.depth);
								const resolvedPos = state.doc.resolve(pos);
								if (resolvedPos.nodeBefore && 
									(resolvedPos.nodeBefore.type.name === 'figure' || 
									 resolvedPos.nodeBefore.type.name === 'image')) {
									return true;
								}
							}
							
							return false;
						},
						tippyOptions: {
							placement: 'left-start',
							offset: [-40, 0],
						},
					} as any),
					BubbleMenu.configure({
						element: this.bubbleMenuElement!,
						shouldShow: ({ state }: { state: any }) => {
							return !state.selection.empty;
						},
						updateDelay: 100,
					}),
				],
				content: this.value || '',
				onUpdate: ({ editor }) => {
					const html = editor.getHTML();
					const json = editor.getJSON();
					console.log('Editor HTML after update:', html);
					console.log('Editor JSON after update:', JSON.stringify(json, null, 2));
					
					// Apply syntax highlighting to code blocks after update
					this.applySyntaxHighlighting();
					
					this.value = html;
					this.dispatchEvent(new CustomEvent('property-value-change', {
						detail: { value: html },
						bubbles: true,
					}));
				},
			});

			// Set editor on bubble menu component
			if (this.bubbleMenuComponent) {
				this.bubbleMenuComponent.editor = this.editor;
				this.bubbleMenuComponent.requestUpdate();
			}

			// Listen to selection updates
			this.editor.on('selectionUpdate', () => {
				if (this.bubbleMenuComponent) {
					this.bubbleMenuComponent.requestUpdate();
				}
				this.updateCodeBlockLanguageSelector();
			});

			// Also listen to updates to show/hide language selector
			this.editor.on('update', () => {
				this.updateCodeBlockLanguageSelector();
			});

			// Initial update
			this.updateCodeBlockLanguageSelector();
		});
	}

	private updateCodeBlockLanguageSelector() {
		if (!this.editor || !this.codeBlockLanguageSelectorElement || !this.codeBlockLanguageSelectorComponent) {
			return;
		}

		const { state } = this.editor;
		const { selection } = state;
		const { $anchor } = selection;

		// Check if we're inside a code block
		const codeBlock = $anchor.node(-1);
		const isInCodeBlock = codeBlock && codeBlock.type.name === 'codeBlock';

		if (isInCodeBlock) {
			// Get the current language
			const language = codeBlock.attrs.language || '';
			this.codeBlockLanguageSelectorComponent.currentLanguage = language;
			this.codeBlockLanguageSelectorComponent.requestUpdate();

			// Position the selector above the code block
			const editorContainer = this.shadowRoot?.querySelector('#editor-container');
			if (editorContainer) {
				const editorView = this.editor.view;
				const pos = $anchor.before($anchor.depth);
				const coords = editorView.coordsAtPos(pos);

				// Position above the code block
				this.codeBlockLanguageSelectorElement.style.display = 'block';
				this.codeBlockLanguageSelectorElement.style.left = `${coords.left}px`;
				this.codeBlockLanguageSelectorElement.style.top = `${coords.top - 40}px`;
			}
		} else {
			// Hide the selector if not in a code block
			this.codeBlockLanguageSelectorElement.style.display = 'none';
		}
	}

	private onCodeBlockLanguageChanged(language: string) {
		if (!this.editor) return;

		const finalLanguage = language === 'auto' ? null : (language || null);
		this.editor.chain().focus().updateAttributes('codeBlock', { language: finalLanguage }).run();
		
		// Re-apply syntax highlighting
		setTimeout(() => {
			this.applySyntaxHighlighting();
		}, 100);
	}

	private applySyntaxHighlighting() {
		if (!this.editor) return;
		
		// Find all code blocks and apply highlighting
		const editorContainer = this.shadowRoot?.querySelector('#editor-container');
		if (!editorContainer) return;
		
		const codeBlocks = editorContainer.querySelectorAll('pre[class*="language-"] code');
		codeBlocks.forEach((codeEl) => {
			const code = codeEl as HTMLElement;
			const pre = code.parentElement;
			if (!pre) return;
			
			const classMatch = pre.className.match(/language-(\w+)/);
			if (!classMatch) return;
			
			const language = classMatch[1];
			if (!Prism.languages[language]) return;
			
			// Get the text content (from the node, not the DOM, to avoid HTML entities)
			const text = code.textContent || '';
			if (!text) return;
			
			// Only highlight if content appears to be plain text (not already highlighted with spans)
			// Check if code has only text nodes (not already highlighted)
			const hasOnlyText = Array.from(code.childNodes).every(node => node.nodeType === 3); // TEXT_NODE = 3
			
			if (hasOnlyText) {
				try {
					const highlighted = Prism.highlight(text, Prism.languages[language], language);
					// Only update if different to avoid breaking cursor position
					if (code.innerHTML !== highlighted) {
						code.innerHTML = highlighted;
					}
				} catch (e) {
					// Ignore highlighting errors
				}
			}
		});
	}

	private async handleFloatingMenuCommand(command: string) {
		if (!this.editor) return;

		switch (command) {
			case 'image':
				// Image button now handles both image and video
				const mediaType = window.confirm('Click OK for Image, Cancel for Video') ? 'image' : 'video';
				if (mediaType === 'image') {
					await this.onAddImage();
				} else {
					await this.onAddVideo();
				}
				break;
			case 'code':
				await this.onAddCodeBlock();
				break;
			case 'embed':
				await this.onAddEmbed();
				break;
			case 'block':
				await this.onAddBlock();
				break;
		}
	}

	private async onAddCodeBlock() {
		if (!this.editor) return;

		// Check if we're already in a code block
		const isInCodeBlock = this.editor.isActive('codeBlock');
		const currentLanguage = isInCodeBlock 
			? this.editor.getAttributes('codeBlock').language || ''
			: '';

		// Create language selector modal
		const languages = [
			{ value: '', label: 'None' },
			{ value: 'auto', label: 'Auto' },
			{ value: 'javascript', label: 'JavaScript' },
			{ value: 'typescript', label: 'TypeScript' },
			{ value: 'css', label: 'CSS' },
			{ value: 'html', label: 'HTML' },
			{ value: 'json', label: 'JSON' },
			{ value: 'python', label: 'Python' },
			{ value: 'java', label: 'Java' },
			{ value: 'csharp', label: 'C#' },
			{ value: 'cpp', label: 'C++' },
			{ value: 'c', label: 'C' },
			{ value: 'php', label: 'PHP' },
			{ value: 'sql', label: 'SQL' },
			{ value: 'bash', label: 'Bash' },
			{ value: 'yaml', label: 'YAML' },
			{ value: 'xml', label: 'XML' },
			{ value: 'dart', label: 'Dart' },
			{ value: 'go', label: 'Go' },
			{ value: 'graphql', label: 'GraphQL' },
			{ value: 'toml', label: 'TOML, INI' },
			{ value: 'diff', label: 'Diff' },
		];

		// Show language selector in a simple modal
		const selectedIndex = languages.findIndex(l => l.value === currentLanguage || (currentLanguage === '' && l.value === 'auto'));
		const selected = await this.showLanguageSelector(languages, selectedIndex >= 0 ? selectedIndex : 1);

		if (selected !== null) {
			const language = languages[selected]?.value || '';
			const finalLanguage = language === 'auto' ? null : (language || null);

			if (isInCodeBlock) {
				// Update existing code block language
				this.editor.chain().focus().updateAttributes('codeBlock', { language: finalLanguage }).run();
			} else {
				// Insert new code block with language
				this.editor.chain().focus().toggleCodeBlock().run();
				// Update language after insertion
				if (finalLanguage) {
					this.editor.chain().focus().updateAttributes('codeBlock', { language: finalLanguage }).run();
				}
			}
		}
	}

	private showLanguageSelector(languages: Array<{ value: string; label: string }>, selectedIndex: number): Promise<number | null> {
		return new Promise((resolve) => {
			// Create modal overlay
			const overlay = document.createElement('div');
			overlay.style.cssText = `
				position: fixed;
				top: 0;
				left: 0;
				right: 0;
				bottom: 0;
				background: rgba(0, 0, 0, 0.3);
				display: flex;
				align-items: center;
				justify-content: center;
				z-index: 10000;
			`;

			// Create modal content
			const modal = document.createElement('div');
			modal.style.cssText = `
				background: white;
				border-radius: 8px;
				box-shadow: 0 4px 20px rgba(0, 0, 0, 0.3);
				padding: 1em;
				min-width: 300px;
				max-width: 400px;
				max-height: 500px;
				overflow: hidden;
				display: flex;
				flex-direction: column;
			`;

			const title = document.createElement('div');
			title.textContent = 'Select Language';
			title.style.cssText = `
				font-weight: 600;
				font-size: 16px;
				margin-bottom: 1em;
				padding-bottom: 0.5em;
				border-bottom: 1px solid #e0e0e0;
			`;

			const list = document.createElement('div');
			list.style.cssText = `
				overflow-y: auto;
				max-height: 400px;
			`;

			languages.forEach((lang, index) => {
				const item = document.createElement('div');
				item.style.cssText = `
					padding: 0.75em 1em;
					cursor: pointer;
					display: flex;
					align-items: center;
					justify-content: space-between;
					transition: background-color 0.2s;
					${index === selectedIndex ? 'background-color: #f0f7ff;' : ''}
				`;
				item.textContent = lang.label;
				
				if (index === selectedIndex) {
					const check = document.createElement('span');
					check.innerHTML = '✓';
					check.style.cssText = 'color: #007acc; font-weight: bold;';
					item.appendChild(check);
				}

				item.addEventListener('mouseenter', () => {
					if (index !== selectedIndex) {
						item.style.backgroundColor = '#f5f5f5';
					}
				});
				item.addEventListener('mouseleave', () => {
					if (index !== selectedIndex) {
						item.style.backgroundColor = 'transparent';
					}
				});

				item.addEventListener('click', () => {
					document.body.removeChild(overlay);
					resolve(index);
				});

				list.appendChild(item);
			});

			overlay.addEventListener('click', (e) => {
				if (e.target === overlay) {
					document.body.removeChild(overlay);
					resolve(null);
				}
			});

			modal.appendChild(title);
			modal.appendChild(list);
			overlay.appendChild(modal);
			document.body.appendChild(overlay);
		});
	}

	private async onAddBlock() {
		// Insert a separator (3 dots like Medium)
		if (this.editor) {
			const { state } = this.editor;
			const { $from } = state.selection;
			
			try {
				// Get the current paragraph node position
				const nodePos = $from.before($from.depth);
				const nodeSize = $from.parent.nodeSize;
				
				// Replace current block with separator, then add a new paragraph
				const separatorType = state.schema.nodes.separator;
				const paragraphType = state.schema.nodes.paragraph;
				
				if (!separatorType || !paragraphType) {
					console.error('Separator or paragraph node type not found in schema');
					return;
				}
				
				// Use a single transaction to replace paragraph with separator + new paragraph
				const tr = state.tr;
				
				// Replace the current paragraph node with separator
				// nodePos points to the position before the paragraph, so we delete from nodePos+1
				tr.replaceWith(nodePos, nodePos + nodeSize, separatorType.create());
				
				// Insert new paragraph after separator
				tr.insert(nodePos + 1, paragraphType.create());
				
				// Set selection to the new paragraph (inside it)
				const newPos = nodePos + 2;
				if (newPos <= tr.doc.content.size) {
					const resolvedPos = tr.doc.resolve(newPos);
					tr.setSelection(TextSelection.create(tr.doc, resolvedPos.pos));
				}
				
				// Apply the transaction
				this.editor.view.dispatch(tr);
				
				console.log('Separator inserted, HTML:', this.editor.getHTML());
			} catch (error) {
				console.error('Error inserting separator node:', error);
				// Fallback: use direct transaction
				try {
					const { state } = this.editor!;
					const { $from } = state.selection;
					const startPos = $from.start($from.depth);
					const endPos = $from.end($from.depth);
					const separatorType = state.schema.nodes.separator;
					const paragraphType = state.schema.nodes.paragraph;
					
					if (separatorType && paragraphType) {
						const tr = state.tr;
						// Delete current block
						tr.delete(startPos, endPos);
						// Insert separator and new paragraph
						tr.insert(startPos, separatorType.create());
						tr.insert(startPos + 1, paragraphType.create());
						
						// Set selection to the new paragraph
						const newPos = startPos + 2;
						const resolvedPos = tr.doc.resolve(newPos);
						tr.setSelection(TextSelection.create(tr.doc, resolvedPos.pos));
						
						this.editor!.view.dispatch(tr);
					}
				} catch (fallbackError) {
					console.error('Error with fallback replacement:', fallbackError);
				}
			}
		}
	}

	private async onAddVideo() {
		if (!this.editor) return;

		try {
			const modalManager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);
			if (!modalManager) {
				console.error('Modal manager context not found');
				return;
			}

			// Open media picker for video
			const modalContext = modalManager.open(this, UMB_MEDIA_PICKER_MODAL, {
				data: {
					multiple: false,
				},
			});

			modalContext.onSubmit().then(async (submitValue: any) => {
				if (submitValue && submitValue.selection && submitValue.selection.length > 0) {
					const selectedUnique = submitValue.selection[0];
					
					if (!selectedUnique) {
						console.error('No media selected');
						return;
					}

					// Get video URL - use media URL repository for videos
					try {
						console.log('Video: Selected unique:', selectedUnique);
						
						// Try to get the media URL directly
						const mediaUrlResponse = await this.mediaUrlRepository.requestItems([selectedUnique]);
						console.log('Video: Media URL repository response:', mediaUrlResponse);
						console.log('Video: Media URL data:', mediaUrlResponse?.data);
						
						let videoUrl = '';
						
						if (mediaUrlResponse?.data && mediaUrlResponse.data.length > 0 && mediaUrlResponse.data[0]?.url) {
							videoUrl = mediaUrlResponse.data[0].url;
							console.log('Video: Got URL from media URL repository:', videoUrl);
						} else {
							// Fallback: try imaging repository (might work for some formats)
							console.log('Video: Trying imaging repository as fallback...');
							try {
								const resizedResponse = await this.imagingRepository.requestResizedItems([selectedUnique], {
									width: 800,
									height: 600,
									mode: ImageCropModeModel.MAX,
								});
								console.log('Video: Imaging repository response:', resizedResponse);
								console.log('Video: Imaging repository data:', resizedResponse?.data);
								
								if (resizedResponse?.data?.length && resizedResponse.data[0]?.url) {
									videoUrl = resizedResponse.data[0].url;
									console.log('Video: Got URL from imaging repository:', videoUrl);
								}
							} catch (imgError) {
								console.log('Video: Imaging repository error:', imgError);
							}
						}
						
						if (!videoUrl) {
							console.error('Video: No video URL found after all attempts');
							return;
						}
						
						console.log('Video: Final video URL:', videoUrl);

						if (videoUrl && this.editor) {
							// Insert video using Embed node (same as embed functionality)
							try {
								// Replace current paragraph with embed (like separator)
								const { state } = this.editor;
								const { $from } = state.selection;
								
								// Get the current paragraph node position
								const nodePos = $from.before($from.depth);
								const nodeSize = $from.parent.nodeSize;
								
								const embedType = state.schema.nodes.embed;
								const paragraphType = state.schema.nodes.paragraph;
								
								if (!embedType || !paragraphType) {
									console.error('Embed or paragraph node type not found in schema');
									return;
								}
								
								const tr = state.tr;
								
								// Replace the current paragraph node with embed
								tr.replaceWith(nodePos, nodePos + nodeSize, embedType.create({ src: videoUrl }));
								
								// Insert new paragraph after embed
								tr.insert(nodePos + 1, paragraphType.create());
								
								// Set selection to the new paragraph (inside it)
								const newPos = nodePos + 2;
								if (newPos <= tr.doc.content.size) {
									const resolvedPos = tr.doc.resolve(newPos);
									tr.setSelection(TextSelection.create(tr.doc, resolvedPos.pos));
								}
								
								// Apply the transaction
								this.editor.view.dispatch(tr);
								
								console.log('Video inserted, HTML:', this.editor.getHTML());
							} catch (error) {
								console.error('Error inserting video node:', error);
								// Fallback to HTML
								this.editor
									.chain()
									.focus()
									.insertContent(`<div class="video-wrapper"><video src="${videoUrl}" controls></video></div>`)
									.insertContent('<p></p>')
									.run();
							}
						}
					} catch (error) {
						console.error('Error getting video URL:', error);
					}
				}
			});
		} catch (error) {
			console.error('Error opening video picker:', error);
		}
	}

	private async onAddEmbed() {
		if (!this.editor) return;

		const embedUrl = window.prompt('Enter embed URL (YouTube, Vimeo, etc.):');
		if (!embedUrl) return;

		// Simple embed - convert YouTube/Vimeo URLs to iframes
		let embedHtml = '';
		if (embedUrl.includes('youtube.com') || embedUrl.includes('youtu.be')) {
			const videoId = this.extractYouTubeId(embedUrl);
			if (videoId) {
				embedHtml = `<div class="embed-wrapper"><iframe src="https://www.youtube.com/embed/${videoId}" frameborder="0" allowfullscreen></iframe></div>`;
			}
		} else if (embedUrl.includes('vimeo.com')) {
			const videoId = embedUrl.split('/').pop()?.split('?')[0];
			if (videoId) {
				embedHtml = `<div class="embed-wrapper"><iframe src="https://player.vimeo.com/video/${videoId}" frameborder="0" allowfullscreen></iframe></div>`;
			}
		} else {
			// Generic iframe embed
			embedHtml = `<div class="embed-wrapper"><iframe src="${embedUrl}" frameborder="0" allowfullscreen></iframe></div>`;
		}

		if (embedHtml && this.editor) {
			// Extract src and insert as node
			const parser = new DOMParser();
			const doc = parser.parseFromString(embedHtml, 'text/html');
			const iframe = doc.querySelector('iframe');
			const src = iframe?.getAttribute('src') || '';
			
			console.log('Embed HTML:', embedHtml);
			console.log('Extracted src:', src);
			
			if (src) {
				try {
					// Replace current paragraph with embed (like separator)
					const { state } = this.editor;
					const { $from } = state.selection;
					
					// Get the current paragraph node position
					const nodePos = $from.before($from.depth);
					const nodeSize = $from.parent.nodeSize;
					
					const embedType = state.schema.nodes.embed;
					const paragraphType = state.schema.nodes.paragraph;
					
					if (!embedType || !paragraphType) {
						console.error('Embed or paragraph node type not found in schema');
						return;
					}
					
					const tr = state.tr;
					
					// Replace the current paragraph node with embed
					tr.replaceWith(nodePos, nodePos + nodeSize, embedType.create({ src }));
					
					// Insert new paragraph after embed
					tr.insert(nodePos + 1, paragraphType.create());
					
					// Set selection to the new paragraph (inside it)
					const newPos = nodePos + 2;
					if (newPos <= tr.doc.content.size) {
						const resolvedPos = tr.doc.resolve(newPos);
						tr.setSelection(TextSelection.create(tr.doc, resolvedPos.pos));
					}
					
					// Apply the transaction
					this.editor.view.dispatch(tr);
					
					console.log('Embed inserted, HTML:', this.editor.getHTML());
					console.log('Embed JSON:', JSON.stringify(this.editor.getJSON(), null, 2));
				} catch (error) {
					console.error('Error inserting embed node:', error);
					// Only use HTML fallback if node insertion completely fails
					// Don't run both - that causes duplicates
				}
			} else {
				console.error('No src found in embed HTML');
			}
		}
	}

	private extractYouTubeId(url: string): string | null {
		// Handle different YouTube URL formats:
		// - youtube.com/watch?v=VIDEO_ID
		// - youtu.be/VIDEO_ID
		// - youtube.com/live/VIDEO_ID (live streams)
		// - youtube.com/embed/VIDEO_ID
		// - youtube.com/v/VIDEO_ID
		
		// Try live stream format first: /live/VIDEO_ID
		const liveMatch = url.match(/youtube\.com\/live\/([^#&?\/]+)/);
		if (liveMatch && liveMatch[1]) {
			return liveMatch[1];
		}
		
		// Try standard formats
		const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|&v=)([^#&?]*).*/;
		const match = url.match(regExp);
		if (match && match[2] && match[2].length >= 11) {
			// YouTube IDs are typically 11 characters, but can be longer for some formats
			return match[2].substring(0, 11);
		}
		
		return null;
	}


	private async onAddImage() {
		if (!this.editor) return;

		try {
			// Get modal manager context
			const modalManager = await this.getContext(UMB_MODAL_MANAGER_CONTEXT);
			if (!modalManager) {
				console.error('Modal manager context not found');
				return;
			}

			// Open media picker modal
			const modalContext = modalManager.open(this, UMB_MEDIA_PICKER_MODAL, {
				data: {
					multiple: false,
				},
			});

			// Handle modal submit - using UmbImagingRepository (same as Umbraco's implementation)
			modalContext.onSubmit().then(async (submitValue: any) => {
				if (submitValue && submitValue.selection && submitValue.selection.length > 0) {
					const selectedUnique = submitValue.selection[0];
					
					if (!selectedUnique) {
						console.error('No media selected');
						return;
					}
					
					// Open caption/alt text modal (same as Umbraco's implementation)
					const captionModal = modalManager.open(this, UMB_MEDIA_CAPTION_ALT_TEXT_MODAL, {
						data: { mediaUnique: selectedUnique },
						value: {
							url: '',
							altText: '',
							caption: '',
						} as UmbMediaCaptionAltTextModalValue,
					});
					
					const captionData = await captionModal.onSubmit().catch(() => null);
					
					if (!captionData) {
						return; // User cancelled
					}
					
					// Use UmbImagingRepository to get the media URL
					try {
						console.log('Image: Selected unique:', selectedUnique);
						
						const maxImageSize = 500; // Default max size
						const resizedResponse = await this.imagingRepository.requestResizedItems([selectedUnique], {
							width: maxImageSize,
							height: maxImageSize,
							mode: ImageCropModeModel.MAX,
						});
						
						console.log('Image: Imaging repository response:', resizedResponse);
						console.log('Image: Imaging repository data:', resizedResponse?.data);
						console.log('Image: Resized items:', resizedResponse?.data);
						
						let mediaUrl = '';
						
						if (resizedResponse?.data?.length && resizedResponse.data[0]?.url) {
							mediaUrl = resizedResponse.data[0].url;
							console.log('Image: Got URL from imaging repository:', mediaUrl);
						} else {
							console.error('Image: No data returned from imaging repository');
							
							// Try media URL repository as fallback
							console.log('Image: Trying media URL repository as fallback...');
							try {
								const mediaUrlResponse = await this.mediaUrlRepository.requestItems([selectedUnique]);
								console.log('Image: Media URL repository response:', mediaUrlResponse);
								console.log('Image: Media URL data:', mediaUrlResponse?.data);
								
								if (mediaUrlResponse?.data && mediaUrlResponse.data.length > 0 && mediaUrlResponse.data[0]?.url) {
									mediaUrl = mediaUrlResponse.data[0].url;
									console.log('Image: Got URL from media URL repository:', mediaUrl);
								} else {
									console.error('Image: No URL found in media URL repository either');
									return;
								}
							} catch (urlError) {
								console.error('Image: Media URL repository error:', urlError);
								return;
							}
						}
						
						console.log('Image: Final media URL:', mediaUrl);
						console.log('Image: Caption data:', captionData);
						
						if (mediaUrl && this.editor) {
							// If caption is provided, use figure with figcaption, otherwise just image
							if (captionData.caption) {
								// Insert figure with image and caption
								// Image must be inline and inside a paragraph (as per Umbraco's implementation)
								console.log('Inserting figure with caption');
								try {
									this.editor
										.chain()
										.focus()
										.insertContent({
											type: 'figure',
											content: [
												{
													type: 'paragraph',
													content: [
														{
															type: 'image',
															attrs: {
																src: mediaUrl,
																alt: captionData.altText || '',
															},
														},
													],
												},
												{
													type: 'figcaption',
													content: [
														{
															type: 'text',
															text: captionData.caption,
														},
													],
												},
											],
										})
										.insertContent('<p></p>') // Add empty paragraph after for easier editing
										.run();
									console.log('Figure inserted successfully');
								} catch (error) {
									console.error('Error inserting figure:', error);
								}
							} else {
								// Just insert image with alt text
								console.log('Inserting image without caption');
								try {
									this.editor
										.chain()
										.focus()
										.setImage({
											src: mediaUrl,
											alt: captionData.altText || '',
										})
										.insertContent('<p></p>') // Add empty paragraph after for easier editing
										.run();
									console.log('Image inserted successfully');
								} catch (error) {
									console.error('Error inserting image:', error);
								}
							}
						} else {
							console.error('Missing mediaUrl or editor:', { mediaUrl, hasEditor: !!this.editor });
						}
					} catch (error) {
						console.error('Error getting media URL from imaging repository:', error);
					}
				}
			});
		} catch (error) {
			console.error('Error opening media picker:', error);
		}
	}

	override render() {
		return html`
			<div class="zen-editor-container">
				<div id="editor-container" class="zen-editor-content"></div>
			</div>
		`;
	}

		static override styles = [
		UmbTextStyles,
		css`
			:host {
				display: block;
				width: 100%;
				background: transparent;
			}

			.zen-editor-container {
				position: relative;
				min-height: 400px;
				max-width: 680px;
				margin: 0 auto;
				padding: 0;
				background: transparent;
				border: none;
			}

			.zen-editor-content {
				outline: none;
				padding: 0;
				font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
				font-size: 21px;
				line-height: 1.58;
				letter-spacing: -0.003em;
				color: rgba(0, 0, 0, 0.84);
				background: transparent;
				border: none;
				box-shadow: none;
			}

			/* Remove ProseMirror default styling */
			.zen-editor-content .ProseMirror {
				outline: none;
				border: none;
				background: transparent;
				padding: 0;
			}

			.zen-editor-content .ProseMirror:focus {
				outline: none;
			}

			/* Medium-style paragraph spacing */
			.zen-editor-content p {
				margin: 0;
				margin-bottom: 1.5em;
				font-size: 21px;
				line-height: 1.58;
				letter-spacing: -0.003em;
			}

			/* Placeholder styling - Medium style */
			.zen-editor-content p.is-empty::before {
				content: attr(data-placeholder);
				float: left;
				color: rgba(0, 0, 0, 0.3);
				pointer-events: none;
				height: 0;
			}

			.zen-editor-content .ProseMirror p.is-empty:first-child::before {
				content: attr(data-placeholder);
				float: left;
				color: rgba(0, 0, 0, 0.3);
				pointer-events: none;
				height: 0;
			}

			/* Medium-style headings */
			.zen-editor-content h1 {
				font-size: 42px;
				line-height: 1.15;
				letter-spacing: -0.02em;
				font-weight: 700;
				margin: 0;
				margin-bottom: 0.5em;
				color: rgba(0, 0, 0, 0.84);
			}

			.zen-editor-content h2 {
				font-size: 34px;
				line-height: 1.22;
				letter-spacing: -0.018em;
				font-weight: 700;
				margin: 0;
				margin-bottom: 0.5em;
				color: rgba(0, 0, 0, 0.84);
			}

			.zen-editor-content h3 {
				font-size: 28px;
				line-height: 1.3;
				letter-spacing: -0.015em;
				font-weight: 700;
				margin: 0;
				margin-bottom: 0.5em;
				color: rgba(0, 0, 0, 0.84);
			}

			/* Medium-style images */
			.zen-editor-content img {
				max-width: 100%;
				height: auto;
				margin: 2em 0;
				border-radius: 3px;
				display: block;
			}

			/* Figure and figcaption styling */
			.zen-editor-content figure {
				margin: 2em 0;
				display: block;
			}

			.zen-editor-content figure img {
				margin: 0;
				display: block;
				width: 100%;
			}
			
			.zen-editor-content figure p {
				margin: 0;
				padding: 0;
			}

			.zen-editor-content figcaption {
				margin-top: 0.5em;
				font-size: 16px;
				line-height: 1.5;
				color: rgba(0, 0, 0, 0.6);
				text-align: center;
				font-style: italic;
			}

			/* Video and embed styling */
			.zen-editor-content .video-wrapper,
			.zen-editor-content .embed-wrapper {
				position: relative;
				padding-bottom: 56.25%; /* 16:9 aspect ratio */
				height: 0;
				overflow: hidden;
				margin: 2em 0;
				border-radius: 3px;
			}

			.zen-editor-content .video-wrapper iframe,
			.zen-editor-content .embed-wrapper iframe {
				position: absolute;
				top: 0;
				left: 0;
				width: 100%;
				height: 100%;
			}

			.zen-editor-content .video-wrapper video {
				width: 100%;
				height: auto;
				display: block;
			}

			/* JSON data styling */
			.zen-editor-content pre.json-data {
				background: #f7f7f7;
				padding: 1.5em;
				border-radius: 3px;
				overflow-x: auto;
				font-size: 14px;
				line-height: 1.5;
				margin: 2em 0;
				font-family: "Courier New", Courier, monospace;
			}

			.zen-editor-content pre.json-data code {
				background: transparent;
				padding: 0;
			}

			/* Separator (3 dots like Medium) */
			.zen-editor-content hr.separator {
				border: none;
				margin: 3em auto;
				text-align: center;
				position: relative;
				height: 20px;
				background: transparent;
				width: 100%;
				max-width: 680px;
				display: block;
				overflow: visible;
			}

			.zen-editor-content hr.separator::before {
				content: '···';
				position: absolute;
				left: 50%;
				top: 50%;
				transform: translate(-50%, -50%);
				background: white;
				padding: 0 1em;
				color: rgba(0, 0, 0, 0.3);
				font-size: 24px;
				letter-spacing: 0.5em;
				line-height: 1;
				font-weight: 300;
				z-index: 1;
				white-space: nowrap;
			}

			.zen-editor-content hr.separator::after {
				content: '';
				position: absolute;
				left: 0;
				right: 0;
				top: 50%;
				height: 1px;
				background: #e0e0e0;
				z-index: 0;
			}

			/* Medium-style code blocks */
			.zen-editor-content pre {
				background: #f7f7f7;
				padding: 1.5em;
				border-radius: 3px;
				overflow-x: auto;
				font-size: 16px;
				line-height: 1.5;
				margin: 2em 0;
				font-family: "Courier New", Courier, monospace;
			}

			.zen-editor-content code {
				background: #f7f7f7;
				padding: 0.2em 0.4em;
				border-radius: 3px;
				font-size: 0.9em;
				font-family: "Courier New", Courier, monospace;
			}

			.zen-editor-content pre code {
				background: transparent;
				padding: 0;
				font-size: inherit;
				color: inherit;
			}

			/* Prism.js syntax highlighting styles */
			.zen-editor-content pre[class*="language-"] {
				background: #2d2d2d;
				color: #ccc;
			}

			.zen-editor-content pre[class*="language-"] code {
				color: #ccc;
			}

			/* Language label */
			.zen-editor-content pre[class*="language-"]::before {
				content: attr(class);
				position: absolute;
				top: 0.5em;
				right: 1em;
				font-size: 12px;
				color: rgba(255, 255, 255, 0.5);
				text-transform: uppercase;
				font-weight: 600;
			}

			.zen-editor-content pre:not([class*="language-"])::before {
				display: none;
			}

			/* Medium-style blockquotes */
			.zen-editor-content blockquote {
				border-left: 3px solid rgba(0, 0, 0, 0.84);
				padding-left: 1.5em;
				margin: 2em 0;
				color: rgba(0, 0, 0, 0.68);
				font-style: italic;
				font-size: 21px;
				line-height: 1.58;
			}

			/* Remove default ProseMirror styling */
			.zen-editor-content .ProseMirror {
				outline: none;
			}

			/* Focus state */
			.zen-editor-content:focus {
				outline: none;
			}

			/* Link styling */
			.zen-editor-content a {
				color: inherit;
				text-decoration: underline;
				text-decoration-color: rgba(0, 0, 0, 0.3);
			}

			.zen-editor-content a:hover {
				text-decoration-color: rgba(0, 0, 0, 0.84);
			}

			/* Bold and italic */
			.zen-editor-content strong {
				font-weight: 700;
			}

			.zen-editor-content em {
				font-style: italic;
			}
		`,
	];
}

export default ZenPropertyEditor;

declare global {
	interface HTMLElementTagNameMap {
		'zen-property-editor': ZenPropertyEditor;
	}
}

