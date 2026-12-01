//rehype-lazy-images.mjs 处理仍带 src 的图片，主要补上原始 HTML <img> 的懒加载标记；遇到已经有 data-src、没有 src 的图片会跳过，不会重复处理//

import { visit } from "unist-util-visit";

export default function rehypeLazyImages() {
	return (tree) => {
		visit(tree, "element", (node) => {
			if (node.tagName !== "img") return;

			const rawClasses = node.properties?.className ?? [];
			const classes = Array.isArray(rawClasses)
				? rawClasses
				: String(rawClasses).split(/\s+/);
			const isCover =
				classes.includes("object-cover") &&
				classes.includes("w-full") &&
				classes.includes("h-full");

			if (isCover || node.properties?.loading === "eager") {
				node.properties.loading = "eager";
				return;
			}

			const src = node.properties?.src;
			if (typeof src !== "string" || !src) return;

			node.properties.loading = "lazy";
			node.properties["data-src"] = src;
			node.properties.src = undefined;
			node.properties.className = [...classes, "lazy-image"];
		});
	};
}

/*ai做的正文连续![]引用图片懒加载	 */
