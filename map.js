// Create the map
const map = L.map('map', { worldCopyJump: true }).setView([20, 0], 2);

// Basemap
L.tileLayer('https://{s}.basemaps.cartocdn.com/light_all/{z}/{x}/{y}{r}.png', {
  attribution: '&copy; OpenStreetMap contributors &copy; CARTO',
  subdomains: 'abcd',
  maxZoom: 20
}).addTo(map);

// Load drawing locations
fetch('./data.json')
  .then(r => {
    if (!r.ok) throw new Error(`Failed to load data.json (${r.status})`);
    return r.json();
  })
  .then(items => {
    const bounds = [];

    items.forEach(item => {
      if (typeof item.lat !== 'number' || typeof item.lng !== 'number') return;

      const title = item.title ?? 'Untitled';
      const locationLine = [item.city, item.country].filter(Boolean).join(', ');

      const popupHtml = `
        <div>
          <div class="popup-title">${escapeHtml(title)}</div>
          ${locationLine ? `<div class="popup-sub">${escapeHtml(locationLine)}</div>` : ''}
          ${item.image ? `<img class="popup-img" src="${escapeAttr(item.image)}" alt="${escapeAttr(title)}" />` : ''}
          ${item.etsy ? `<a class="popup-link" href="${escapeAttr(item.etsy)}" target="_blank" rel="noopener">View on Etsy</a>` : ''}
        </div>
      `;

      L.marker([item.lat, item.lng])
        .addTo(map)
        .bindPopup(popupHtml);

      bounds.push([item.lat, item.lng]);
    });

    if (bounds.length > 0) {
      map.fitBounds(bounds, { padding: [30, 30] });
    }
  })
  .catch(err => {
    console.error(err);
    alert('Could not load data.json. Check console for details.');
  });

// --- helpers ---
function escapeHtml(str) {
  return String(str)
    .replaceAll('&', '&amp;')
    .replaceAll('<', '&lt;')
    .replaceAll('>', '&gt;')
    .replaceAll('"', '&quot;')
    .replaceAll("'", '&#039;');
}

function escapeAttr(str) {
  return escapeHtml(str);
}
