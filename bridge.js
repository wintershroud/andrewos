(() => {
  const native = window.fetch.bind(window);
  const endpoint = 'https://rvfvqtnrdpuzfzvgdvqa.supabase.co/functions/v1/andrewos';
  const key = 'andrewos.session';
  window.fetch = async (path, init = {}) => {
    if (typeof path !== 'string' || !path.startsWith('/api/')) return native(path, init);
    const session = localStorage.getItem(key);
    if (path === '/api/sessions' && !session) return new Response(null, {status:401});
    if (path === '/api/setup' && !localStorage.getItem('andrewos.claim')) {
      alert('Finish initial setup in the browser used to deploy AndrewOS.');
      return new Response(null, {status:403});
    }
    const headers = {'content-type':'application/json'};
    if (session) headers['x-session'] = session;
    if (path === '/api/setup') headers['x-claim'] = localStorage.getItem('andrewos.claim');
    const res = await native(endpoint + path, {...init, headers, cache:'no-store', credentials:'omit', redirect:'error'});
    if (res.ok && ['/api/login','/api/setup','/api/password'].includes(path)) {
      const result = await res.clone().json();
      if (result.session) localStorage.setItem(key,result.session);
      localStorage.removeItem('andrewos.claim');
    }
    if ((res.ok && ['/api/logout','/api/sessions/revoke-all'].includes(path)) ||
        (res.status === 401 && path === '/api/sessions' && session === localStorage.getItem(key))) localStorage.removeItem(key);
    return res;
  };
})();