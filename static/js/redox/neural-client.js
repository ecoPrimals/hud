// redox/neural-client.js — Client for Rust gaia-hud + biomeOS neuralAPI + petalTongue (<100 lines).
(function () {
  if (window.GaiaNeuralClient) return;
  const Bus = window.GaiaRedoxBus;

  async function fetchJson(url, opts) {
    const ctl = new AbortController();
    const t = setTimeout(() => ctl.abort(), 2200);
    try {
      const r = await fetch(url, Object.assign({ signal: ctl.signal, cache: 'no-store' }, opts || {}));
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } finally {
      clearTimeout(t);
    }
  }

  async function loadVantage(mode) {
    const m = mode || (Bus ? Bus.state.vantage : 'local');
    try {
      const data = await fetchJson('/api/vantage?mode=' + encodeURIComponent(m));
      if (Bus) {
        Bus.state.vantagePayload = data;
        Bus.emit('vantagePayload', data);
      }
      return data;
    } catch (_) {
      const fallback = {
        ok: true,
        engine: 'redox-fallback',
        vantage: m,
        klein: m === 'out',
        headline: m === 'out'
          ? '🔭 VIEW FROM OUT (TRANS · out.nestgate.io → HUD)'
          : (m === 'in' ? '🔬 VIEW FROM IN (CIS · biomeOS + neuralAPI → HUD)' : '🏠 VIEW FROM LOCAL (HERE → HUD)'),
        radius_band: m === 'out' ? 'r > 1.00 → 1.00 Membrane' : (m === 'in' ? 'r = 0.00 → 0.19 Nucleus' : 'r = 1.00 Terra Ground'),
        cross_pole: m === 'out' ? '90°/180° Klein-Inverted' : '0° Upright Plumb',
        biomeos: { family_id: 'gaia-pi', primals_alive: 14, primals_total: 14, capabilities_count: 48, petaltongue_web_8094: true, primals: [] },
        petal_svg: ''
      };
      if (Bus) {
        Bus.state.vantagePayload = fallback;
        Bus.emit('vantagePayload', fallback);
      }
      return fallback;
    }
  }

  async function callRpc(method) {
    try {
      const res = await fetchJson('/api/neural/rpc', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ method: method || 'health.check' })
      });
      if (Bus) { Bus.state.lastRpcResult = { method, res }; Bus.emit('rpcResult', { method, res }); }
      return res;
    } catch (err) {
      const res = { error: String(err) };
      if (Bus) { Bus.state.lastRpcResult = { method, res }; Bus.emit('rpcResult', { method, res }); }
      return res;
    }
  }

  window.GaiaNeuralClient = { loadVantage, callRpc };
})();
