/**
 * VK Long Poll API
 * ================
 *
 * Real-time updates from VK using Long Polling.
 * This is the User Long Poll API, not the Bot Long Poll API.
 *
 * Events documentation:
 * https://dev.vk.com/api/user-long-poll/getting-started
 */

import { getLongPollServer } from "./messages";
import type { VKLongPollServer, VKLongPollUpdate } from "./types";

export type LongPollEventType =
  | "message_new"
  | "message_edit"
  | "message_read_incoming"
  | "message_read_outgoing"
  | "user_online"
  | "user_offline"
  | "typing"
  | "unread_count"
  | "unknown";

export interface LongPollEvent {
  type: LongPollEventType;
  data: Record<string, unknown>;
  raw: VKLongPollUpdate;
}

export type LongPollEventHandler = (event: LongPollEvent) => void;

export interface LongPollOptions {
  /** Long Poll mode (default: 2 + 8 + 32 + 64 + 128 = 234) */
  mode?: number;
  /** Wait time in seconds (max 90) */
  wait?: number;
  /** LP version (default: 3) */
  version?: number;
  /** Auto-reconnect on disconnect */
  autoReconnect?: boolean;
  /** Reconnect delay in ms */
  reconnectDelay?: number;
}

/**
 * VK Long Poll client for real-time updates
 */
export class VKLongPoll {
  private server: VKLongPollServer | null = null;
  private isRunning = false;
  private abortController: AbortController | null = null;
  private handlers: Map<LongPollEventType | "all", Set<LongPollEventHandler>> = new Map();
  private options: Required<LongPollOptions>;
  private reconnectAttempts = 0;
  private maxReconnectAttempts = 10;

  constructor(options: LongPollOptions = {}) {
    this.options = {
      // Mode flags:
      // 2 - return attachments
      // 8 - return extended events
      // 32 - return pts
      // 64 - return random_id in events
      // 128 - return friend online platform
      mode: options.mode ?? 234,
      wait: options.wait ?? 25,
      version: options.version ?? 3,
      autoReconnect: options.autoReconnect ?? true,
      reconnectDelay: options.reconnectDelay ?? 1000,
    };
  }

  /**
   * Start Long Poll connection
   */
  async start(): Promise<void> {
    if (this.isRunning) {
      console.warn("Long Poll is already running");
      return;
    }

    this.isRunning = true;
    this.reconnectAttempts = 0;
    await this.connect();
  }

  /**
   * Stop Long Poll connection
   */
  stop(): void {
    this.isRunning = false;
    this.abortController?.abort();
    this.abortController = null;
    this.server = null;
  }

  /**
   * Subscribe to events
   */
  on(event: LongPollEventType | "all", handler: LongPollEventHandler): () => void {
    if (!this.handlers.has(event)) {
      this.handlers.set(event, new Set());
    }
    this.handlers.get(event)!.add(handler);

    // Return unsubscribe function
    return () => {
      this.handlers.get(event)?.delete(handler);
    };
  }

  /**
   * Subscribe to all events
   */
  onAll(handler: LongPollEventHandler): () => void {
    return this.on("all", handler);
  }

  /**
   * Check if Long Poll is running
   */
  get running(): boolean {
    return this.isRunning;
  }

  private async connect(): Promise<void> {
    try {
      // Get Long Poll server info
      this.server = await getLongPollServer({ lpVersion: this.options.version });
      this.reconnectAttempts = 0;

      // Start polling
      await this.poll();
    } catch (error) {
      console.error("Failed to connect to Long Poll:", error);
      await this.handleDisconnect();
    }
  }

  private async poll(): Promise<void> {
    if (!this.isRunning || !this.server) return;

    this.abortController = new AbortController();

    try {
      const url = new URL(`https://${this.server.server}`);
      url.searchParams.set("act", "a_check");
      url.searchParams.set("key", this.server.key);
      url.searchParams.set("ts", String(this.server.ts));
      url.searchParams.set("wait", String(this.options.wait));
      url.searchParams.set("mode", String(this.options.mode));
      url.searchParams.set("version", String(this.options.version));

      const response = await fetch(url.toString(), {
        signal: this.abortController.signal,
      });

      const data = await response.json();

      // Handle response
      if (data.failed) {
        await this.handleFailed(data.failed, data.ts);
        return;
      }

      // Update ts for next request
      this.server.ts = data.ts;

      // Process events
      if (data.updates && Array.isArray(data.updates)) {
        for (const update of data.updates) {
          this.processUpdate(update);
        }
      }

      // Continue polling
      if (this.isRunning) {
        // Use setTimeout to avoid stack overflow on continuous polling
        setTimeout(() => this.poll(), 0);
      }
    } catch (error) {
      if (error instanceof Error && error.name === "AbortError") {
        // Polling was stopped intentionally
        return;
      }
      console.error("Long Poll error:", error);
      await this.handleDisconnect();
    }
  }

  private async handleFailed(code: number, ts?: number): Promise<void> {
    switch (code) {
      case 1:
        // History outdated, update ts
        if (ts && this.server) {
          this.server.ts = ts;
        }
        break;
      case 2:
        // Key expired, get new key
        await this.connect();
        return;
      case 3:
        // User info lost, get new server
        await this.connect();
        return;
      case 4:
        // Invalid version
        console.error("Long Poll: Invalid version");
        this.stop();
        return;
    }

    // Continue polling
    if (this.isRunning) {
      setTimeout(() => this.poll(), 0);
    }
  }

  private async handleDisconnect(): Promise<void> {
    if (!this.isRunning || !this.options.autoReconnect) return;

    this.reconnectAttempts++;

    if (this.reconnectAttempts > this.maxReconnectAttempts) {
      console.error("Long Poll: Max reconnect attempts reached");
      this.stop();
      return;
    }

    // Exponential backoff
    const delay = this.options.reconnectDelay * Math.pow(2, this.reconnectAttempts - 1);
    console.log(`Long Poll: Reconnecting in ${delay}ms (attempt ${this.reconnectAttempts})`);

    await new Promise((resolve) => setTimeout(resolve, delay));

    if (this.isRunning) {
      await this.connect();
    }
  }

  private processUpdate(update: unknown[]): void {
    if (!Array.isArray(update) || update.length === 0) return;

    const eventCode = update[0] as number;
    const event = this.parseEvent(eventCode, update);

    if (event) {
      this.emit(event);
    }
  }

  private parseEvent(code: number, data: unknown[]): LongPollEvent | null {
    switch (code) {
      case 4:
        // New message
        return {
          type: "message_new",
          data: {
            message_id: data[1],
            flags: data[2],
            peer_id: data[3],
            timestamp: data[4],
            text: data[5],
            extra: data[6] || {},
            attachments: data[7] || {},
            random_id: data[8],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 5:
        // Message edited
        return {
          type: "message_edit",
          data: {
            message_id: data[1],
            flags: data[2],
            peer_id: data[3],
            timestamp: data[4],
            text: data[5],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 6:
        // Incoming messages read
        return {
          type: "message_read_incoming",
          data: {
            peer_id: data[1],
            local_id: data[2],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 7:
        // Outgoing messages read
        return {
          type: "message_read_outgoing",
          data: {
            peer_id: data[1],
            local_id: data[2],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 8:
        // User online
        return {
          type: "user_online",
          data: {
            user_id: -Number(data[1]), // VK returns negative user_id
            platform: data[2],
            timestamp: data[3],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 9:
        // User offline
        return {
          type: "user_offline",
          data: {
            user_id: -Number(data[1]), // VK returns negative user_id
            flags: data[2], // 0 - left site, 1 - offline by timeout
            timestamp: data[3],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 63:
        // Typing in chat
        return {
          type: "typing",
          data: {
            peer_id: data[1],
            from_ids: data[2],
            total_count: data[3],
            timestamp: data[4],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      case 80:
        // Unread messages count changed
        return {
          type: "unread_count",
          data: {
            count: data[1],
          },
          raw: data as unknown as VKLongPollUpdate,
        };

      default:
        // Unknown event
        return {
          type: "unknown",
          data: { code, raw: data },
          raw: data as unknown as VKLongPollUpdate,
        };
    }
  }

  private emit(event: LongPollEvent): void {
    // Emit to specific handlers
    const handlers = this.handlers.get(event.type);
    if (handlers) {
      handlers.forEach((handler) => {
        try {
          handler(event);
        } catch (error) {
          console.error("Long Poll handler error:", error);
        }
      });
    }

    // Emit to "all" handlers
    const allHandlers = this.handlers.get("all");
    if (allHandlers) {
      allHandlers.forEach((handler) => {
        try {
          handler(event);
        } catch (error) {
          console.error("Long Poll handler error:", error);
        }
      });
    }
  }
}

// ==========================================
// Message flags
// ==========================================

export const MESSAGE_FLAGS = {
  UNREAD: 1,
  OUTBOX: 2,
  REPLIED: 4,
  IMPORTANT: 8,
  CHAT: 16,
  FRIENDS: 32,
  SPAM: 64,
  DELETED: 128,
  FIXED: 256,
  MEDIA: 512,
  HIDDEN: 65536,
  DELETE_FOR_ALL: 131072,
  NOT_DELIVERED: 262144,
} as const;

/**
 * Check if message has specific flag
 */
export function hasMessageFlag(flags: number, flag: number): boolean {
  return (flags & flag) !== 0;
}

/**
 * Parse message flags
 */
export function parseMessageFlags(flags: number): {
  unread: boolean;
  outbox: boolean;
  replied: boolean;
  important: boolean;
  chat: boolean;
  friends: boolean;
  spam: boolean;
  deleted: boolean;
  fixed: boolean;
  media: boolean;
  hidden: boolean;
  deleteForAll: boolean;
  notDelivered: boolean;
} {
  return {
    unread: hasMessageFlag(flags, MESSAGE_FLAGS.UNREAD),
    outbox: hasMessageFlag(flags, MESSAGE_FLAGS.OUTBOX),
    replied: hasMessageFlag(flags, MESSAGE_FLAGS.REPLIED),
    important: hasMessageFlag(flags, MESSAGE_FLAGS.IMPORTANT),
    chat: hasMessageFlag(flags, MESSAGE_FLAGS.CHAT),
    friends: hasMessageFlag(flags, MESSAGE_FLAGS.FRIENDS),
    spam: hasMessageFlag(flags, MESSAGE_FLAGS.SPAM),
    deleted: hasMessageFlag(flags, MESSAGE_FLAGS.DELETED),
    fixed: hasMessageFlag(flags, MESSAGE_FLAGS.FIXED),
    media: hasMessageFlag(flags, MESSAGE_FLAGS.MEDIA),
    hidden: hasMessageFlag(flags, MESSAGE_FLAGS.HIDDEN),
    deleteForAll: hasMessageFlag(flags, MESSAGE_FLAGS.DELETE_FOR_ALL),
    notDelivered: hasMessageFlag(flags, MESSAGE_FLAGS.NOT_DELIVERED),
  };
}

// ==========================================
// Platform constants
// ==========================================

export const PLATFORMS = {
  1: "mobile",
  2: "iphone",
  3: "ipad",
  4: "android",
  5: "wphone",
  6: "windows",
  7: "web",
} as const;

/**
 * Get platform name by ID
 */
export function getPlatformName(platformId: number): string {
  return PLATFORMS[platformId as keyof typeof PLATFORMS] || "unknown";
}

// ==========================================
// Singleton instance
// ==========================================

let longPollInstance: VKLongPoll | null = null;

/**
 * Get or create Long Poll instance
 */
export function getLongPoll(options?: LongPollOptions): VKLongPoll {
  if (!longPollInstance) {
    longPollInstance = new VKLongPoll(options);
  }
  return longPollInstance;
}

/**
 * Destroy Long Poll instance
 */
export function destroyLongPoll(): void {
  if (longPollInstance) {
    longPollInstance.stop();
    longPollInstance = null;
  }
}
