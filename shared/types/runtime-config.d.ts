import type { services, site } from "../../site.config";

// Nuxt 根据默认值推断配置，空数组和导航项的可选字段需要显式保留类型。
declare module "nuxt/schema" {
    interface PublicRuntimeConfig {
        navigation: typeof site.navigation;
        links: typeof site.links;
        socials: typeof site.socials;
        friends: typeof site.friends;
        home: typeof site.home;
        meta: typeof site.meta;
    }
    interface RuntimeConfig {
        imageLinks: typeof services.imageLinks;
        imageLinksLandscape: typeof services.imageLinksLandscape;
        imageLinksPortrait: typeof services.imageLinksPortrait;
    }
}
