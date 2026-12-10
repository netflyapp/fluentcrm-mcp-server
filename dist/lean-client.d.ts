/**
 * Signed client for the Blockli plugin's lean routes (BA-28, BA-37).
 *
 * The plugin exposes POST /wp-json/blockli_assistant/v1/lean/* routes that return only
 * what the assistant needs; FluentCRM uses lean/fcrm/rest. Each call is signed with the site secret from the
 * site link and runs as a WordPress user on the site.
 *
 * Canonical message (lines joined with "\n"), HMAC-SHA256 hex, keyed with the site secret:
 *   v1, METHOD, route, tenant, timestamp, nonce, user, sha256 hex of the raw body
 * It must match Blockli_Signed_Request::canonical() in the plugin.
 */
export declare const LEAN_ROUTE_BASE = "/blockli_assistant/v1/lean/";
export interface LeanConfig {
    siteUrl: string;
    tenant: string;
    secret: string;
    user?: string;
}
export declare class LeanError extends Error {
    readonly code: string;
    readonly status: number;
    constructor(message: string, code: string, status: number);
    /** The site's plugin is too old for these routes, or the site isn't linked on its side. */
    get needsPluginUpdate(): boolean;
}
export declare function canonical(method: string, route: string, tenant: string, timestamp: string, nonce: string, user: string, body: string): string;
export declare function signedHeaders(cfg: LeanConfig, route: string, body: string): Record<string, string>;
export declare class LeanClient {
    private readonly cfg;
    private readonly timeoutMs;
    constructor(cfg: LeanConfig, timeoutMs?: number);
    call<T = unknown>(path: string, params?: Record<string, unknown>): Promise<T>;
}
//# sourceMappingURL=lean-client.d.ts.map