# Zen Editor - Medium-Style Blog Editor Implementation Plan

## 🎯 Project Overview

Create a complete Umbraco 17 **custom property editor** that provides a Medium-style editing experience with:

- **Floating Menu**: A `+` button that appears on empty paragraphs (left margin offset) for inserting blocks (Image, Code Block, Heading, Quote)
- **Bubble Menu**: A contextual formatting menu that appears when text is selected (Bold, Italic, Link, etc.)

**Note:** This is a standalone property editor (not RTE extensions), giving us full control over the editor implementation.

---

## ✅ Completed Phases

### Phase 1: Dependencies & Setup ✅

- [x] Verified `@tiptap/core@3.6.2` is installed (compatible with Umbraco 17)
- [x] Verified `tippy.js@^6.3.7` is installed
- [x] Verified `lit@^3.3.1` is installed
- [x] Verified `@umbraco-cms/backoffice@^17.0.2` is in devDependencies
- [x] Installed all required Tiptap extensions:
  - [x] `@tiptap/extension-floating-menu`
  - [x] `@tiptap/extension-bubble-menu`
  - [x] `@tiptap/extension-code-block`
  - [x] `@tiptap/extension-image`
  - [x] `@tiptap/extension-bold`
  - [x] `@tiptap/extension-italic`
  - [x] `@tiptap/extension-link`
  - [x] `@tiptap/extension-blockquote`
  - [x] `@tiptap/extension-heading`
  - [x] `@tiptap/extension-placeholder`
  - [x] `@tiptap/extension-document`
  - [x] `@tiptap/extension-paragraph`
  - [x] `@tiptap/extension-text`
  - [x] `@tiptap/extension-history`
  - [x] `@tiptap/pm` (ProseMirror core)
- [x] Created `src/ui/` directory for Lit components
- [x] Verified `public/umbraco-package.json` exists and is properly configured

### Phase 2: Build Configuration ✅

- [x] Updated `vite.config.ts` for property editor:
  - [x] Configured `rollupOptions.input` with `property-editor.ts` → `property-editor.js`
  - [x] Output directory set to `../App_Plugins/zen-editor/`
  - [x] Umbraco packages externalized (`/^@umbraco/`)
  - [x] Tiptap, Lit, and Tippy.js bundled (not externalized)
  - [x] Source maps enabled
  - [x] `preserveEntrySignatures: 'strict'` configured
- [x] Verified build output:
  - [x] `property-editor.js` is generated (~395KB)
  - [x] Source maps are generated (`.js.map` files)
  - [x] Files are in `App_Plugins/zen-editor/` directory

### Phase 3: Property Editor Manifest & Registration ✅

- [x] Updated `public/umbraco-package.json`:
  - [x] Registered property editor directly (no separate manifests.ts)
  - [x] Type: `propertyEditorUi`
  - [x] Alias: `Zen.PropertyEditorUi.ZenEditor`
  - [x] Element: `/App_Plugins/zen-editor/property-editor.js`
  - [x] Element Name: `zen-property-editor`
  - [x] Meta configuration:
    - Label: `Zen Editor`
    - Property Editor Schema Alias: `Umbraco.TextBox`
    - Icon: `icon-edit`
    - Group: `richContent`

### Phase 4: Floating Menu UI Component ✅

- [x] Created `src/ui/FloatingMenu.element.ts`
- [x] Implemented `ZenFloatingMenuElement` class extending `LitElement`
- [x] Component state:
  - [x] `@state() isOpen: boolean = false`
  - [x] `@property() onSelectCommand?: (command: string) => void`
- [x] Methods implemented:
  - [x] `toggleMenu()` - toggles menu state
  - [x] `triggerImage()` - triggers image command
  - [x] `triggerCode()` - triggers code block command
  - [x] `triggerHeading()` - triggers heading command
  - [x] `triggerQuote()` - triggers quote command
- [x] Render method:
  - [x] Circular `+` button with green outline
  - [x] Expandable menu with icons and labels
  - [x] Menu items: Image, Code Block, Heading, Quote
- [x] Styles:
  - [x] Medium-style positioning
  - [x] Smooth transitions
  - [x] Hover states
  - [x] Clean, minimalist design

### Phase 5: Bubble Menu UI Component ✅

- [x] Created `src/ui/BubbleMenu.element.ts`
- [x] Implemented `ZenBubbleMenuElement` class extending `LitElement`
- [x] Properties:
  - [x] `@property() editor?: Editor` (Tiptap editor instance)
- [x] Methods implemented:
  - [x] `toggleBold()` - toggles bold formatting
  - [x] `toggleItalic()` - toggles italic formatting
  - [x] `toggleLink()` - creates/edits links
  - [x] `isBoldActive()` - checks bold state
  - [x] `isItalicActive()` - checks italic state
  - [x] `isLinkActive()` - checks link state
- [x] Render method:
  - [x] Horizontal button group
  - [x] Bold, Italic, Link buttons
  - [x] Active state indicators
- [x] Styles:
  - [x] Floating toolbar appearance
  - [x] Active state styling
  - [x] Clean, minimalist design

### Phase 6: Main Property Editor Component ✅

- [x] Created `src/property-editor.ts`
- [x] Imported all required dependencies:
  - [x] `UmbTextStyles` from `@umbraco-cms/backoffice/style`
  - [x] `html`, `customElement`, `LitElement`, `css`, `property` from `@umbraco-cms/backoffice/external/lit`
  - [x] `UmbElementMixin` from `@umbraco-cms/backoffice/element-api`
  - [x] `Editor` and all Tiptap extensions
  - [x] `ZenFloatingMenuElement` and `ZenBubbleMenuElement`
  - [x] `UMB_MODAL_MANAGER_CONTEXT` and `UMB_MEDIA_PICKER_MODAL`
- [x] Created `ZenPropertyEditor` class:
  - [x] Extends `UmbElementMixin(LitElement)`
  - [x] Properties: `@property() value?: string`, `@property() config?: any`
  - [x] Tiptap editor initialization in `connectedCallback`
  - [x] Editor cleanup in `disconnectedCallback`
  - [x] `render()` method with editor container
  - [x] Value handling with `property-value-change` event
  - [x] TypeScript declaration in global `HTMLElementTagNameMap`

### Phase 7: Tiptap Editor Integration ✅

- [x] Tiptap editor initialized:
  - [x] `Document`, `Paragraph`, `Text` extensions
  - [x] `Bold`, `Italic`, `History` extensions
  - [x] `Heading` (levels 1-3) extension
  - [x] `Blockquote` extension
  - [x] `CodeBlock` extension
  - [x] `Image` extension
  - [x] `Link` extension
  - [x] `Placeholder` extension
  - [x] `FloatingMenu` extension configured:
    - [x] Shows on empty paragraphs
    - [x] Left margin offset positioning
    - [x] Attached `ZenFloatingMenuElement` component
  - [x] `BubbleMenu` extension configured:
    - [x] Shows on text selection
    - [x] Attached `ZenBubbleMenuElement` component
    - [x] Editor instance passed to component
- [x] Media picker integration:
  - [x] `UMB_MODAL_MANAGER_CONTEXT` integration
  - [x] `UMB_MEDIA_PICKER_MODAL` implementation
  - [x] `onAddImage()` method:
    - [x] Opens media picker modal
    - [x] Handles modal close event
    - [x] Extracts selected media URL
    - [x] Inserts image into editor
- [x] Menu components wired up:
  - [x] FloatingMenu command handlers connected
  - [x] BubbleMenu editor instance connected
  - [x] Selection update listeners configured

### Phase 8: Styling & Polish ✅

- [x] Medium-style typography:
  - [x] 21px font size for body text
  - [x] 1.58 line height
  - [x] Medium-style letter spacing
  - [x] System font stack
- [x] Layout:
  - [x] Centered content with max-width 680px
  - [x] Clean spacing and margins
  - [x] No borders or heavy UI elements
- [x] Component styles:
  - [x] Floating Menu: Circular `+` button, smooth animations
  - [x] Bubble Menu: Floating toolbar, active states
  - [x] Editor: Clean, minimalist appearance
- [x] Placeholder styling:
  - [x] "Tell your story..." placeholder text
  - [x] Medium-style placeholder appearance

### Phase 9: Project Cleanup ✅

- [x] Removed unused files:
  - [x] `src/extensions/` folder (old RTE extension approach)
  - [x] `src/manifests.ts` (not needed - direct registration)
  - [x] `src/index.css` (unused default styles)
  - [x] `index.html` (not needed for Umbraco plugin)
  - [x] `public/vite.svg` (unused asset)
  - [x] `src/assets/` folder (unused assets)
  - [x] `src/types/` folder (empty)
- [x] Dependency cleanup:
  - [x] Removed `@tiptap/suggestion` (not used)
  - [x] Aligned all Tiptap versions to 3.6.2
- [x] Verified build still works after cleanup

---

## 📋 Current Project Structure

```
zen-editor/
├── src/
│   ├── property-editor.ts          # Main property editor component
│   └── ui/
│       ├── BubbleMenu.element.ts   # Bubble menu UI component
│       └── FloatingMenu.element.ts # Floating menu UI component
├── public/
│   └── umbraco-package.json        # Umbraco manifest
├── package.json                     # Dependencies
├── tsconfig.json                    # TypeScript config
├── vite.config.ts                   # Build configuration
├── IMPLEMENTATION_PLAN.md           # This file
└── roughplan.md                     # Original plan
```

---

## 📋 Phase 10: Testing & Validation (In Progress)

### 10.1 Build & Deploy

- [x] Run `npm run build` successfully
- [x] Verify all files are generated in `App_Plugins/zen-editor/`
- [x] `umbraco-package.json` is in `App_Plugins/zen-editor/`
- [ ] Deploy to Umbraco instance
- [ ] Restart Umbraco application

### 10.2 Property Editor Registration

- [ ] Verify property editor appears in Data Types:
  - [ ] Go to Settings → Data Types
  - [ ] Create new data type or edit existing
  - [ ] "Zen Editor" should appear in property editor list
  - [ ] Select "Zen Editor" as property editor
  - [ ] Save data type

### 10.3 Functional Testing

- [ ] Test Property Editor:
  - [ ] Property editor loads without errors
  - [ ] Editor is initialized correctly
  - [ ] Content is saved to Umbraco property
  - [ ] Content is loaded from Umbraco property
  - [ ] Value syncs correctly on save
- [ ] Test Floating Menu:
  - [ ] `+` button appears on empty paragraphs
  - [ ] Menu expands/collapses correctly
  - [ ] Image insertion opens Umbraco Media Picker
  - [ ] Selected image is inserted into editor
  - [ ] Code block is inserted correctly
  - [ ] Heading is inserted correctly
  - [ ] Quote is inserted correctly
  - [ ] Menu is positioned correctly (left margin offset)
- [ ] Test Bubble Menu:
  - [ ] Menu appears when text is selected
  - [ ] Bold button toggles bold formatting
  - [ ] Italic button toggles italic formatting
  - [ ] Link button creates/edits links
  - [ ] Active states reflect current formatting
  - [ ] Menu follows text selection
- [ ] Test Editor Integration:
  - [ ] Editor loads without errors
  - [ ] Content is saved correctly
  - [ ] Content is loaded correctly
  - [ ] No console errors
  - [ ] Placeholder text appears when empty

### 10.4 Edge Cases

- [ ] Test with empty editor
- [ ] Test with pre-existing content
- [ ] Test rapid clicking/selection changes
- [ ] Test with long content
- [ ] Test with special characters
- [ ] Test media picker cancellation (no selection)
- [ ] Test undo/redo functionality

---

## 📋 Phase 11: Optional Enhancements (Future)

### 11.1 Additional Block Types

- [ ] Add more Heading levels (H4, H5, H6)
- [ ] Add Horizontal Rule
- [ ] Add Ordered/Unordered Lists
- [ ] Add Table support

### 11.2 Enhanced Formatting

- [ ] Add Underline
- [ ] Add Strikethrough
- [ ] Add Text Alignment (left, center, right, justify)
- [ ] Add Text Color/Highlight
- [ ] Add Font Size options

### 11.3 UX Improvements

- [ ] Keyboard shortcuts (e.g., Cmd+B for bold, Cmd+K for link)
- [ ] Undo/Redo indicators
- [ ] Character/word count
- [ ] Auto-save indicator
- [ ] Drag-and-drop image upload
- [ ] Image resizing handles
- [ ] Better link editing UI

### 11.4 Accessibility

- [ ] Add ARIA labels to buttons
- [ ] Ensure keyboard navigation works
- [ ] Test with screen readers
- [ ] Ensure proper focus management
- [ ] Add keyboard shortcuts documentation

### 11.5 Performance Optimizations

- [ ] Lazy load menu components if needed
- [ ] Debounce editor state updates if needed
- [ ] Optimize bundle size further
- [ ] Code splitting for large features

---

## 📝 Technical Notes

### Version Compatibility

- `@tiptap/core@3.6.2` - Compatible with Umbraco 17
- All Tiptap extensions use version `3.6.2` for consistency
- `lit@^3.3.1` - Web Components framework
- `tippy.js@^6.3.7` - Tooltip library (used by Tiptap menus)

### Umbraco Integration

- Uses `UmbElementMixin(LitElement)` for property editor base class
- Uses `UMB_MODAL_MANAGER_CONTEXT` for modal access
- Uses `UMB_MEDIA_PICKER_MODAL` for media selection
- Follows Umbraco 17 property editor patterns
- Registers property editor directly in `umbraco-package.json`
- Implements value binding via `property-value-change` event

### Build Configuration

- Vite bundles all dependencies except Umbraco packages
- Tiptap, Lit, and Tippy.js are bundled into `property-editor.js`
- Source maps enabled for debugging
- Output directory: `../App_Plugins/zen-editor/`

### Styling Approach

- Medium-style typography (21px font, 1.58 line height)
- Centered content with max-width 680px
- Clean, minimalist design with no borders
- System font stack for native feel
- CSS-in-JS using Lit's `css` template tag

### Browser Support

- Test in Chrome, Firefox, Safari, Edge
- Ensure compatibility with Umbraco's supported browsers
- Modern browser features (ES2022+)

---

## ✅ Completion Checklist

- [x] All Phase 1 tasks completed (Dependencies & Setup)
- [x] All Phase 2 tasks completed (Build Configuration)
- [x] All Phase 3 tasks completed (Property Editor Manifest)
- [x] All Phase 4 tasks completed (Floating Menu UI)
- [x] All Phase 5 tasks completed (Bubble Menu UI)
- [x] All Phase 6 tasks completed (Main Property Editor)
- [x] All Phase 7 tasks completed (Tiptap Integration)
- [x] All Phase 8 tasks completed (Styling & Polish)
- [x] All Phase 9 tasks completed (Project Cleanup)
- [ ] Phase 10 tasks in progress (Testing & Validation)
- [ ] Property editor successfully registered in Umbraco 17
- [ ] Property editor deployed and tested
- [ ] Medium-style editing experience working as expected

---

## 🚀 Next Steps

1. **Deploy and Test**: Deploy the built files to Umbraco and test the property editor
2. **Verify Registration**: Ensure "Zen Editor" appears in the Data Types property editor dropdown
3. **Functional Testing**: Test all features (Floating Menu, Bubble Menu, Media Picker)
4. **Bug Fixes**: Address any issues found during testing
5. **Documentation**: Create README.md with installation and usage instructions
6. **Optional Enhancements**: Implement Phase 11 features as needed

---

**Last Updated:** 2025-01-XX  
**Status:** Phase 10 - Testing & Validation  
**Build Status:** ✅ Building successfully
