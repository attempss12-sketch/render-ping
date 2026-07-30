const TARGETS = [
  "https://adbpri.onrender.com",
  "https://adbpri-g1w5.onrender.com"
];

async function ping(url) {
  try {
    const resp = await fetch(url + "/healthz", { signal: AbortSignal.timeout(15000) });
    console.log(`Ping ${url} -> ${resp.status}`);
    return { url, ok: true, status: resp.status };
  } catch (e) {
    console.log(`Ping ${url} -> FAIL: ${e.message}`);
    return { url, ok: false, error: e.message };
  }
}

export default {
  async scheduled(event, env, ctx) {
    await Promise.all(TARGETS.map(ping));
  },
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      return new Response(JSON.stringify({
        ok: true,
        service: "render-ping",
        targets: TARGETS,
        schedule: "every 5 minutes"
      }), { headers: { "content-type": "application/json" } });
    }
    if (url.pathname === "/ping") {
      const results = await Promise.all(TARGETS.map(ping));
      return new Response(JSON.stringify(results), {
        headers: { "content-type": "application/json" }
      });
    }
    return new Response("Not found", { status: 404 });
  }
};
