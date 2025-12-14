# Zen Editor

A custom Umbraco 17 property editor that provides a Medium-style rich text editing experience. Built with Tiptap and LitElement, Zen Editor offers an intuitive, distraction-free writing interface with powerful content creation capabilities.

## Features

### 🎨 Medium-Style Interface
- Clean, minimal design inspired by Medium's editor
- Distraction-free writing experience
- Smooth, responsive UI

### ✏️ Rich Text Editing
- **Floating Menu**: Appears when clicking on empty lines or after images
  - Insert images/videos
  - Add embeds (YouTube, Vimeo, generic iframes)
  - Insert code blocks
  - Add separators (three-dot dividers)
- **Bubble Menu**: Contextual formatting toolbar that appears when text is selected
  - Bold, Italic
  - Links
  - Headings
  - Text styles
  - Quotes
  - Comments

### 🖼️ Media Support
- **Images**: Full support for Umbraco media picker
  - Captions and alt text
  - Drag and drop
  - Responsive display
- **Videos**: Support for video files from Umbraco media library
  - Automatic video player rendering
  - Full video controls

### 💻 Code Blocks
- **Syntax Highlighting**: Powered by Prism.js
- **Multiple Languages**: Support for 20+ programming languages
  - JavaScript, TypeScript, Python, Java, C#, C++, PHP, SQL, Bash, YAML, XML, and more
- **Language Selector**: Floating dropdown that appears above code blocks
  - Change language at any time
  - Real-time syntax highlighting updates
- **Editable**: Code blocks remain fully editable while maintaining syntax highlighting

### 🔗 Embed Support
- **YouTube**: Automatic embed URL conversion
- **Vimeo**: Automatic embed URL conversion
- **Generic Iframes**: Support for any embeddable content
- **Video Files**: Direct video file embedding

### 📝 Content Elements
- **Headings**: Multiple heading levels (H1-H6)
- **Blockquotes**: Styled quote blocks
- **Separators**: Three-dot dividers (···) for section separation
- **Links**: Rich link support with proper formatting

### 🎯 Smart Features
- **No Character Limits**: Uses `Umbraco.TextArea` schema for unlimited content
- **Auto-formatting**: Automatic syntax highlighting for code blocks
- **Contextual Menus**: Menus appear only when relevant
- **Keyboard Shortcuts**: Standard editor shortcuts supported

## Requirements

- **Umbraco CMS**: Version 17.0.2 or higher
- **Node.js**: Version 18 or higher
- **npm**: Version 9 or higher

## Installation

1. **Clone or download** this repository to your Umbraco project

2. **Install dependencies**:
   ```bash
   npm install
   ```

3. **Build the project**:
   ```bash
   npm run build
   ```

4. **Copy the built files** to your Umbraco installation:
   - The build output will be in `App_Plugins/zen-editor/`
   - Ensure this folder is accessible in your Umbraco backoffice

5. **Restart your Umbraco application** to load the new property editor

## Usage

### Adding the Property Editor to a Document Type

1. Go to **Settings** → **Document Types** in the Umbraco backoffice
2. Select or create a document type
3. Add a new property
4. Select **Zen Editor** as the property editor
5. Configure the property settings as needed
6. Save the document type

### Using the Editor

1. **Insert Content**:
   - Click on an empty line to see the floating menu (+ button)
   - Select the type of content you want to insert

2. **Format Text**:
   - Select text to see the bubble menu
   - Use the formatting options (Bold, Italic, Link, etc.)

3. **Add Images**:
   - Click the Image/Video button in the floating menu
   - Select an image from the Umbraco media library
   - Add a caption and alt text
   - The image will appear with a caption below

4. **Add Code Blocks**:
   - Click the Code button in the floating menu
   - Select a programming language
   - Start typing your code
   - Use the language selector above the code block to change languages

5. **Add Embeds**:
   - Click the Embed button in the floating menu
   - Paste a YouTube, Vimeo, or other embed URL
   - The content will be automatically embedded

6. **Add Separators**:
   - Click the "New Part" button in the floating menu
   - A three-dot separator (···) will be inserted

## Development

### Project Structure

```
zen-editor/
├── src/
│   ├── property-editor.ts          # Main property editor component
│   └── ui/
│       ├── FloatingMenu.element.ts  # Floating menu component
│       ├── BubbleMenu.element.ts    # Bubble menu component
│       ├── CodeBlockLanguageSelector.element.ts  # Code block language selector
│       └── LanguageSelector.element.ts  # Language selector modal
├── public/
│   └── umbraco-package.json         # Umbraco package manifest
├── package.json                     # Node.js dependencies
├── tsconfig.json                    # TypeScript configuration
├── vite.config.ts                   # Vite build configuration
└── README.md                        # This file
```

### Available Scripts

- `npm run dev`: Start development server with hot reload
- `npm run build`: Build the project for production
- `npm run watch`: Build and watch for changes
- `npm run preview`: Preview the production build

### Building for Production

```bash
npm run build
```

The built files will be output to `App_Plugins/zen-editor/property-editor.js` and can be deployed to your Umbraco installation.

### Development Workflow

1. Make changes to the source files in `src/`
2. Run `npm run watch` to automatically rebuild on changes
3. Refresh your Umbraco backoffice to see changes
4. Test the editor functionality

## Architecture

### Core Technologies

- **Tiptap**: Rich text editor framework built on ProseMirror
- **LitElement**: Lightweight web components framework
- **Prism.js**: Syntax highlighting for code blocks
- **Umbraco Backoffice API**: Integration with Umbraco's media and modal systems

### Key Components

1. **ZenPropertyEditor** (`property-editor.ts`):
   - Main editor component
   - Initializes Tiptap editor
   - Manages editor state and content
   - Handles media picker integration
   - Applies syntax highlighting

2. **ZenFloatingMenuElement** (`FloatingMenu.element.ts`):
   - Floating menu with '+' button
   - Content insertion options
   - Positioned dynamically based on cursor

3. **ZenBubbleMenuElement** (`BubbleMenu.element.ts`):
   - Contextual formatting toolbar
   - Text formatting options
   - Appears on text selection

4. **ZenCodeBlockLanguageSelector** (`CodeBlockLanguageSelector.element.ts`):
   - Language selector dropdown
   - Appears above code blocks
   - Updates code block language attribute

### Custom Tiptap Extensions

- **Figure**: Custom node for images with captions
- **Figcaption**: Caption element for figures
- **Embed**: Custom node for embedded content (iframes, videos)
- **Separator**: Three-dot separator element

## Configuration

### Property Editor Schema

The editor uses `Umbraco.TextArea` as its property editor schema, which provides:
- No character limits
- HTML content storage
- Full content flexibility

### Supported Languages for Code Blocks

- None (plain text)
- Auto (automatic detection)
- JavaScript
- TypeScript
- CSS
- HTML
- JSON
- Python
- Java
- C#
- C++
- C
- PHP
- SQL
- Bash
- YAML
- XML
- Dart
- Go
- GraphQL
- TOML/INI
- Diff

## Browser Support

- Chrome (latest)
- Firefox (latest)
- Edge (latest)
- Safari (latest)

## Troubleshooting

### Editor Not Appearing

- Ensure the build completed successfully
- Check that `App_Plugins/zen-editor/property-editor.js` exists
- Clear Umbraco cache and restart the application
- Check browser console for errors

### Images Not Displaying

- Verify media files exist in Umbraco media library
- Check that `UmbImagingRepository` has proper permissions
- Ensure media URLs are accessible

### Code Highlighting Not Working

- Verify Prism.js is loaded correctly
- Check browser console for Prism errors
- Ensure language components are imported in `property-editor.ts`

### Build Errors

- Run `npm install` to ensure all dependencies are installed
- For peer dependency conflicts, try `npm install --legacy-peer-deps`
- Check TypeScript version compatibility

## Contributing

This is a custom property editor for Umbraco. To contribute:

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Test thoroughly
5. Submit a pull request

## License

This project is provided as-is for use with Umbraco CMS.

## Support

For issues, questions, or feature requests, please create an issue in the repository.

## Version History

- **1.0.1**: Initial release with full Medium-style editing experience
  - Floating and bubble menus
  - Image/video support
  - Code blocks with syntax highlighting
  - Embed support
  - Separators
  - Language selector for code blocks

---

Built with ❤️ for Umbraco CMS

