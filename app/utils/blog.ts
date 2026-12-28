export interface BlogPostSummary {
    path: string;
    title: string;
    published: string;
    updated?: string;
    category?: string;
    tags?: string[];
    description?: string;
}

export interface TaxonomyItem {
    name: string;
    count: number;
    latestPublished: string;
    latestPost: BlogPostSummary;
}

export interface ArchiveMonthGroup {
    key: string;
    year: string;
    month: string;
    posts: BlogPostSummary[];
}

export interface ArchiveYearGroup {
    year: string;
    count: number;
    months: ArchiveMonthGroup[];
}

export function publishedPosts() {
    return queryCollection("blog")
        .where("draft", "=", false)
        .where("published", "IS NOT NULL")
        .order("published", "DESC")
        .order("path", "ASC");
}

export function publishedPostSummaries() {
    return publishedPosts().select("path", "title", "published", "updated", "category", "tags", "description");
}

export function normalizeTaxonomyName(value?: string | null): string {
    return (value ?? "").trim();
}

export function normalizeTags(tags?: readonly string[]): string[] {
    const result: string[] = [];
    const seen = new Set<string>();
    for (const raw of tags ?? []) {
        const name = normalizeTaxonomyName(raw);
        if (!name || seen.has(name)) continue;
        seen.add(name);
        result.push(name);
    }
    return result;
}

export function decodeRouteParam(param: string | string[] | undefined): string {
    return normalizeTaxonomyName(Array.isArray(param) ? param.join("/") : param);
}

export function categoryPath(category: string): string {
    return `/blog/categories/${encodeURIComponent(normalizeTaxonomyName(category))}`;
}

export function tagPath(tag: string): string {
    return `/blog/tags/${encodeURIComponent(normalizeTaxonomyName(tag))}`;
}

export function formatCount(template: string, count: number): string {
    return template.replace("{count}", String(count));
}

export function formatPostDate(date: string, lang: string, withYear = true): string {
    const value = new Date(date);
    if (Number.isNaN(value.getTime())) return date;
    return new Intl.DateTimeFormat(lang, {
        year: withYear ? "numeric" : undefined,
        month: "2-digit",
        day: "2-digit",
        timeZone: "UTC",
    }).format(value);
}

export function formatArchiveMonth(year: string, month: string, lang: string): string {
    if (!month) return "";
    const yearNum = Number(year);
    const monthNum = Number(month);
    if (!Number.isFinite(yearNum) || !Number.isFinite(monthNum) || monthNum < 1 || monthNum > 12) {
        return month;
    }
    const value = new Date(Date.UTC(yearNum, monthNum - 1, 1));
    return new Intl.DateTimeFormat(lang, {
        month: "long",
        timeZone: "UTC",
    }).format(value);
}

export function collectCategories(posts: readonly BlogPostSummary[], lang?: string): TaxonomyItem[] {
    return collectTaxonomy(posts, (post) => [normalizeTaxonomyName(post.category)], lang);
}

export function collectTags(posts: readonly BlogPostSummary[], lang?: string): TaxonomyItem[] {
    return collectTaxonomy(posts, (post) => normalizeTags(post.tags), lang);
}

function collectTaxonomy(
    posts: readonly BlogPostSummary[],
    names: (post: BlogPostSummary) => string[],
    lang?: string,
): TaxonomyItem[] {
    const map = new Map<string, TaxonomyItem>();
    for (const post of posts) {
        for (const name of names(post)) {
            if (!name) continue;
            const existing = map.get(name);
            if (existing) {
                existing.count += 1;
                if (post.published > existing.latestPublished) {
                    existing.latestPublished = post.published;
                    existing.latestPost = post;
                }
            } else {
                map.set(name, {
                    name,
                    count: 1,
                    latestPublished: post.published,
                    latestPost: post,
                });
            }
        }
    }
    return [...map.values()].sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, lang));
}

export function filterPostsByCategory(posts: readonly BlogPostSummary[], category: string): BlogPostSummary[] {
    const target = normalizeTaxonomyName(category);
    if (!target) return [];
    return posts.filter((post) => normalizeTaxonomyName(post.category) === target);
}

export function filterPostsByTag(posts: readonly BlogPostSummary[], tag: string): BlogPostSummary[] {
    const target = normalizeTaxonomyName(tag);
    if (!target) return [];
    return posts.filter((post) => (post.tags ?? []).some((item) => normalizeTaxonomyName(item) === target));
}

export function groupPostsByArchive(posts: readonly BlogPostSummary[]): ArchiveYearGroup[] {
    const years = new Map<string, Map<string, BlogPostSummary[]>>();

    for (const post of posts) {
        const match = /^(\d{4})-(\d{2})/.exec(post.published);
        const year = match?.[1] ?? (post.published.slice(0, 4) || "Unknown");
        const month = match?.[2] ?? "";

        let monthMap = years.get(year);
        if (!monthMap) {
            monthMap = new Map<string, BlogPostSummary[]>();
            years.set(year, monthMap);
        }
        let bucket = monthMap.get(month);
        if (!bucket) {
            bucket = [];
            monthMap.set(month, bucket);
        }
        bucket.push(post);
    }

    return [...years.entries()]
        .sort(([a], [b]) => b.localeCompare(a))
        .map(([year, monthMap]) => {
            const months: ArchiveMonthGroup[] = [...monthMap.entries()]
                .sort(([a], [b]) => b.localeCompare(a))
                .map(([month, bucket]) => ({
                    key: month ? `${year}-${month}` : year,
                    year,
                    month,
                    posts: bucket,
                }));
            const count = months.reduce((sum, group) => sum + group.posts.length, 0);
            return { year, count, months };
        });
}
