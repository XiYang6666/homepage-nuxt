import MarkdownIt from "markdown-it";

const config = useRuntimeConfig();
const renderer = new MarkdownIt({ html: config.aboutAllowHtml, linkify: true, typographer: true });

const htmlTableDepths = new WeakMap<object, number>();

const defaultTableOpen =
    renderer.renderer.rules.table_open ||
    ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));
const defaultTableClose =
    renderer.renderer.rules.table_close ||
    ((tokens, idx, options, _env, self) => self.renderToken(tokens, idx, options));

renderer.renderer.rules.table_open = (tokens, idx, options, env, self) =>
    `<div class="table-wrap">${defaultTableOpen(tokens, idx, options, env, self)}`;
renderer.renderer.rules.table_close = (tokens, idx, options, env, self) =>
    `${defaultTableClose(tokens, idx, options, env, self)}</div>`;

// 同时包裹原始 HTML 表格，避免仅 Markdown 管道表格获得横向滚动容器。
const wrapHtmlTable = (html: string, env?: object) => {
    const key = env ?? {};
    return html.replace(/<!--[\s\S]*?-->|<(\/?)table(?=\s|>|\/|$)[^>]*>/gi, (match, closing) => {
        if (match.startsWith("<!--")) return match;
        const depth = htmlTableDepths.get(key) ?? 0;
        if (closing) {
            if (depth <= 0) return match;
            const next = depth - 1;
            htmlTableDepths.set(key, next);
            return next === 0 ? `${match}</div>` : match;
        }
        htmlTableDepths.set(key, depth + 1);
        return depth === 0 ? `<div class="table-wrap">${match}` : match;
    });
};

const defaultHtmlBlock = renderer.renderer.rules.html_block!;
const defaultHtmlInline = renderer.renderer.rules.html_inline!;
renderer.renderer.rules.html_block = (tokens, idx, options, env, self) =>
    wrapHtmlTable(defaultHtmlBlock(tokens, idx, options, env, self), env);
renderer.renderer.rules.html_inline = (tokens, idx, options, env, self) =>
    wrapHtmlTable(defaultHtmlInline(tokens, idx, options, env, self), env);

const cacheOpts = {
    maxAge: config.aboutCacheTime,
    swr: true,
};

export default defineCachedEventHandler(async (event) => {
    const raw =
        config.public.about.body ||
        (config.aboutMarkdownUrl
            ? await $fetch<string>(config.aboutMarkdownUrl, { timeout: config.apiTimeout, responseType: "text" })
            : "");
    if (getQuery(event).format === "html") {
        return send(event, renderer.render(raw, {}), "text/html; charset=utf-8");
    }
    return send(event, raw, "text/markdown; charset=utf-8");
}, cacheOpts);
