import { copyFileSync, existsSync, mkdirSync, readdirSync, rmSync, statSync } from "node:fs";
import { dirname, extname, join, relative, sep } from "node:path";

const MEDIA_EXTENSIONS = new Set([
    ".avif",
    ".gif",
    ".jpeg",
    ".jpg",
    ".png",
    ".webp",
    ".apng",
    ".mp4",
    ".webm",
    ".mov",
    ".m4v",
    ".ogv",
    ".mp3",
    ".ogg",
    ".wav",
    ".flac",
    ".m4a",
    ".opus",
]);

export function isAllowedAsset(segments: string[]): boolean {
    if (!segments.length) return false;
    if (segments.some((part) => part.startsWith(".") || part.toLowerCase().endsWith(".draft"))) return false;
    const filename = segments[segments.length - 1];
    if (!filename) return false;
    return MEDIA_EXTENSIONS.has(extname(filename).toLowerCase());
}

function collectAssets(rootDir: string, currentDir = rootDir, acc = new Map<string, string>()): Map<string, string> {
    if (!existsSync(currentDir)) return acc;
    for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
        if (entry.name.startsWith(".")) continue;
        const absPath = join(currentDir, entry.name);
        if (entry.isDirectory()) {
            collectAssets(rootDir, absPath, acc);
        } else if (entry.isFile()) {
            const rel = relative(rootDir, absPath);
            const segments = rel.split(sep).filter(Boolean);
            if (isAllowedAsset(segments)) {
                acc.set(segments.join("/"), absPath);
            }
        }
    }
    return acc;
}

function pruneStale(stageRoot: string, currentDir: string, validKeys: Set<string>): void {
    if (!existsSync(currentDir)) return;
    for (const entry of readdirSync(currentDir, { withFileTypes: true })) {
        const absPath = join(currentDir, entry.name);
        if (entry.isDirectory()) {
            pruneStale(stageRoot, absPath, validKeys);
            if (readdirSync(absPath).length === 0) {
                rmSync(absPath, { recursive: true, force: true });
            }
        } else {
            const relKey = relative(stageRoot, absPath).split(sep).filter(Boolean).join("/");
            if (!validKeys.has(relKey)) {
                rmSync(absPath, { force: true });
            }
        }
    }
}

export function syncBlogAssets(blogDir: string, stageDir: string): void {
    mkdirSync(stageDir, { recursive: true });
    const assets = collectAssets(blogDir);
    const validKeys = new Set(assets.keys());

    pruneStale(stageDir, stageDir, validKeys);

    for (const [relKey, srcPath] of assets) {
        const dstPath = join(stageDir, ...relKey.split("/"));
        mkdirSync(dirname(dstPath), { recursive: true });
        const srcStat = statSync(srcPath);
        let shouldCopy = true;
        if (existsSync(dstPath)) {
            const dstStat = statSync(dstPath);
            if (dstStat.size === srcStat.size && dstStat.mtimeMs >= srcStat.mtimeMs) {
                shouldCopy = false;
            }
        }
        if (shouldCopy) {
            copyFileSync(srcPath, dstPath);
        }
    }
}
