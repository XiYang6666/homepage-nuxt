import type { SearchDocument } from "../../shared/types/search";

function excerpt(text: string, phrase: string, terms: string[]) {
    const lower = text.toLowerCase();
    let offset = lower.indexOf(phrase);
    if (offset < 0) {
        const positions = terms.map((term) => lower.indexOf(term)).filter((index) => index >= 0);
        offset = positions.length ? Math.min(...positions) : 0;
    }
    const start = Math.max(0, offset - 24);
    const end = start + 135;
    return (start ? "…" : "") + text.slice(start, end) + (text.length > end ? "…" : "");
}

function rankPost(post: SearchDocument, phrase: string, terms: string[]) {
    // 每个词只计权重最高的字段，避免长文因重复命中而占优。
    const weights = terms.map(() => 0);
    let bonus = 0;
    function match(value: string, weight: number) {
        const text = value.toLowerCase();
        let points = 0;
        terms.forEach((term, i) => {
            if (text.includes(term)) {
                weights[i] = Math.max(weights[i]!, weight);
                points += weight;
            }
        });
        if (terms.length > 1 && text.includes(phrase)) {
            bonus = Math.max(bonus, weight);
            points += weight;
        }
        return points;
    }

    let snippet = post.description || "";
    let heading = "";
    let hash = "";
    let best = 0;
    match(post.title, 10);
    for (const tag of post.tags ?? []) match(tag, 6);
    match(post.category ?? "", 4);
    match(snippet, 3);
    for (const section of post.sections) {
        const title = match(section.title, 5);
        const body = match(section.content, 2);
        const code = match(section.code, 1);
        const points = title + body + code;
        if (points <= best) continue;
        best = points;
        heading = section.title;
        hash = section.id ? "#" + section.id : "";
        snippet = (code > body ? section.code : section.content) || section.code || post.description || "";
    }
    if (weights.includes(0)) return;
    const score = weights.reduce((a, b) => a + b, bonus);
    if (post.title.toLowerCase().includes(phrase)) hash = heading = "";
    return { post, score, heading, hash, snippet: excerpt(snippet, phrase, terms) };
}

export function searchPosts(posts: SearchDocument[], query: string) {
    const phrase = query.trim().toLowerCase().replace(/\s+/g, " ");
    if (!phrase) {
        return posts.slice(0, 5).map((post) => ({
            post,
            score: 0,
            heading: "",
            hash: "",
            snippet: excerpt(post.description || "", "", []),
        }));
    }
    const terms = [...new Set(phrase.split(" "))];
    // 索引已按发布时间倒序排列，稳定排序保留同分文章的顺序。
    return posts
        .map((post) => rankPost(post, phrase, terms))
        .filter((result) => result !== undefined)
        .sort((a, b) => b.score - a.score);
}

export function highlightPattern(query: string) {
    const words = query
        .trim()
        .split(/\s+/)
        .filter(Boolean)
        .sort((a, b) => b.length - a.length);
    return words.length
        ? new RegExp("(" + words.map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") + ")", "gi")
        : null;
}
