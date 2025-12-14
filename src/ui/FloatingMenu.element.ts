import { LitElement, html, css } from 'lit';
import { customElement, property, state } from 'lit/decorators.js';

/**
 * Floating Menu UI Component
 * Displays a + button that expands to show block insertion options (Image, Code Block, etc.)
 */
@customElement('zen-floating-menu')
export class ZenFloatingMenuElement extends LitElement {
    @state()
    private isOpen = false;

    @property({ type: Function })
    onSelectCommand?: (command: string) => void;

    static styles = css`
        :host {
            display: block;
            position: relative;
        }

        .floating-menu-container {
            position: relative;
            display: flex;
            align-items: center;
        }

        .add-button {
            width: 32px;
            height: 32px;
            border-radius: 50%;
            border: 2px solid #00d084;
            background: white;
            color: #00d084;
            font-size: 20px;
            font-weight: 300;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            margin-left: -40px;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .add-button:hover {
            background: #00d084;
            color: white;
            transform: scale(1.1);
        }

        .menu-items {
            display: flex;
            gap: 8px;
            margin-left: 8px;
            opacity: 0;
            transform: translateX(-10px);
            transition: all 0.2s ease;
            pointer-events: none;
        }

        .menu-items.open {
            opacity: 1;
            transform: translateX(0);
            pointer-events: all;
        }

        .menu-item {
            display: flex;
            align-items: center;
            gap: 8px;
            padding: 8px 16px;
            background: white;
            border: 1px solid #e0e0e0;
            border-radius: 4px;
            cursor: pointer;
            transition: all 0.2s ease;
            font-size: 14px;
            color: #333;
            box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
        }

        .menu-item-close {
            background: #f5f5f5;
            border-color: #ccc;
            padding: 8px;
        }

        .menu-item-close:hover {
            background: #e0e0e0;
        }

        .menu-item-close .menu-item-icon {
            color: #666;
        }

        .menu-item:hover {
            background: #f5f5f5;
            border-color: #00d084;
            transform: translateY(-2px);
            box-shadow: 0 4px 8px rgba(0, 0, 0, 0.15);
        }

        .menu-item-icon {
            width: 20px;
            height: 20px;
            display: flex;
            align-items: center;
            justify-content: center;
        }

        .menu-item-label {
            font-weight: 500;
        }
    `;

    toggleMenu() {
        this.isOpen = !this.isOpen;
    }

    triggerImage() {
        if (this.onSelectCommand) {
            this.onSelectCommand('image');
        }
        this.isOpen = false;
    }

    triggerCode() {
        if (this.onSelectCommand) {
            this.onSelectCommand('code');
        }
        this.isOpen = false;
    }

    triggerHeading() {
        if (this.onSelectCommand) {
            this.onSelectCommand('heading');
        }
        this.isOpen = false;
    }

    triggerQuote() {
        if (this.onSelectCommand) {
            this.onSelectCommand('quote');
        }
        this.isOpen = false;
    }

    triggerClose() {
        this.isOpen = false;
    }

    triggerBlock() {
        if (this.onSelectCommand) {
            this.onSelectCommand('block');
        }
        this.isOpen = false;
    }

    triggerVideo() {
        if (this.onSelectCommand) {
            this.onSelectCommand('video');
        }
        this.isOpen = false;
    }

    triggerEmbed() {
        if (this.onSelectCommand) {
            this.onSelectCommand('embed');
        }
        this.isOpen = false;
    }


    render() {
        return html`
            <div class="floating-menu-container">
                <button 
                    class="add-button" 
                    @click=${this.toggleMenu}
                    aria-label="Add block"
                >
                    +
                </button>
                <div class="menu-items ${this.isOpen ? 'open' : ''}">
                    <div class="menu-item menu-item-close" @click=${this.triggerClose}>
                        <div class="menu-item-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <line x1="18" y1="6" x2="6" y2="18"></line>
                                <line x1="6" y1="6" x2="18" y2="18"></line>
                            </svg>
                        </div>
                    </div>
                    <div class="menu-item" @click=${this.triggerImage}>
                        <div class="menu-item-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="18" height="18" rx="2" ry="2"></rect>
                                <circle cx="8.5" cy="8.5" r="1.5"></circle>
                                <polyline points="21 15 16 10 5 21"></polyline>
                            </svg>
                        </div>
                        <span class="menu-item-label">Image/Video</span>
                    </div>
                    <div class="menu-item" @click=${this.triggerEmbed}>
                        <div class="menu-item-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="16 18 22 12 16 6"></polyline>
                                <polyline points="8 6 2 12 8 18"></polyline>
                            </svg>
                        </div>
                        <span class="menu-item-label">Embed</span>
                    </div>
                    <div class="menu-item" @click=${this.triggerBlock}>
                        <div class="menu-item-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <rect x="3" y="3" width="7" height="7"></rect>
                                <rect x="14" y="3" width="7" height="7"></rect>
                                <rect x="14" y="14" width="7" height="7"></rect>
                                <rect x="3" y="14" width="7" height="7"></rect>
                            </svg>
                        </div>
                        <span class="menu-item-label">New Part</span>
                    </div>
                    <div class="menu-item" @click=${this.triggerCode}>
                        <div class="menu-item-icon">
                            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                                <polyline points="16 18 22 12 16 6"></polyline>
                                <polyline points="8 6 2 12 8 18"></polyline>
                            </svg>
                        </div>
                        <span class="menu-item-label">Code</span>
                    </div>
                </div>
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'zen-floating-menu': ZenFloatingMenuElement;
    }
}

