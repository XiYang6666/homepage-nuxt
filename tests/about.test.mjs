import assert from "node:assert/strict";
import test from "node:test";

test("trusted README keeps stats table sizing and alignment while filtering scripts", async (t) => {
    const markdown = `<table width="100%"><tr>
<td width="52%" valign="top" align="left"><img width="100%" src="/stats.svg"></td>
<td width="48%" valign="top" align="left"><img width="70%" src="/langs.svg" onerror="evil()"></td>
</tr></table>`;
    const mocks = {
        useRuntimeConfig: () => ({
            public: { about: { body: "" } },
            aboutAllowHtml: true,
            aboutTrustRemoteHtml: true,
            aboutMarkdownUrl: "https://example.org/README.md",
        }),
        $fetch: async () => markdown,
        defineCachedEventHandler: (handler) => handler,
        getQuery: () => ({ format: "html" }),
        send: (_, body) => body,
    };
    Object.assign(globalThis, mocks);
    t.after(() => {
        for (const key of Object.keys(mocks)) delete globalThis[key];
    });
    const { default: handler } = await import("../server/api/getAbout.ts");
    const html = await handler({});
    assert.match(html, /<div class="table-wrap"><table width="100%">/);
    assert.match(html, /<td width="52%" valign="top" align="left">/);
    assert.match(html, /<td width="48%" valign="top" align="left">/);
    assert.match(html, /<img width="70%"/);
    assert.doesNotMatch(html, /onerror/);
});
