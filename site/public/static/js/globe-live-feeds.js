// globe-live-feeds.js — LIVE WEATHER · USGS QUAKES · GOLGI DISTANCE MATRIX
// Extracted from gaia-globe-core.js (size law). <200L
(function () {
  'use strict';
  if (!window.G && !window.PINS) {
    // Allow early load; PINS may arrive with core
  }

  window.liveWeather = null;
  function fetchLiveWeather() {
    fetch('https://api.open-meteo.com/v1/forecast?latitude=42.37&longitude=-83.00&current=temperature_2m,wind_speed_10m,weather_code,cloud_cover,precipitation&timezone=America/Detroit')
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (w) { if (w && w.current) window.liveWeather = w.current; })
      .catch(function () {});
  }
  fetchLiveWeather();
  setInterval(fetchLiveWeather, 300000);

  window.liveQuakes = null;
  fetch('https://earthquake.usgs.gov/earthquakes/feed/v1.0/summary/2.5_hour.geojson')
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (eq) {
      if (!eq || !eq.features) return;
      window.liveQuakes = eq;
      var pins = window.PINS;
      if (!pins) return;
      eq.features.forEach(function (f, i) {
        if (i >= 5) return;
        var coords = f.geometry.coordinates;
        var mag = f.properties.mag;
        var place = f.properties.place || 'unknown';
        pins.push({
          id: 'quake-' + i,
          name: 'M' + mag.toFixed(1) + ' · ' + place.slice(0, 25),
          icon: '🌋',
          lat: coords[1],
          lon: coords[0],
          color: mag >= 5 ? '#f85149' : mag >= 3 ? '#d29922' : '#6e7681',
          sub: mag.toFixed(1) + ' · ' + new Date(f.properties.time).toLocaleTimeString(),
          href: f.properties.url || '#',
          face: 'outside',
          tense: 'now',
          voxel: 'solar',
          source: 'quake'
        });
      });
    })
    .catch(function () {});

  var golgiDistanceMatrix = {};
  var GOLGI_ENDPOINTS = [
    { id: 'US', url: 'https://primals.eco', name: 'golgi-us' },
    { id: 'DE', url: 'https://golgi-de.primals.eco', name: 'golgi-de' },
    { id: 'IN', url: 'https://golgi-in.primals.eco', name: 'golgi-in' },
    { id: 'JP', url: 'https://golgi-jp.primals.eco', name: 'golgi-jp' }
  ];

  function probeGolgiDistances() {
    GOLGI_ENDPOINTS.forEach(function (ep) {
      var t0 = performance.now();
      fetch(ep.url, { method: 'HEAD', mode: 'no-cors', cache: 'no-store' })
        .then(function () {
          var rtt = Math.round(performance.now() - t0);
          if (!golgiDistanceMatrix[ep.id]) golgiDistanceMatrix[ep.id] = { samples: [], avg: 0 };
          var gd = golgiDistanceMatrix[ep.id];
          gd.samples.push(rtt);
          if (gd.samples.length > 10) gd.samples.shift();
          gd.avg = Math.round(gd.samples.reduce(function (a, b) { return a + b; }, 0) / gd.samples.length);
          gd.last = rtt;
          gd.ts = Date.now();
        })
        .catch(function () {
          if (!golgiDistanceMatrix[ep.id]) golgiDistanceMatrix[ep.id] = { samples: [], avg: 999 };
          golgiDistanceMatrix[ep.id].last = 999;
          golgiDistanceMatrix[ep.id].ts = Date.now();
        });
    });
  }
  probeGolgiDistances();
  setInterval(probeGolgiDistances, 60000);
  window.GAIA_GOLGI_DISTANCES = golgiDistanceMatrix;
})();
