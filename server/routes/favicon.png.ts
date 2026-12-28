import { getIconBuffer } from "../util/icon";
import { createCachedBuffer } from "../util/cachedBuffer";

const getIcon = createCachedBuffer("favicon.png", useRuntimeConfig().avatarCacheTime, (time) =>
    getIconBuffer(256, time),
);

export default defineEventHandler(async (event) => send(event, await getIcon(), "image/png"));
