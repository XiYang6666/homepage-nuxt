import test from "node:test";
import assert from "node:assert/strict";
import { searchSections } from "../server/util/search.ts";
import { searchPosts, highlightPattern } from "../app/utils/search.ts";

const post = {
    title: "OpenWrt",
    path: "/blog/router",
    description: "",
    tags: ["路由器"],
    sections: searchSections([
        ["h2", { id: "配置" }, "配置"],
        ["p", {}, "修改", ["a", { href: "hidden" }, "解析"], "规则"],
        ["img", { src: "hidden" }],
        ["pre", { code: "DNS   error: [a.b]" }, "hidden"],
    ]),
};

test("searches across fields and links to rendered headings", () => {
    assert.equal(searchPosts([post], "路由器 dNs")[0].hash, "#配置");
    assert.equal(searchPosts([post], "修改解析规则")[0].heading, "配置");
    assert.match(searchPosts([post], "dns error")[0].snippet, /DNS error/);
    assert.equal(searchPosts([post], "dns missing").length, 0);
    assert.equal(searchPosts([post], "hidden").length, 0);
});

test("orders by relevance, keeps ties stable and limits recent posts", () => {
    const posts = Array(6).fill(post);
    assert.equal(searchPosts(posts, " ").length, 5);
    const first = { ...post, title: "DNS" };
    const second = { ...post, title: "dns" };
    assert.deepEqual(
        searchPosts([post, first, second], "DNS").map((r) => r.post),
        [first, second, post],
    );
    assert.equal(searchPosts([first], "dns")[0].hash, "");
});

test("highlights technical terms literally", () => {
    assert.deepEqual("C++ [a.b] [axb]".match(highlightPattern("[a.b] c++")), ["C++", "[a.b]"]);
    assert.equal(highlightPattern("  "), null);
});

test("prefers a complete phrase and shows its context even after an earlier single match", () => {
    const separate = { ...post, sections: searchSections([["p", {}, "DNS lookup error"]]) };
    const together = {
        ...post,
        sections: searchSections([["p", {}, "DNS " + "正文".repeat(100) + "dns error"]]),
    };
    const results = searchPosts([separate, together], "  DNS   error ");
    assert.equal(results[0].post, together);
    assert.match(results[0].snippet, /^….*dns error$/);
});

test("ranks fields by weight without rewarding repeated body matches", () => {
    const make = (field) => ({ ...post, sections: [], ...field });
    const expected = [
        make({ title: "Linux" }),
        make({ tags: ["Linux"] }),
        make({ sections: searchSections([["h2", {}, "Linux"]]) }),
        make({ category: "Linux" }),
        make({ description: "Linux" }),
        make({ sections: searchSections([["p", {}, "Linux ".repeat(40)]]) }),
        make({ sections: searchSections([["pre", { code: "Linux" }]]) }),
    ];
    assert.deepEqual(
        searchPosts([...expected].reverse(), "linux").map((result) => result.post),
        expected,
    );
});
