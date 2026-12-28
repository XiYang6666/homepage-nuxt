import { createCachedBuffer } from "../util/cachedBuffer";
import { getAvatarBuffer, getAvatarUrl } from "../util/avatar";

const config = useRuntimeConfig();
const DEFAULT_SIZE = 128;
const cachedSizes = new Map(
    [64, 128, 256, 512].map((size) => [
        size,
        createCachedBuffer("avatar-" + size, config.avatarCacheTime, (time) => getAvatarBuffer(size, time)),
    ]),
);

function getRedirTime() {
    const interval = config.avatarCacheTime * 1000;
    const now = Date.now();

    if (interval <= 0) return now;
    return Math.floor(now / interval) * interval;
}

export default defineEventHandler(async (event) => {
    const { s, r } = getQuery(event);

    if (s !== undefined && (typeof s !== "string" || !/^\d{2,4}$/.test(s) || Number(s) < 16 || Number(s) > 2048)) {
        throw createError({ statusCode: 400, statusMessage: "Invalid avatar size" });
    }
    const size = s === undefined ? undefined : Number(s);
    const forceRedirect = r === "true";

    if (forceRedirect) {
        const didHandleCors = handleCors(event, {
            origin: "*",
            methods: ["GET", "HEAD", "OPTIONS"],
            preflight: { statusCode: 204 },
        });
        if (didHandleCors) return;
    }

    // 开启 redirect 或未启用代理时,一律重定向
    if (forceRedirect || !config.avatarProxy) return sendRedirect(event, getAvatarUrl(size, getRedirTime()).toString());
    const cached = cachedSizes.get(size ?? DEFAULT_SIZE);
    const buffer = cached ? await cached() : await getAvatarBuffer(size, Date.now());
    return send(event, buffer, "image/png");
});
