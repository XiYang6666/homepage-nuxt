import { readdir } from "node:fs/promises";
import { randomInt } from "node:crypto";
import { dirname, resolve } from "node:path";

// 生产环境的 public 与 server 目录同级，启动目录可以在构建产物之外。
const backgroundsDir =
    import.meta.dev || !process.argv[1]
        ? resolve("public/backgrounds")
        : resolve(dirname(process.argv[1]), "../public/backgrounds");

export default defineEventHandler(async (event) => {
    const config = useRuntimeConfig(event);
    const portrait = getQuery(event).orientation === "portrait";
    const landscapeImages = { folder: "pc", links: config.imageLinksLandscape };
    const portraitImages = { folder: "mobile", links: config.imageLinksPortrait };
    const sharedImages = { folder: "", links: config.imageLinks };
    const groups = portrait
        ? [portraitImages, sharedImages, landscapeImages]
        : [landscapeImages, sharedImages, portraitImages];

    for (const { folder, links } of groups) {
        const images = config.imageHosting ? links.filter(Boolean) : await localImages(folder);
        if (images.length) return sendRedirect(event, images[randomInt(images.length)]!);
    }

    throw createError({ statusCode: 404, statusMessage: "No background image available" });
});

async function localImages(folder: string): Promise<string[]> {
    try {
        const files = await readdir(resolve(backgroundsDir, folder), { withFileTypes: true });
        const prefix = folder ? `/backgrounds/${folder}/` : "/backgrounds/";
        return files
            .filter((file) => file.isFile() && /\.(avif|gif|jpe?g|png|svg|webp)$/i.test(file.name))
            .map((file) => prefix + encodeURIComponent(file.name));
    } catch (error) {
        if ((error as NodeJS.ErrnoException).code === "ENOENT") return [];
        throw error;
    }
}
