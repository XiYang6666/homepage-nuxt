import { existsSync, statSync } from "node:fs";
import { isAbsolute, relative, resolve, sep } from "node:path";
import { isAllowedAsset } from "./assets";

export const PUBLIC_BASE_URL = "/blog-assets";
const MEDIA_TAGS = new Set(["img", "source", "video", "audio"]);
const SCHEME_RE = /^[a-zA-Z][a-zA-Z0-9+.-]*:/;

export function resolveMarkdownPath(
    filePath: string,
    rootDir: string,
    contentDir: string,
    blogDir: string,
): string | null {
    const candidates = isAbsolute(filePath) ? [filePath] : [resolve(contentDir, filePath), resolve(rootDir, filePath)];

    for (const candidate of candidates) {
        const rel = relative(blogDir, candidate);
        if (rel && !rel.startsWith("..") && !isAbsolute(rel)) {
            return candidate;
        }
    }
    return null;
}

function rewriteRelativeSrc(raw: string, fileDir: string, blogDir: string): string {
    const trimmed = raw.trim();
    if (
        !trimmed ||
        trimmed.startsWith("/") ||
        trimmed.startsWith("#") ||
        trimmed.startsWith("?") ||
        SCHEME_RE.test(trimmed)
    ) {
        return raw;
    }

    const match = /^([^?#]*)(.*)$/.exec(trimmed);
    if (!match) return raw;
    const rawPath = match[1] ?? "";
    const suffix = match[2] ?? "";
    if (!rawPath) return raw;

    let decodedPath = rawPath;
    try {
        decodedPath = decodeURIComponent(rawPath);
    } catch {
        // 保留原始路径供解析尝试
    }

    const absTarget = resolve(fileDir, decodedPath);
    const relFromBlog = relative(blogDir, absTarget);
    if (!relFromBlog || relFromBlog.startsWith("..") || isAbsolute(relFromBlog)) {
        return raw;
    }

    const segments = relFromBlog.split(sep).filter(Boolean);
    if (!isAllowedAsset(segments) || !existsSync(absTarget) || !statSync(absTarget).isFile()) {
        return raw;
    }

    return `${PUBLIC_BASE_URL}/${segments.map(encodeURIComponent).join("/")}${suffix}`;
}

function walkMinimalNodes(nodes: unknown[], fileDir: string, blogDir: string): void {
    for (const node of nodes) {
        if (!Array.isArray(node) || node.length < 2) continue;
        const tag = node[0];
        const props = node[1];
        if (typeof tag === "string" && props && typeof props === "object" && !Array.isArray(props)) {
            const record = props as Record<string, unknown>;
            if (MEDIA_TAGS.has(tag) && typeof record.src === "string") {
                record.src = rewriteRelativeSrc(record.src, fileDir, blogDir);
            }
            if (tag === "video" && typeof record.poster === "string") {
                record.poster = rewriteRelativeSrc(record.poster, fileDir, blogDir);
            }
        }
        if (node.length > 2) {
            walkMinimalNodes(node.slice(2), fileDir, blogDir);
        }
    }
}

export function walkAstObject(node: unknown, fileDir: string, blogDir: string): void {
    if (!node || typeof node !== "object") return;
    if (Array.isArray(node)) {
        for (const item of node) walkAstObject(item, fileDir, blogDir);
        return;
    }

    const record = node as Record<string, unknown>;
    if ((record.type === "minimark" || record.type === "minimal") && Array.isArray(record.value)) {
        walkMinimalNodes(record.value, fileDir, blogDir);
        return;
    }

    if (
        typeof record.tag === "string" &&
        record.props &&
        typeof record.props === "object" &&
        !Array.isArray(record.props)
    ) {
        const props = record.props as Record<string, unknown>;
        if (MEDIA_TAGS.has(record.tag) && typeof props.src === "string") {
            props.src = rewriteRelativeSrc(props.src, fileDir, blogDir);
        }
        if (record.tag === "video" && typeof props.poster === "string") {
            props.poster = rewriteRelativeSrc(props.poster, fileDir, blogDir);
        }
    }

    if (Array.isArray(record.children)) {
        walkAstObject(record.children, fileDir, blogDir);
    }
}
