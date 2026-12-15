// Passes the site's own paths through to the local WordPress, so stories ask
// it for HTML, and the HTML's stylesheets, fonts and images load, from
// Storybook's own address: no cross-origin requests to allow.
//
// /wp-json, /wp-content and /wp-includes go through as they are. /site/<path>
// fetches any page, for page stories (preview.ts): /site/codex/ironhold/ is
// the site's /codex/ironhold/. Links in pages that name the site's address
// are made relative, so their fonts and images come through here too.
//
// The site is on localhost at WP_PORT, read from .env as compose.yaml does
// (8080 without one); set WORDPRESS_URL if it's somewhere else.

import { readFileSync } from "node:fs";
import { Readable } from "node:stream";
import { parseEnv } from "node:util";

function wpPort() {
  if (process.env.WP_PORT) return process.env.WP_PORT;
  try {
    const env = parseEnv(
      readFileSync(new URL("../.env", import.meta.url), "utf8"),
    );
    return env.WP_PORT || "8080";
  } catch {
    return "8080";
  }
}

const site = new URL(
  process.env.WORDPRESS_URL ?? `http://localhost:${wpPort()}`,
);

// The site's address as it appears in pages: plain, and escaped in JSON.
const addresses = [site.origin, site.origin.replaceAll("/", "\\/")];

// prefix: where the proxied path is served here ("/site" for pages), so
// redirects to the site's pages come back through the proxy.
async function proxy(req, res, path, prefix = "") {
  const body = ["GET", "HEAD"].includes(req.method)
    ? undefined
    : Readable.toWeb(req);
  try {
    const response = await fetch(new URL(path, site), {
      method: req.method,
      headers: { "content-type": req.headers["content-type"] ?? "" },
      body,
      duplex: "half",
      redirect: "manual",
    });
    res.statusCode = response.status;
    for (const name of ["content-type", "cache-control"]) {
      const value = response.headers.get(name);
      if (value) res.setHeader(name, value);
    }
    const location = response.headers.get("location");
    if (location) {
      const target = new URL(location, site);
      res.setHeader(
        "location",
        target.origin === site.origin
          ? prefix + target.pathname + target.search
          : location,
      );
    }
    const type = response.headers.get("content-type") ?? "";
    if (/html|css|javascript|json/.test(type)) {
      let text = await response.text();
      for (const address of addresses) {
        text = text.replaceAll(address, "");
      }
      res.end(text);
    } else {
      res.end(Buffer.from(await response.arrayBuffer()));
    }
  } catch {
    res.statusCode = 502;
    res.setHeader("content-type", "text/html");
    res.end(
      `<p>Couldn't reach WordPress at ${site.origin}. Is it running (<code>docker compose up</code>)? Set WORDPRESS_URL if it's elsewhere.</p>`,
    );
  }
}

export default function middleware(app) {
  for (const path of ["/wp-json", "/wp-content", "/wp-includes"]) {
    app.use(path, (req, res) => proxy(req, res, req.originalUrl));
  }
  app.use("/site", (req, res) =>
    proxy(req, res, req.originalUrl.replace(/^\/site/, "") || "/", "/site"),
  );
}
