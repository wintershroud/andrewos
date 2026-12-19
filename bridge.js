(() => {
  const native = window.fetch.bind(window);
  const endpoint = "https://andrewos-sync.samuellevans.workers.dev";
  const key = "andrewos.cloudflare.session";
  window.fetch = async (path, init = {}) => {
    if (typeof path !== "string" || !path.startsWith("/api/")) return native(path, init);
    const headers = new Headers(init.headers);
    const session = localStorage.getItem(key);
    if (session) headers.set("x-session", session);
    if (path === "/api/setup") {
      const code = window.prompt("AndrewOS setup code");
      if (!code) return new Response(null, {status:403});
      headers.set("x-setup-key", code.trim());
    }
    const res = await native(endpoint + path, {...init, headers, cache:"no-store", credentials:"omit", redirect:"error"});
    if (res.ok && res.headers.has("x-session")) localStorage.setItem(key, res.headers.get("x-session"));
    if ((res.ok && ["/api/logout","/api/sessions/revoke-all"].includes(path)) ||
        (res.status === 401 && session === localStorage.getItem(key))) localStorage.removeItem(key);
    return res;
  };
})();
