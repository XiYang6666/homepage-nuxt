import tailwindcss from "@tailwindcss/vite";
import { services, site } from "./site.config";

const pageCache = { swr: 3600, cache: { varies: ["host", "x-forwarded-host", "x-forwarded-proto"] } };

export default defineNuxtConfig({
    devtools: { enabled: true },
    modules: ["./modules/blog-assets", "@nuxt/icon", "@nuxt/content"],
    vite: { plugins: [tailwindcss()] },
    css: ["~/assets/style.css"],
    typescript: {
        nodeTsConfig: { include: ["../*.config.ts"] },
    },
    app: { pageTransition: { name: "page", mode: "out-in" } },
    content: {
        experimental: { sqliteConnector: "native" },
        // 容器只需读取构建产物，不要求挂载可写的数据库目录。
        database: { type: "sqlite", filename: ":memory:" },
        build: {
            // Nuxt Content 默认的 slug 过滤规则会丢弃中文文件名。
            pathMeta: { slugifyOptions: { remove: /[^\p{L}\p{N}\s._-]/gu } },
            markdown: {
                toc: { depth: 3 },
                highlight: {
                    theme: "github-dark",
                    langs: ["bash", "ini", "python", "toml", "diff", "json", "ts", "vue"],
                },
            },
        },
    },
    routeRules: {
        "/favicon.ico": { redirect: { to: "/favicon.png", statusCode: 301 } },
        "/": pageCache,
        "/about": pageCache,
        "/friends": pageCache,
        "/blog": pageCache,
        "/blog/**": pageCache,
        "/api/blog/search-index": { swr: 3600 },
    },
    runtimeConfig: { ...services, public: site },
    experimental: { writeEarlyHints: true },
    compatibilityDate: "2025-08-11",
});
