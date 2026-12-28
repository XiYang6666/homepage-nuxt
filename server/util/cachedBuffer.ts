type CachedBuffer = { buffer: string; expiresAt: number };

export function createCachedBuffer(key: string, ttl: number, load: (time: number) => Promise<Buffer>) {
    const storage = useStorage();
    let pending: Promise<Buffer> | undefined;

    function refresh() {
        if (pending) return pending;
        pending = load(Date.now())
            .then(async (buffer) => {
                await storage.setItem<CachedBuffer>(key, {
                    buffer: buffer.toString("base64"),
                    expiresAt: Date.now() + ttl * 1000,
                });
                return buffer;
            })
            .finally(() => {
                pending = undefined;
            });
        return pending;
    }

    return async () => {
        if (ttl <= 0) return refresh();
        const cached = await storage.getItem<CachedBuffer>(key);
        if (!cached) return refresh();
        if (cached.expiresAt <= Date.now()) {
            refresh().catch((err) => console.error("Failed to refresh", key, err));
        }
        return Buffer.from(cached.buffer, "base64");
    };
}
