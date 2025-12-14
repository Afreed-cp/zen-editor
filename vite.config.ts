import { defineConfig } from "vite";

export default defineConfig({
    build: {
        outDir: "../App_Plugins/zen-editor", // all compiled files will be placed here
        emptyOutDir: true,
        sourcemap: true,
        rollupOptions: {
            input: {
                "property-editor": "src/property-editor.ts",
            },
            output: {
                entryFileNames: "[name].js",
                format: "es",
                // Bundle all dependencies (Tiptap, Lit, tippy.js, etc.)
                inlineDynamicImports: false,
            },
            external: [/^@umbraco/], // Only externalize Umbraco packages - bundle everything else
            preserveEntrySignatures: 'strict', // Preserve exports even when externalized
        },
    },
    base: "/App_Plugins/zen-editor/", // the base path of the app in the browser (used for assets)
});
