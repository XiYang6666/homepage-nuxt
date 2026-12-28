import { existsSync, watch, type FSWatcher } from "node:fs";
import { dirname, join } from "node:path";
import { defineNuxtModule } from "nuxt/kit";
import { syncBlogAssets } from "./blog-assets/assets";
import { PUBLIC_BASE_URL, resolveMarkdownPath, walkAstObject } from "./blog-assets/transform";

const installed = new WeakSet<object>();

export default defineNuxtModule({
    meta: {
        name: "blog-assets",
    },
    setup(_options, nuxt) {
        if (installed.has(nuxt)) return;
        installed.add(nuxt);

        const contentDir = join(nuxt.options.rootDir, "content");
        const blogDir = join(contentDir, "blog");
        const stageDir = join(nuxt.options.buildDir, "blog-assets");

        syncBlogAssets(blogDir, stageDir);

        nuxt.hook("nitro:config", (nitroConfig) => {
            nitroConfig.publicAssets = nitroConfig.publicAssets || [];
            nitroConfig.publicAssets.push({
                dir: stageDir,
                baseURL: PUBLIC_BASE_URL,
                maxAge: 3600,
            });
        });

        nuxt.hook("nitro:build:before", () => {
            syncBlogAssets(blogDir, stageDir);
        });

        nuxt.hook("content:file:afterParse", (ctx) => {
            if (ctx.collection.name !== "blog" || !ctx.file.path) return;
            const sourceFile = resolveMarkdownPath(ctx.file.path, nuxt.options.rootDir, contentDir, blogDir);
            if (!sourceFile) return;

            const body = (ctx.content as Record<string, unknown>).body;
            if (body) {
                walkAstObject(body, dirname(sourceFile), blogDir);
            }
        });

        if (nuxt.options.dev && existsSync(blogDir)) {
            let timer: ReturnType<typeof setTimeout> | undefined;
            let watcher: FSWatcher | undefined;
            try {
                watcher = watch(blogDir, { recursive: true }, () => {
                    if (timer) clearTimeout(timer);
                    timer = setTimeout(() => {
                        try {
                            syncBlogAssets(blogDir, stageDir);
                        } catch {
                            // 忽略文件写入中的瞬态读取错误
                        }
                    }, 100);
                });
            } catch {
                // 不支持递归 watch 的平台降级为仅启动时同步
            }

            nuxt.hook("close", () => {
                if (timer) clearTimeout(timer);
                watcher?.close();
            });
        }
    },
});
