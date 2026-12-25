import { fileURLToPath } from "node:url";
import type { StorybookConfig } from "@storybook/react-vite";
import tailwindcss from "@tailwindcss/postcss";
import remarkGfm from "remark-gfm";

const fromRoot = (path: string) =>
	fileURLToPath(new URL(`../${path}`, import.meta.url));

const config: StorybookConfig = {
	framework: "@storybook/react-vite",
	stories: [
		"../components/eink/stories/*.mdx",
		"../components/eink/stories/*.stories.tsx",
	],
	addons: [
		{
			name: "@storybook/addon-docs",
			// MDX has no Markdown tables without GFM.
			options: {
				mdxPluginOptions: { mdxCompileOptions: { remarkPlugins: [remarkGfm] } },
			},
		},
	],
	core: { disableTelemetry: true },
	viteFinal: (config) => ({
		...config,
		// postcss.config.mjs names its plugin as a string, which only Next accepts.
		css: { ...config.css, postcss: { plugins: [tailwindcss()] } },
		define: {
			...config.define,
			// PreSatori picks its output mode from this; stories show the browser one.
			"process.env.REACT_RENDERER": JSON.stringify("browser"),
		},
		resolve: {
			...config.resolve,
			alias: [
				// lib/fonts reads font files with node:fs, which has no browser version.
				{ find: "@/lib/fonts", replacement: fromRoot(".storybook/fonts.ts") },
				{ find: /^@\//, replacement: fromRoot("") },
			],
		},
	}),
};

export default config;
