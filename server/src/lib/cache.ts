
export class LRUCache<K, V> {
    private capacity: number;
    private ttl: number;
    private cache: Map<K, V>;
    private timestamps: Map<K, number>;
    private hits: number = 0;
    private misses: number = 0;
    // Simple LRU implementation
    // We keep track of access times to expire items, and move items to the 'end' of the Map on access
    // because JS Maps preserve insertion order.
    private cleanupInterval: NodeJS.Timeout;

    constructor(capacity: number, ttlSeconds: number = 60) {
        this.capacity = capacity;
        this.ttl = ttlSeconds * 1000;
        this.cache = new Map<K, V>();
        this.timestamps = new Map<K, number>();

        // Cleanup stale data periodically
        this.cleanupInterval = setInterval(() => {
            this.cleanStaleEntries();
        }, 5000);
    }

    public get(key: K): V | undefined {
        if (!this.cache.has(key)) {
            this.misses++;
            return undefined;
        }

        const timestamp = this.timestamps.get(key);
        // Expired?
        if (timestamp && Date.now() - timestamp > this.ttl) {
            this.delete(key);
            this.misses++;
            return undefined;
        }

        // Refresh the item in the Map so it becomes the most recently used
        const value = this.cache.get(key)!;
        this.cache.delete(key);
        this.cache.set(key, value);

        this.hits++;
        return value;
    }

    public set(key: K, value: V): void {
        if (this.cache.has(key)) {
            this.cache.delete(key);
        } else if (this.cache.size >= this.capacity) {
            // Evict oldest (first item in Map)
            const firstKey = this.cache.keys().next().value;
            if (firstKey !== undefined) {
                this.delete(firstKey);
            }
        }

        this.cache.set(key, value);
        this.timestamps.set(key, Date.now());
    }

    public delete(key: K): void {
        this.cache.delete(key);
        this.timestamps.delete(key);
    }

    public clear(): void {
        this.cache.clear();
        this.timestamps.clear();
        this.hits = 0;
        this.misses = 0;
    }

    public getStats() {
        return {
            hits: this.hits,
            misses: this.misses,
            size: this.cache.size,
            capacity: this.capacity,
        };
    }

    private cleanStaleEntries() {
        const now = Date.now();
        for (const [key, timestamp] of this.timestamps.entries()) {
            if (now - timestamp > this.ttl) {
                this.delete(key);
            }
        }
    }

    public stopCleanup() {
        clearInterval(this.cleanupInterval);
    }
}
