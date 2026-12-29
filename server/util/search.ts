import type { SearchSection } from "../../shared/types/search";

// MiniMark nodes are [tag, props, ...children]. Skip generated Shiki markup.
export function searchSections(nodes: unknown[]): SearchSection[] {
    let section: SearchSection = { title: "", content: "", code: "" };
    const sections = [section];
    function read(node: unknown): string {
        if (typeof node === "string") return node;
        if (!Array.isArray(node)) return "";
        const [tag, props, ...children] = node;
        if (["img", "script", "style"].includes(tag)) return "";
        if (tag === "pre") {
            section.code += " " + (props.code ?? children.map(read).join(""));
            return "";
        }
        const value = children.map(read).join("");
        return /^(p|li|br|td|th|tr|div)$/.test(tag) ? value + " " : value;
    }
    for (const node of nodes) {
        if (Array.isArray(node) && /^h[1-6]$/.test(node[0])) {
            section = { id: node[1].id, title: read(node), content: "", code: "" };
            sections.push(section);
        } else section.content += read(node) + " ";
    }
    for (const item of sections) {
        item.content = item.content.replace(/\s+/g, " ").trim();
        item.code = item.code.replace(/\s+/g, " ").trim();
    }
    return sections;
}
