import sitemap from "@astrojs/sitemap";
import svelte from "@astrojs/svelte";
import tailwind from "@astrojs/tailwind";
import { pluginCollapsibleSections } from "@expressive-code/plugin-collapsible-sections"; /*代码块折叠行 */
import { pluginLineNumbers } from "@expressive-code/plugin-line-numbers"; /*代码块数字目录 */
import swup from "@swup/astro";
import Compress from "astro-compress";
import icon from "astro-icon";
import { defineConfig } from "astro/config";
import rehypeAutolinkHeadings from "rehype-autolink-headings";
import rehypeComponents from "rehype-components"; /* Render the custom directive content */
import rehypeKatex from "rehype-katex";
import rehypeRaw from "rehype-raw"; // 解析原始 HTML，使懒加载处理能够识别 <img> 标签 //
import rehypeSlug from "rehype-slug";
import remarkDirective from "remark-directive"; /* Handle directives */
import remarkGithubAdmonitionsToDirectives from "remark-github-admonitions-to-directives";
import remarkMath from "remark-math";
import remarkSectionize from "remark-sectionize";
import fuwariLinkCard from "./src/plugins/fuwari-link-card.ts"; /*链接卡片 */
import { AdmonitionComponent } from "./src/plugins/rehype-component-admonition.mjs";
import { GithubCardComponent } from "./src/plugins/rehype-component-github-card.mjs";
import rehypeLazyImages from "./src/plugins/rehype-lazy-images.mjs"; /*AI做的图片懒加载 */
import { parseDirectiveNode } from "./src/plugins/remark-directive-rehype.js";
import { remarkExcerpt } from "./src/plugins/remark-excerpt.js";
import remarkImageCaption from "./src/plugins/remark-image-caption.ts"; /*图片下方小标题 */
import remarkImageWidth from "./src/plugins/remark-image-width.js"; /*图片宽度设置 */
import { remarkReadingTime } from "./src/plugins/remark-reading-time.mjs";

import expressiveCode from "astro-expressive-code";

// https://astro.build/config
export default defineConfig({
	site: "https://timeline.aulypc0x0.online/",
	base: "/",
	trailingSlash: "always",
	integrations: [
		tailwind({
			nesting: true,
		}),
		swup({
			theme: false,
			animationClass: "transition-swup-", // see https://swup.js.org/options/#animationselector
			// the default value `transition-` cause transition delay
			// when the Tailwind class `transition-all` is used
			containers: ["main", "#toc", "#series"],
			smoothScrolling: true,
			cache: true,
			preload: true,
			accessibility: true,
			updateHead: true,
			updateBodyClass: false,
			globalInstance: true,
		}),
		icon({
			include: {
				"preprocess: vitePreprocess(),": ["*"],
				"fa6-brands": ["*"],
				"fa6-regular": ["*"],
				"fa6-solid": ["*"],
			},
		}),
		svelte(),
		sitemap(),
		Compress({
			CSS: false,
			Image: false,
			Action: {
				Passed: async () => true, // https://github.com/PlayForm/Compress/issues/376
			},
		}),
		expressiveCode({
			themes: ["catppuccin-frappe", "light-plus"],
			plugins: [
				pluginCollapsibleSections(),
				pluginLineNumbers(),
			] /*代码块的插件位置 */,
		}),
		fuwariLinkCard({
			internalLink: { enabled: true },
		}),
	],
	markdown: {
		remarkPlugins: [
			remarkMath,
			remarkReadingTime,
			remarkExcerpt,
			remarkImageWidth,
			remarkGithubAdmonitionsToDirectives,
			remarkDirective,
			[
				remarkImageCaption,
				{
					className: "image-caption",
					lazyLoad: true,
				},
			],
			remarkSectionize,
			parseDirectiveNode,
		],
		rehypePlugins: [
			rehypeRaw, // 解析原始 HTML，使懒加载处理能够识别 <img> 标签 //
			rehypeLazyImages /*ai做的正文连续![]引用图片懒加载	 */,
			rehypeKatex,
			rehypeSlug,
			[
				rehypeComponents,
				{
					components: {
						github: GithubCardComponent,
						note: (x, y) => AdmonitionComponent(x, y, "note"),
						tip: (x, y) => AdmonitionComponent(x, y, "tip"),
						important: (x, y) => AdmonitionComponent(x, y, "important"),
						caution: (x, y) => AdmonitionComponent(x, y, "caution"),
						warning: (x, y) => AdmonitionComponent(x, y, "warning"),
					},
				},
			],
			[
				rehypeAutolinkHeadings,
				{
					behavior: "append",
					properties: {
						className: ["anchor"],
					},
					content: {
						type: "element",
						tagName: "span",
						properties: {
							className: ["anchor-icon"],
							"data-pagefind-ignore": true,
						},
						children: [
							{
								type: "text",
								value: "#",
							},
						],
					},
				},
			],
		],
	},
	vite: {
		build: {
			rollupOptions: {
				onwarn(warning, warn) {
					// temporarily suppress this warning
					if (
						warning.message.includes("is dynamically imported by") &&
						warning.message.includes("but also statically imported by")
					) {
						return;
					}
					warn(warning);
				},
			},
		},
	},
});
