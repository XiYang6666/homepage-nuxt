import test from "node:test";
import assert from "node:assert/strict";
import { createRouter, createMemoryHistory } from "vue-router";
import { tagPath, categoryPath, decodeRouteParam, collectTags, collectCategories } from "../app/utils/blog.ts";
import { isAllowedAsset } from "../modules/blog-assets/assets.ts";

test("taxonomy names survive router decoding once", () => {
    const router = createRouter({
        history: createMemoryHistory(),
        routes: [{ path: "/blog/:kind/:name", component: {} }],
    });
    for (const name of ["%20", "a%2Fb", "C++", "中文", "a/b"]) {
        for (const path of [tagPath, categoryPath]) {
            assert.equal(decodeRouteParam(router.resolve(path(name)).params.name), name);
        }
    }
});

test("taxonomy counts distinct posts and keeps the latest", () => {
    const posts = [
        { published: "2025-01-01", category: " A ", tags: ["A", " A ", ""] },
        { published: "2026-01-01", category: "A", tags: ["A"] },
    ];
    for (const collect of [collectTags, collectCategories]) {
        const items = collect(posts);
        assert.equal(items.length, 1);
        assert.equal(items[0].count, 2);
        assert.equal(items[0].latestPost, posts[1]);
    }
});

test("only public media files may be staged", () => {
    for (const file of ["x.md", "x.html", "x.js", "x.json", "x.png.bak", ".hidden/x.png", "post.draft/x.png"]) {
        assert.equal(isAllowedAsset(file.split("/")), false, file);
    }
    assert.ok(isAllowedAsset(["post", "cover.PNG"]));
});
