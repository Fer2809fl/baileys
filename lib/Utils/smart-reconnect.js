import { DisconnectReason } from '../Types/index.js';

const RECONNECT_CONFIG = {
    MAX_RETRIES: 15,
    INITIAL_DELAY: 1000,
    MAX_DELAY: 300000,
    BACKOFF_FACTOR: 1.5,
    JITTER_FACTOR: 0.3,
    STABLE_CONNECTION_TIME: 60000,
    RECOVERABLE_REASONS: [
        DisconnectReason.connectionClosed,
        DisconnectReason.connectionLost,
        DisconnectReason.timedOut,
        DisconnectReason.restartRequired,
        DisconnectReason.unavailableService
    ],
    // These codes invalidate the current pairing/session or require user action.
    // 516 is deliberately terminal: repeated pairing attempts can make recovery harder.
    FATAL_REASONS: [
        DisconnectReason.loggedOut,
        DisconnectReason.forbidden,
        DisconnectReason.badSession,
        DisconnectReason.multideviceMismatch,
        DisconnectReason.connectionReplaced,
        405,
        419,
        516
    ]
};

class SmartReconnect {
    constructor(logger, config = {}) {
        this.logger = logger;
        this.config = { ...RECONNECT_CONFIG, ...config };
        this.retryCount = 0;
        this.lastConnectTime = null;
        this.lastDisconnectReason = null;
        this.connectionStable = false;
        this.reconnectTimer = null;
        this.pendingReconnectResolve = null;
        this.stabilityTimer = null;
        this.healthCheckInterval = null;
        this.stats = {
            totalReconnects: 0,
            successfulReconnects: 0,
            failedReconnects: 0,
            lastSuccessfulConnect: null,
            averageDowntime: 0
        };
    }

    calculateDelay() {
        const baseDelay = this.config.INITIAL_DELAY * Math.pow(this.config.BACKOFF_FACTOR, this.retryCount);
        const cappedDelay = Math.min(baseDelay, this.config.MAX_DELAY);
        const jitterFactor = Math.max(0, Math.min(1, this.config.JITTER_FACTOR));
        const jitter = cappedDelay * jitterFactor * (Math.random() - 0.5);
        return Math.max(0, Math.floor(cappedDelay + jitter));
    }

    shouldReconnect(reason, statusCode) {
        const code = Number(statusCode);
        if (this.config.FATAL_REASONS.includes(code)) {
            const message = code === 516
                ? 'WhatsApp rejected device pairing (516). Stop retries and inspect the account/pairing flow.'
                : code === 405
                    ? 'WhatsApp rejected the client/protocol version (405). Refresh the live Web version before reconnecting.'
                    : 'Fatal disconnect reason - session may require user action';
            this.logger?.warn({ reason, statusCode: code }, message);
            return { shouldReconnect: false, reason: message };
        }

        if (this.retryCount >= this.config.MAX_RETRIES) {
            this.logger?.error({ retryCount: this.retryCount }, 'Max retries exceeded');
            return { shouldReconnect: false, reason: 'Max retries exceeded' };
        }

        // 515 is the normal restart-required signal after some pairing/login flows.
        if (code === DisconnectReason.restartRequired) {
            return { shouldReconnect: true, delay: 0 };
        }

        if (this.config.RECOVERABLE_REASONS.includes(code)) {
            return { shouldReconnect: true, delay: this.calculateDelay() };
        }

        // Unknown/transient server responses get a slower retry, bounded by MAX_DELAY.
        return { shouldReconnect: true, delay: Math.min(this.config.MAX_DELAY, this.calculateDelay() * 2) };
    }

    async handleDisconnect(reason, statusCode, reconnectCallback) {
        this.lastDisconnectReason = { reason, statusCode, time: Date.now() };
        this.connectionStable = false;

        const decision = this.shouldReconnect(reason, statusCode);
        if (!decision.shouldReconnect) {
            this.logger?.info({ reason: decision.reason, statusCode }, 'Not attempting reconnection');
            return { reconnecting: false, reason: decision.reason };
        }

        // Avoid stacking timers when WhatsApp emits repeated close events.
        if (this.reconnectTimer) {
            return { reconnecting: true, scheduled: true, pending: true };
        }

        this.retryCount++;
        this.stats.totalReconnects++;
        const delay = decision.delay;
        this.logger?.info({
            attempt: this.retryCount,
            maxRetries: this.config.MAX_RETRIES,
            delay,
            reason,
            statusCode
        }, 'Scheduling reconnection');

        return new Promise(resolve => {
            this.pendingReconnectResolve = resolve;
            this.reconnectTimer = setTimeout(async () => {
                this.reconnectTimer = null;
                this.pendingReconnectResolve = null;
                try {
                    // Starting a socket is not proof that WhatsApp accepted it.
                    // The real success is recorded only after connection.update=open.
                    await reconnectCallback();
                    resolve({ reconnecting: true, started: true, success: true });
                } catch (error) {
                    this.stats.failedReconnects++;
                    this.logger?.error({ error }, 'Reconnection start failed');
                    resolve({ reconnecting: true, started: false, success: false, error });
                }
            }, delay);
        });
    }

    onSuccessfulReconnect() {
        this.cancelPendingReconnect();
        const previousRetries = this.retryCount;
        this.retryCount = 0;
        this.lastConnectTime = Date.now();
        this.connectionStable = false;
        this.stats.successfulReconnects++;
        this.stats.lastSuccessfulConnect = new Date().toISOString();
        if (this.stabilityTimer) clearTimeout(this.stabilityTimer);
        this.logger?.info({ previousRetries }, 'WhatsApp connection opened');

        this.stabilityTimer = setTimeout(() => {
            if (this.lastConnectTime && Date.now() - this.lastConnectTime >= this.config.STABLE_CONNECTION_TIME) {
                this.connectionStable = true;
                this.logger?.debug('Connection marked as stable');
            }
            this.stabilityTimer = null;
        }, this.config.STABLE_CONNECTION_TIME);
        this.stabilityTimer.unref?.();
    }

    cancelPendingReconnect() {
        if (this.reconnectTimer) {
            clearTimeout(this.reconnectTimer);
            this.reconnectTimer = null;
            const resolve = this.pendingReconnectResolve;
            this.pendingReconnectResolve = null;
            resolve?.({ reconnecting: false, cancelled: true });
        }
    }

    reset() {
        this.retryCount = 0;
        this.lastDisconnectReason = null;
        this.cancelPendingReconnect();
    }

    getStats() {
        return {
            ...this.stats,
            currentRetryCount: this.retryCount,
            isStable: this.connectionStable,
            lastDisconnect: this.lastDisconnectReason
        };
    }

    startHealthCheck(pingCallback, interval = 30000) {
        this.stopHealthCheck();
        this.healthCheckInterval = setInterval(async () => {
            try {
                await pingCallback();
                this.logger?.debug('Health check passed');
            } catch (error) {
                this.logger?.warn({ error }, 'Health check failed');
            }
        }, interval);
        this.healthCheckInterval.unref?.();
    }

    stopHealthCheck() {
        if (this.healthCheckInterval) {
            clearInterval(this.healthCheckInterval);
            this.healthCheckInterval = null;
        }
    }

    cleanup() {
        this.cancelPendingReconnect();
        this.stopHealthCheck();
        if (this.stabilityTimer) {
            clearTimeout(this.stabilityTimer);
            this.stabilityTimer = null;
        }
    }
}

function createConnectionHandler(sock, logger, options = {}) {
    const reconnect = new SmartReconnect(logger, options);
    return {
        reconnect,
        async handleConnectionUpdate(update, startSock) {
            const { connection, lastDisconnect, qr } = update;
            if (connection === 'close') {
                const statusCode = lastDisconnect?.error?.output?.statusCode;
                const reason = lastDisconnect?.error?.message || 'Unknown';
                return reconnect.handleDisconnect(reason, statusCode, startSock);
            }
            if (connection === 'open') {
                reconnect.onSuccessfulReconnect();
                return { connected: true };
            }
            if (qr) {
                reconnect.reset();
                return { qr };
            }
            return update;
        },
        getStatus() {
            return {
                stats: reconnect.getStats(),
                isHealthy: reconnect.connectionStable && reconnect.retryCount === 0
            };
        }
    };
}

async function withRetry(fn, options = {}) {
    const { maxRetries = 3, delay = 1000, backoff = 2, onRetry = null } = options;
    let lastError;
    for (let attempt = 0; attempt <= maxRetries; attempt++) {
        try {
            return await fn();
        } catch (error) {
            lastError = error;
            if (attempt === maxRetries) throw error;
            const waitTime = delay * Math.pow(backoff, attempt);
            if (onRetry) onRetry(error, attempt + 1, waitTime);
            await new Promise(resolve => setTimeout(resolve, waitTime));
        }
    }
    throw lastError;
}

export {
    RECONNECT_CONFIG,
    SmartReconnect,
    createConnectionHandler,
    withRetry
};
