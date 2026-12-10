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
import { createHash, createHmac, randomBytes } from "crypto";
export const LEAN_ROUTE_BASE = "/blockli_assistant/v1/lean/";
export class LeanError extends Error {
    code;
    status;
    constructor(message, code, status) {
        super(message);
        this.code = code;
        this.status = status;
    }
    /** The site's plugin is too old for these routes, or the site isn't linked on its side. */
    get needsPluginUpdate() {
        return (this.code === "rest_no_route" ||
            this.code === "blockli_not_linked" ||
            this.code === "blockli_unsigned");
    }
}
export function canonical(method, route, tenant, timestamp, nonce, user, body) {
    return [
        "v1",
        method.toUpperCase(),
        route,
        tenant,
        timestamp,
        nonce,
        user,
        createHash("sha256").update(body, "utf8").digest("hex"),
    ].join("\n");
}
export function signedHeaders(cfg, route, body) {
    const timestamp = Math.floor(Date.now() / 1000).toString();
    const nonce = randomBytes(16).toString("hex");
    const user = cfg.user ?? "";
    const signature = createHmac("sha256", cfg.secret)
        .update(canonical("POST", route, cfg.tenant, timestamp, nonce, user, body), "utf8")
        .digest("hex");
    return {
        "Content-Type": "application/json",
        Accept: "application/json",
        "X-Blockli-Auth": "v1",
        "X-Blockli-Tenant": cfg.tenant,
        "X-Blockli-Timestamp": timestamp,
        "X-Blockli-Nonce": nonce,
        "X-Blockli-User": user,
        "X-Blockli-Signature": signature,
    };
}
export class LeanClient {
    cfg;
    timeoutMs;
    constructor(cfg, timeoutMs = 30_000) {
        this.cfg = cfg;
        this.timeoutMs = timeoutMs;
    }
    async call(path, params = {}) {
        const route = LEAN_ROUTE_BASE + path.replace(/^\//, "");
        const body = JSON.stringify(params);
        const url = this.cfg.siteUrl.replace(/\/+$/, "") + "/wp-json" + route;
        let res;
        try {
            res = await fetch(url, {
                method: "POST",
                headers: signedHeaders(this.cfg, route, body),
                body,
                signal: AbortSignal.timeout(this.timeoutMs),
            });
        }
        catch (err) {
            throw new LeanError(`Could not reach the site: ${err.message}`, "site_unreachable", 0);
        }
        const text = await res.text();
        let data;
        try {
            data = text ? JSON.parse(text) : null;
        }
        catch {
            // A host that answers with HTML (security page, error page) instead of JSON.
            throw new LeanError(`The site answered with something other than JSON (HTTP ${res.status}).`, res.status === 404 ? "rest_no_route" : "site_bad_response", res.status);
        }
        if (!res.ok) {
            throw new LeanError(data?.message ?? `HTTP ${res.status}`, data?.code ?? "site_error", res.status);
        }
        return data;
    }
}
//# sourceMappingURL=lean-client.js.map