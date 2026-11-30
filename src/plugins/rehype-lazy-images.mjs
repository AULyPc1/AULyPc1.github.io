import { visit } from "unist-util-visit";

export default function rehypeLazyImages() {
	return (tree) => {
		visit(tree, "element", (node) => {
			if (node.tagName !== "img" || node.properties?.loading) return;

			const rawClasses = node.properties?.className ?? [];
			const classes = Array.isArray(rawClasses)
				? rawClasses
				: String(rawClasses).split(/\s+/);
			const isCover =
				classes.includes("object-cover") &&
				classes.includes("w-full") &&
				classes.includes("h-full");

			node.properties.loading = isCover ? "eager" : "lazy";
		});
	};
}

/*ai做的正文连续![]引用图片懒加载	 */
