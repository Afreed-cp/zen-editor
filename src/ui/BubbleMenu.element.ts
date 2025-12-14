import { LitElement, html, css } from 'lit';
import { customElement, property } from 'lit/decorators.js';
import type { Editor } from '@tiptap/core';

/**
 * Bubble Menu UI Component
 * Displays formatting options when text is selected
 */
@customElement('zen-bubble-menu')
export class ZenBubbleMenuElement extends LitElement {
    @property({ type: Object })
    editor?: Editor;

    static styles = css`
        :host {
            display: block;
        }

        .bubble-menu {
            display: flex;
            gap: 0;
            align-items: center;
            background: #333;
            border-radius: 4px;
            padding: 4px;
            box-shadow: 0 2px 8px rgba(0, 0, 0, 0.3);
        }

        .separator {
            width: 1px;
            height: 20px;
            background: rgba(255, 255, 255, 0.2);
            margin: 0 2px;
        }

        .menu-button {
            width: 32px;
            height: 32px;
            border: none;
            background: transparent;
            border-radius: 4px;
            cursor: pointer;
            display: flex;
            align-items: center;
            justify-content: center;
            transition: all 0.2s ease;
            color: white;
            font-weight: 600;
            font-size: 14px;
        }

        .menu-button:hover {
            background: rgba(255, 255, 255, 0.1);
        }

        .menu-button.active {
            background: rgba(255, 255, 255, 0.2);
        }

        .menu-button svg {
            width: 18px;
            height: 18px;
            stroke: white;
        }
    `;

    toggleBold() {
        if (!this.editor) return;
        this.editor.chain().focus().toggleBold().run();
        this.requestUpdate();
    }

    toggleItalic() {
        if (!this.editor) return;
        this.editor.chain().focus().toggleItalic().run();
        this.requestUpdate();
    }

    toggleLink() {
        if (!this.editor) return;
        
        const url = window.prompt('Enter URL:');
        if (url) {
            this.editor.chain().focus().setLink({ href: url }).run();
        } else if (this.isLinkActive()) {
            this.editor.chain().focus().unsetLink().run();
        }
        this.requestUpdate();
    }

    toggleHeading() {
        if (!this.editor) return;
        
        // Cycle through heading levels or toggle off
        if (this.editor.isActive('heading', { level: 1 })) {
            this.editor.chain().focus().toggleHeading({ level: 2 }).run();
        } else if (this.editor.isActive('heading', { level: 2 })) {
            this.editor.chain().focus().toggleHeading({ level: 3 }).run();
        } else if (this.editor.isActive('heading', { level: 3 })) {
            this.editor.chain().focus().setParagraph().run();
        } else {
            this.editor.chain().focus().toggleHeading({ level: 1 }).run();
        }
        this.requestUpdate();
    }

    toggleTextStyle() {
        if (!this.editor) return;
        
        // Toggle between different text styles
        this.editor.chain().focus().toggleHeading({ level: 2 }).run();
        this.requestUpdate();
    }

    isQuoteActive(): boolean {
        return this.editor?.isActive('blockquote') ?? false;
    }

    toggleQuote() {
        if (!this.editor) return;
        this.editor.chain().focus().toggleBlockquote().run();
        this.requestUpdate();
    }

    toggleComment() {
        if (!this.editor) return;
        // Comment functionality - for now just show an alert
        alert('Comment feature - to be implemented');
        this.requestUpdate();
    }

    isBoldActive(): boolean {
        return this.editor?.isActive('bold') ?? false;
    }

    isItalicActive(): boolean {
        return this.editor?.isActive('italic') ?? false;
    }

    isLinkActive(): boolean {
        return this.editor?.isActive('link') ?? false;
    }

    render() {
        if (!this.editor) return html``;

        return html`
            <div class="bubble-menu">
                <button 
                    class="menu-button ${this.isBoldActive() ? 'active' : ''}"
                    @click=${this.toggleBold}
                    aria-label="Bold"
                >
                    <strong>B</strong>
                </button>
                <div class="separator"></div>
                <button 
                    class="menu-button ${this.isItalicActive() ? 'active' : ''}"
                    @click=${this.toggleItalic}
                    aria-label="Italic"
                >
                    <em>i</em>
                </button>
                <div class="separator"></div>
                <button 
                    class="menu-button ${this.isLinkActive() ? 'active' : ''}"
                    @click=${this.toggleLink}
                    aria-label="Link"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71"></path>
                        <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71"></path>
                    </svg>
                </button>
                <div class="separator"></div>
                <button 
                    class="menu-button"
                    @click=${this.toggleHeading}
                    aria-label="Heading"
                >
                    <strong>T</strong>
                </button>
                <div class="separator"></div>
                <button 
                    class="menu-button"
                    @click=${this.toggleTextStyle}
                    aria-label="Text Style"
                >
                    <strong>T</strong>
                </button>
                <div class="separator"></div>
                <button 
                    class="menu-button ${this.isQuoteActive() ? 'active' : ''}"
                    @click=${this.toggleQuote}
                    aria-label="Quote"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M3 21c3 0 7-1 7-8V5c0-1.25-.756-2.017-2-2H4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2 1 0 1 0 1 1v1c0 1-1 2-2 2s-1 .008-1 1.031V20c0 1 0 1 1 1z"></path>
                        <path d="M15 21c3 0 7-1 7-8V5c0-1.25-.757-2.017-2-2h-4c-1.25 0-2 .75-2 1.972V11c0 1.25.75 2 2 2h.75c0 2.25.25 4-2.75 4v3c0 1 0 1 1 1z"></path>
                    </svg>
                </button>
                <div class="separator"></div>
                <button 
                    class="menu-button"
                    @click=${this.toggleComment}
                    aria-label="Comment"
                >
                    <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2">
                        <path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path>
                        <path d="M8 10h8M8 14h8" stroke="currentColor" stroke-width="1.5"></path>
                    </svg>
                </button>
            </div>
        `;
    }
}

declare global {
    interface HTMLElementTagNameMap {
        'zen-bubble-menu': ZenBubbleMenuElement;
    }
}
