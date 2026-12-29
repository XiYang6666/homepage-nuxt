import type { Meta } from "@unhead/vue";
import type { FriendItem } from "./shared/types/friendItem";
import type { LinkNavItem, NavItem } from "./shared/types/navItem";
import type { SocialItem } from "./shared/types/socialItem";

// 此处的默认值都可在部署时通过 NUXT_PUBLIC_* 覆盖。不要放入密钥。
export const site = {
    lang: "en",
    title: "Homepage",
    description: "Personal homepage and blog",
    meta: [] as Meta[],
    ownerName: "Example",
    ownerFormerName: "",
    ownerEmail: "example@example.com",
    avatar: "/api/getAvatar",
    favicon: "/favicon.png",
    background: "/api/getRandomBackground",
    // 可为横屏或竖屏单独指定图片，留空时使用上面的背景设置。
    backgroundLandscape: "",
    backgroundPortrait: "",
    footer: "",

    navigation: [
        { name: "Home", link: "/" },
        { name: "Blog", link: "/blog" },
        { name: "About", link: "/about" },
        { name: "Friends", link: "/friends" },
        // 未配置线路时不显示。空对象也允许继续读取 v1 的线路设置。
        { type: "line", lines: {} },
    ] as NavItem[],
    links: [] as NavItem[],
    socials: [] as SocialItem[],
    friends: [] as FriendItem[],
    linkExchange: { showButton: true, url: "", label: "Add a link" },
    home: {
        greeting: "Hi, I'm",
        bio: "Notes on my studies, projects, and daily life.",
        actions: [
            { name: "Read My Blog", link: "/blog" },
            { name: "About Me", link: "/about" },
        ] as LinkNavItem[],
        latestLabel: "Latest",
    },
    blog: {
        title: "Blog",
        description: "",
        count: "{count} posts",
        empty: "No posts yet.",
        back: "All posts",
        toc: "On this page",
        updated: "Updated",
        showTags: true,
        showSearch: true,
        search: {
            title: "Search posts",
            recent: "Recent posts",
            count: "Found {count} posts",
            empty: "No matching posts",
            loading: "Loading…",
            retry: "Search unavailable. Retry",
            select: "Select",
            open: "Open",
            close: "Close",
        },
        showCategories: true,
        all: "All",
        archive: "Archive",
        categories: "Categories",
        tags: "Tags",
        categoryCount: "{count} categories",
        tagCount: "{count} tags",
        emptyCategories: "No categories yet.",
        emptyTags: "No tags yet.",
    },
    about: { title: "About Me", subtitle: "", body: "", empty: "No bio has been added yet." },
    friendsPage: { title: "Friends", subtitle: "", empty: "No friends yet." },
    labels: {
        navigation: "Main navigation",
        menu: "Menu",
        home: "Back to home",
        line: "Route",
        notFound: "Page not found",
        unavailable: "Content temporarily unavailable",
    },
};

// 仅服务端使用，通过 NUXT_* 覆盖。
export const services = {
    gravatarUrl: "https://gravatar.com",
    avatarCacheTime: 3600,
    avatarProxy: false,
    imageHosting: false,
    imageLinks: [] as string[],
    imageLinksLandscape: [] as string[],
    imageLinksPortrait: [] as string[],
    aboutAllowHtml: true,
    aboutTrustRemoteHtml: false,
    aboutMarkdownUrl: "",
    aboutCacheTime: 3600,
    apiTimeout: 5000,
};
