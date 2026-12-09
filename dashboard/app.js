(() => {
  const data = window.BOARD_DATA || {};
  const allRows = Array.isArray(data.rows) ? data.rows : [];
  const rowsEl = document.querySelector('#rows');
  const search = document.querySelector('#search');
  const category = document.querySelector('#category');
  const sort = document.querySelector('#sort');
  const watchToggle = document.querySelector('#watch-toggle');
  const modal = document.querySelector('#detail');
  let watchOnly = false;
  const fmt = n => '$' + Math.round(n || 0).toLocaleString('en-US');
  document.querySelector('#asof').textContent = `SNAPSHOT · ${data.as_of || 'DATE UNAVAILABLE'}`;
  document.querySelector('#count').textContent = allRows.length.toLocaleString();
  document.querySelector('#watch-count').textContent = allRows.filter(r => r.details?.watchlist).length;
  document.querySelector('#floor').textContent = fmt(data.floor_usd);
  [...new Set(allRows.map(r => r.details?.category).filter(Boolean))].sort().forEach(c => {
    const option = document.createElement('option'); option.value = c; option.textContent = c; category.append(option);
  });
  function showDetail(row) {
    const d = row.details || {};
    const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    const scores = [['TVL',fmt(d.tvl_usd)],['Category multiple',`${Number(d.category_multiple).toFixed(2)}×`],['Momentum',`${Number(d.momentum_factor).toFixed(3)}×`],['Maturity',`${Number(d.maturity_factor).toFixed(3)}×`],['Chain breadth',`${Number(d.breadth_factor).toFixed(3)}×`],['Scale taper',`${Number(d.scale_taper).toFixed(3)}×`]];
    document.querySelector('#detail-content').innerHTML = `<div class="detail-head"><h2>${esc(row.name)}</h2><p>${esc(row.slug)} · ${esc(d.category || 'Unclassified')} · ${esc((d.chains || []).join(', ') || 'Chain not listed')}</p><div class="detail-value">${fmt(row.implied_value_usd)} <small>IMPLIED VALUE</small></div><p>Rank #${row.rank} · ${d.age_days === null ? 'Age unavailable' : `${d.age_days} days since listing`} · ${d.watchlist ? 'On watchlist' : 'Outside watchlist'}</p></div><p class="detail-copy">Model components are shown for transparency. This is a directional estimate from a static snapshot, not a market price.</p><div class="score-grid">${scores.map(s => `<div class="score"><span>${s[0].toUpperCase()}</span><b>${s[1]}</b></div>`).join('')}</div><h3>Measured activity plan</h3><ol class="detail-list">${(row.farm_steps || []).map(x => `<li>${esc(x)}</li>`).join('')}</ol>`;
    modal.showModal();
  }
  function render() {
    const q = search.value.trim().toLowerCase();
    let filtered = allRows.filter(r => (!q || `${r.name} ${r.slug}`.toLowerCase().includes(q)) && (!category.value || r.details?.category === category.value) && (!watchOnly || r.details?.watchlist));
    const key = sort.value;
    if (key === 'tvl') filtered.sort((a,b) => (b.details?.tvl_usd || 0) - (a.details?.tvl_usd || 0));
    if (key === 'change') filtered.sort((a,b) => (b.details?.change_7d ?? -Infinity) - (a.details?.change_7d ?? -Infinity));
    if (key === 'name') filtered.sort((a,b) => a.name.localeCompare(b.name));
    rowsEl.replaceChildren();
    for (const r of filtered) {
      const d = r.details || {};
      const tr = document.createElement('tr');
      const change = d.change_7d;
      const sign = change > 0 ? '+' : '';
      const chains = (d.chains || []).slice(0,3).join(' · ') || 'Network unavailable';
      tr.innerHTML = `<td><div class="protocol"><span class="rank">#${String(r.rank).padStart(3,'0')}</span><span class="token-dot">${r.name.slice(0,1).toUpperCase()}</span><span><span class="name"></span><span class="slug"></span></span></div></td><td><span class="category"></span><div class="chains"></div></td><td class="metric">${fmt(d.tvl_usd)}</td><td class="metric change ${change == null ? 'na' : change >= 0 ? 'up' : 'down'}">${change == null ? '—' : `${sign}${Number(change).toFixed(1)}%`}</td><td class="value">${fmt(r.implied_value_usd)}</td><td><button class="details-button" aria-label="Open protocol details">↗</button></td>`;
      tr.querySelector('.name').textContent = r.name;
      tr.querySelector('.slug').textContent = r.slug;
      tr.querySelector('.category').textContent = d.category || 'Unclassified';
      tr.querySelector('.chains').textContent = chains;
      const icon = document.createElement('span'); icon.className = `watch ${d.watchlist ? 'yes' : ''}`; icon.textContent = d.watchlist ? '◉' : '○'; icon.title = d.watchlist ? 'On snapshot watchlist' : 'Not on snapshot watchlist';
      tr.querySelector('.protocol').append(icon);
      tr.querySelector('.details-button').addEventListener('click', () => showDetail(r));
      tr.addEventListener('dblclick', () => showDetail(r));
      rowsEl.append(tr);
    }
    document.querySelector('#result-count').textContent = `${filtered.length} OF ${allRows.length} PROTOCOLS`;
    document.querySelector('#empty').hidden = filtered.length > 0;
  }
  [search,category,sort].forEach(el => el.addEventListener('input', render));
  watchToggle.addEventListener('click', () => { watchOnly = !watchOnly; watchToggle.classList.toggle('active',watchOnly); document.querySelector('#watch-state').textContent = watchOnly ? 'ON' : 'OFF'; render(); });
  render();
})();
