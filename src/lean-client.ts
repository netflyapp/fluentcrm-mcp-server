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

export interface LeanConfig {
  siteUrl: string;   // e.g. https://example.com (no /wp-json)
  tenant: string;
  secret: string;
  user?: string;     // WordPress user ID acting; empty = the admin who linked the site
}

export class LeanError extends Error {
  constructor(
    message: string,
    public readonly code: string,
    public readonly status: number,
  ) {
    super(message);
  }

  /** The site's plugin is too old for these routes, or the site isn't linked on its side. */
  get needsPluginUpdate(): boolean {
    return (
      this.code === "rest_no_route" ||
      this.code === "blockli_not_linked" ||
      this.code === "blockli_unsigned"
    );
  }
}

export function canonical(
  method: string, route: string, tenant: string, timestamp: string,
  nonce: string, user: string, body: string,
): string {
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

export function signedHeaders(cfg: LeanConfig, route: string, body: string): Record<string, string> {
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
  constructor(private readonly cfg: LeanConfig, private readonly timeoutMs = 30_000) {}

  async call<T = unknown>(path: string, params: Record<string, unknown> = {}): Promise<T> {
    const route = LEAN_ROUTE_BASE + path.replace(/^\//, "");
    const body = JSON.stringify(params);
    const url = this.cfg.siteUrl.replace(/\/+$/, "") + "/wp-json" + route;

    let res: Response;
    try {
      res = await fetch(url, {
        method: "POST",
        headers: signedHeaders(this.cfg, route, body),
        body,
        signal: AbortSignal.timeout(this.timeoutMs),
      });
    } catch (err) {
      throw new LeanError(`Could not reach the site: ${(err as Error).message}`, "site_unreachable", 0);
    }

    const text = await res.text();
    let data: any;
    try {
      data = text ? JSON.parse(text) : null;
    } catch {
      // A host that answers with HTML (security page, error page) instead of JSON.
      throw new LeanError(
        `The site answered with something other than JSON (HTTP ${res.status}).`,
        res.status === 404 ? "rest_no_route" : "site_bad_response",
        res.status,
      );
    }

    if (!res.ok) {
      throw new LeanError(
        data?.message ?? `HTTP ${res.status}`,
        data?.code ?? "site_error",
        res.status,
      );
    }
    return data as T;
  }
}
