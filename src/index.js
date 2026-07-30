export default {
  async scheduled(event, env, ctx) {
    const url = "https://adbpri.onrender.com";
    try {
      const resp = await fetch(url + "/healthz", { signal: AbortSignal.timeout(15000) });
      console.log(`Ping ${url} -> ${resp.status}`);
    } catch (e) {
      console.log(`Ping ${url} -> FAIL: ${e.message}`);
    }
  },
  async fetch(request) {
    const url = new URL(request.url);
    if (url.pathname === "/") {
      return new Response(JSON.stringify({
        ok: true,
        service: "render-ping",
        target: "https://adbpri.onrender.com",
        schedule: "every 5 minutes"
      }), { headers: { "content-type": "application/json" } });
    }
    if (url.pathname === "/ping") {
      try {
        const resp = await fetch("https://adbpri.onrender.com/healthz", { signal: AbortSignal.timeout(15000) });
        const text = await resp.text();
        return new Response(JSON.stringify({ ok: true, status: resp.status, response: text }), {
          headers: { "content-type": "application/json" }
        });
      } catch (e) {
        return new Response(JSON.stringify({ ok: false, error: e.message }), {
          status: 500, headers: { "content-type": "application/json" }
        });
      }
    }
    return new Response("Not found", { status: 404 });
  }
};
