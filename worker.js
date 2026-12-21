const JSON_HEADERS = {
  "Content-Type": "application/json; charset=utf-8",
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
  "Cache-Control": "no-store"
};

function json(data, status = 200) {
  return new Response(JSON.stringify(data), { status, headers: JSON_HEADERS });
}

function getPack(env) {
  const required = [
    "BACKLOOP_CERT",
    "BACKLOOP_CA",
    "BACKLOOP_PRIVATE_KEY",
    "BACKLOOP_ISSUER_CN",
    "BACKLOOP_DOMAIN_CN"
  ];
  if (required.some((name) => typeof env[name] !== "string" || !env[name].trim())) {
    return null;
  }

  const key = env.BACKLOOP_PRIVATE_KEY;
  const midpoint = Math.ceil(key.length / 2);

  return {
    cert: env.BACKLOOP_CERT,
    ca: env.BACKLOOP_CA,
    key1: key.slice(0, midpoint),
    key2: key.slice(midpoint),
    info: {
      issuer: { commonName: env.BACKLOOP_ISSUER_CN },
      domains: { commonName: env.BACKLOOP_DOMAIN_CN }
    }
  };
}

export default {
  async fetch(request, env) {
    const url = new URL(request.url);

    if (request.method === "OPTIONS") {
      return new Response(null, { status: 204, headers: JSON_HEADERS });
    }

    if (request.method !== "GET") {
      return json({ error: "Method not allowed" }, 405);
    }

    if (url.pathname === "/api/status") {
      const pack = getPack(env);
      return json({
        name: "Backloop API",
        status: "online",
        version: "2.2.0",
        purpose: "Feather local HTTPS certificate-pack provider",
        packConfigured: Boolean(pack),
        packEndpoint: "/pack.json",
        message: pack
          ? "The Feather SSL certificate pack is configured."
          : "The API is online, but the Feather SSL certificate pack is not configured."
      });
    }

    if (url.pathname === "/api/certificate-info") {
      const pack = getPack(env);
      return pack
        ? json({
            status: "configured",
            info: pack.info,
            expiresAt: null
          })
        : json({ status: "not-configured", info: null, expiresAt: null }, 503);
    }

    if (url.pathname === "/pack.json") {
      const pack = getPack(env);
      return pack
        ? json(pack)
        : json({
            error: "pack_not_configured",
            message: "Backloop is online, but the Feather SSL certificate pack has not been configured."
          }, 503);
    }

    if (url.pathname === "/") {
      return json({
        name: "Backloop API",
        status: "online",
        purpose: "Feather local HTTPS certificate-pack provider",
        endpoints: ["/api/status", "/api/certificate-info", "/pack.json"]
      });
    }

    return json({ error: "Not found" }, 404);
  }
};
