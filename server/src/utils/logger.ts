interface LogEntry {
    level: string;
    message: string;
    timestamp: string;
    traceId?: string;
    ticketId?: string;
    [key: string]: any;
}

class Logger {
    private log(level: string, message: string, meta: Record<string, any> = {}): void {
        const entry: LogEntry = {
            level,
            message,
            timestamp: new Date().toISOString(),
            ...meta
        };

        if (process.env.NODE_ENV === 'development') {
            console.log(JSON.stringify(entry, null, 2));
        } else {
            console.log(JSON.stringify(entry));
        }
    }

    info(message: string, meta?: Record<string, any>): void {
        this.log('info', message, meta);
    }

    warn(message: string, meta?: Record<string, any>): void {
        this.log('warn', message, meta);
    }

    error(message: string, error?: Error | any, meta?: Record<string, any>): void {
        const errorMeta = error instanceof Error
            ? { error: { message: error.message, stack: error.stack } }
            : { error };

        this.log('error', message, { ...errorMeta, ...meta });
    }

    debug(message: string, meta?: Record<string, any>): void {
        if (process.env.NODE_ENV === 'development') {
            this.log('debug', message, meta);
        }
    }
}

export const logger = new Logger();