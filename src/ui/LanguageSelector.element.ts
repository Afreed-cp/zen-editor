import { html, customElement, LitElement, css, property } from '@umbraco-cms/backoffice/external/lit';
import { UmbElementMixin } from '@umbraco-cms/backoffice/element-api';

export interface LanguageOption {
	value: string;
	label: string;
}

@customElement('zen-language-selector')
export class ZenLanguageSelector extends UmbElementMixin(LitElement) {
	private isOpen = false;
	private selectedLanguage: LanguageOption | null = null;

	@property({ type: Array })
	languages: LanguageOption[] = [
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

	@property({ type: String })
	currentLanguage: string = '';

	private toggleDropdown() {
		this.isOpen = !this.isOpen;
		this.requestUpdate();
	}

	private selectLanguage(language: LanguageOption) {
		this.selectedLanguage = language;
		this.isOpen = false;
		this.dispatchEvent(new CustomEvent('language-selected', {
			detail: { language: language.value },
			bubbles: true,
		}));
		this.requestUpdate();
	}

	private handleClickOutside = (e: MouseEvent) => {
		if (!this.shadowRoot?.contains(e.target as Node)) {
			this.isOpen = false;
			this.requestUpdate();
		}
	};

	override connectedCallback() {
		super.connectedCallback();
		// Set default to "Auto" if no language is set
		if (!this.currentLanguage) {
			this.selectedLanguage = this.languages.find(l => l.value === 'auto') || this.languages[0];
		} else {
			this.selectedLanguage = this.languages.find(l => l.value === this.currentLanguage) || this.languages[0];
		}
		document.addEventListener('click', this.handleClickOutside);
	}

	override disconnectedCallback() {
		super.disconnectedCallback();
		document.removeEventListener('click', this.handleClickOutside);
	}

	override render() {
		const displayLabel = this.selectedLanguage?.label || 'None';
		const displayValue = this.selectedLanguage?.value || '';
		const showAuto = displayValue === 'auto' && this.currentLanguage;

		return html`
			<div class="language-selector">
				<button 
					class="language-button ${this.isOpen ? 'open' : ''}"
					@click=${(e: MouseEvent) => {
						e.stopPropagation();
						this.toggleDropdown();
					}}
					type="button"
				>
					<span class="language-label">
						${showAuto ? `Auto (${this.getLanguageLabel(this.currentLanguage)})` : displayLabel}
					</span>
					<svg class="dropdown-arrow" width="12" height="12" viewBox="0 0 12 12" fill="none" stroke="currentColor" stroke-width="2">
						<polyline points="3 4 6 7 9 4"></polyline>
					</svg>
				</button>
				${this.isOpen ? html`
					<div class="dropdown-menu">
						${this.languages.map(language => html`
							<div 
								class="dropdown-item ${this.selectedLanguage?.value === language.value ? 'selected' : ''}"
								@click=${() => this.selectLanguage(language)}
							>
								${language.label}
								${this.selectedLanguage?.value === language.value ? html`
									<svg class="checkmark" width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" stroke-width="2">
										<polyline points="4 8 6 10 12 4"></polyline>
									</svg>
								` : ''}
							</div>
						`)}
					</div>
				` : ''}
			</div>
		`;
	}

	private getLanguageLabel(value: string): string {
		const lang = this.languages.find(l => l.value === value);
		return lang?.label || value;
	}

	static override styles = css`
		.language-selector {
			position: relative;
			display: inline-block;
		}

		.language-button {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0.5em 0.75em;
			background: white;
			border: 1px solid #e0e0e0;
			border-radius: 4px;
			cursor: pointer;
			font-size: 14px;
			min-width: 150px;
			transition: border-color 0.2s;
		}

		.language-button:hover {
			border-color: #999;
		}

		.language-button.open {
			border-color: #007acc;
		}

		.language-label {
			flex: 1;
			text-align: left;
		}

		.dropdown-arrow {
			margin-left: 0.5em;
			transition: transform 0.2s;
		}

		.language-button.open .dropdown-arrow {
			transform: rotate(180deg);
		}

		.dropdown-menu {
			position: absolute;
			top: 100%;
			left: 0;
			right: 0;
			background: white;
			border: 1px solid #e0e0e0;
			border-radius: 4px;
			box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
			margin-top: 4px;
			max-height: 300px;
			overflow-y: auto;
			z-index: 1000;
		}

		.dropdown-item {
			display: flex;
			align-items: center;
			justify-content: space-between;
			padding: 0.5em 0.75em;
			cursor: pointer;
			font-size: 14px;
			transition: background-color 0.2s;
		}

		.dropdown-item:hover {
			background-color: #f5f5f5;
		}

		.dropdown-item.selected {
			background-color: #f0f7ff;
		}

		.checkmark {
			color: #007acc;
		}
	`;
}

declare global {
	interface HTMLElementTagNameMap {
		'zen-language-selector': ZenLanguageSelector;
	}
}

