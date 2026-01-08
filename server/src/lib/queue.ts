
type Task<T = any> = (data: T) => Promise<void>;

interface Job<T> {
    id: string;
    data: T;
    task: Task<T>;
}

export class JobQueue {
    private queue: Job<any>[] = [];
    private processing = false;
    private concurrency: number;
    private activeWorkers = 0;

    constructor(concurrency: number = 1) {
        this.concurrency = concurrency;
    }

    public add<T>(data: T, task: Task<T>) {
        const id = Math.random().toString(36).substring(7);
        this.queue.push({ id, data, task });
        this.process();
        return id;
    }

    private async process() {
        // Can't process if we're full or paused
        if (this.processing && this.activeWorkers >= this.concurrency) return;

        // Keep picking up jobs while we have capacity
        while (this.queue.length > 0 && this.activeWorkers < this.concurrency) {
            const job = this.queue.shift();
            if (!job) break;

            this.activeWorkers++;
            this.processing = true;

            // Use setImmediate to avoid blocking the event loop
            setImmediate(async () => {
                try {
                    // console.log(`[Queue] Processing ${job.id}`);
                    await job.task(job.data);
                } catch (err) {
                    console.error(`[Queue] Job ${job.id} failed`, err);
                } finally {
                    this.activeWorkers--;

                    // If we're drained, mark as idle, otherwise keep going
                    if (this.queue.length === 0 && this.activeWorkers === 0) {
                        this.processing = false;
                    } else {
                        this.process();
                    }
                }
            });
        }
    }

    public getStats() {
        return {
            queueLength: this.queue.length,
            activeWorkers: this.activeWorkers
        }
    }
}

export const defaultQueue = new JobQueue(2); // Concurrency 2
