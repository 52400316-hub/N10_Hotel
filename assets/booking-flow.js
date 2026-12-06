(() => {
  if (document.body.dataset.page !== 'booking-new') return;
  const api = '../backend/api/';
  const root = document.querySelector('.wrap') || document.querySelector('#app');
  const params = new URLSearchParams(location.search);
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + ' VND';
  async function request(path, options = {}) {
    const response = await fetch(api + path, { credentials: 'same-origin', ...options, headers: { 'Content-Type': 'application/json', ...(options.headers || {}) } });
    const data = await response.json();
    if (!response.ok) throw new Error(data.error || 'Không thể xử lý yêu cầu.');
    return data;
  }
  root.innerHTML = `<div class="pagehead"><div><h1>T\u1ea1o \u0111\u1eb7t ph\u00f2ng</h1><div class="mute">B\u01b0\u1edbc 2/3 \u00b7 Nh\u1eadp th\u00f4ng tin v\u00e0 x\u00e1c nh\u1eadn</div></div></div>
    <div class="grid g3 mt"><div class="card">1. Ch\u1ecdn ph\u00f2ng</div><div class="card"><b>2. Th\u00f4ng tin</b></div><div class="card">3. X\u00e1c nh\u1eadn</div></div>
    <div class="grid split mt"><section class="card"><h2>Th\u00f4ng tin \u0111\u1eb7t ph\u00f2ng</h2><form data-live-booking>
    <div class="grid g2"><div class="f"><label>Ng\u00e0y nh\u1eadn ph\u00f2ng</label><input name="check_in_date" type="date" required></div><div class="f"><label>Ng\u00e0y tr\u1ea3 ph\u00f2ng</label><input name="check_out_date" type="date" required></div>
    <div class="f"><label>Lo\u1ea1i ph\u00f2ng</label><select name="room_type_id" data-room-type required></select></div><div class="f"><label>S\u1ed1 kh\u00e1ch</label><input name="guest_count" type="number" min="1" max="20" value="1" required></div>
    <div class="f"><label>S\u1ed1 ph\u00f2ng</label><input name="room_count" type="number" min="1" max="10" value="1" required></div><div class="f"><label>H\u1ecd t\u00ean ng\u01b0\u1eddi nh\u1eadn ph\u00f2ng</label><input name="guest_full_name" type="text" readonly></div><div class="f"><label>S\u1ed1 đi\u1ec7n tho\u1ea1i</label><input name="guest_phone" type="tel" readonly></div></div>
    <div class="f"><label>Y\u00eau c\u1ea7u \u0111\u1eb7c bi\u1ec7t</label><textarea name="special_requests" rows="3" placeholder="Kh\u00f4ng b\u1eaft bu\u1ed9c"></textarea></div>
    <div class="notice n-info" data-results hidden></div><div class="notice mt" data-message hidden></div>
    <button class="btn ghost" type="button" data-find>T\u00ecm ph\u00f2ng tr\u1ed1ng</button> <button class="btn" type="submit" data-confirm>X\u00e1c nh\u1eadn \u0111\u1eb7t ph\u00f2ng</button></form></section>
    <aside><section class="card" style="text-align:center"><div class="small mute">Th\u1eddi gian ho\u00e0n t\u1ea5t \u0111\u1eb7t ph\u00f2ng</div><div data-timer style="font-size:32px;font-weight:700;color:#ff8585">05:00</div><div class="small mute">Vui l\u00f2ng ho\u00e0n t\u1ea5t tr\u01b0\u1edbc khi h\u1ebft gi\u1edd.</div><div class="notice n-warn mt" data-expired hidden></div></section>
    <section class="card mt"><h2>T\u00f3m t\u1eaft</h2><p data-summary-type>\u0110ang t\u1ea3i lo\u1ea1i ph\u00f2ng...</p><p data-summary-dates></p><p data-summary-guests></p><p><b>S\u1ed1 đ\u00eam:</b> <span data-summary-nights>0 đ\u00eam</span></p><p><b>T\u1ed5ng ti\u1ec1n ph\u00f2ng d\u1ef1 ki\u1ebfn:</b> <span data-summary-total>0 VND</span></p></section></aside></div>`;
  const form = root.querySelector('[data-live-booking]');
  const fields = form.elements;
  const select = root.querySelector('[data-room-type]');
  const message = (text, bad = true) => { const node = root.querySelector('[data-message]'); node.hidden = false; node.className = 'notice mt ' + (bad ? 'n-warn' : 'n-info'); node.textContent = text; };
  let expired = false;
  const future = days => { const date = new Date(); date.setDate(date.getDate() + days); return date.toISOString().slice(0, 10); };
  fields.check_in_date.value = params.get('check_in') || future(1);
  fields.check_out_date.value = params.get('check_out') || future(3);
  fields.guest_count.value = params.get('guest_count') || '1';
  function updateSummary() {
    const selected = select.options[select.selectedIndex];
    root.querySelector('[data-summary-type]').textContent = selected ? selected.textContent : '';
    root.querySelector('[data-summary-dates]').textContent = fields.check_in_date.value + ' \u2192 ' + fields.check_out_date.value;
    root.querySelector('[data-summary-guests]').textContent = fields.guest_count.value + ' kh\u00e1ch \u00b7 ' + fields.room_count.value + ' ph\u00f2ng';
    const start = fields.check_in_date.value.split('-').map(Number), end = fields.check_out_date.value.split('-').map(Number);
    const nights = start.length===3 && end.length===3 ? Math.max(0,(Date.UTC(end[0],end[1]-1,end[2])-Date.UTC(start[0],start[1]-1,start[2]))/86400000) : 0;
    const price = Number(select.options[select.selectedIndex]?.dataset.price || 0);
    root.querySelector('[data-summary-nights]').textContent = nights + ' đ\u00eam';
    root.querySelector('[data-summary-total]').textContent = new Intl.NumberFormat('vi-VN').format(nights * Number(fields.room_count.value||0) * price) + ' VND';
  }
  request('room_types.php').then(data => {
    select.innerHTML = (data.data || []).map(room => '<option value="' + esc(room.id) + '" data-price="' + esc(room.price) + '">' + esc(room.name) + ' / ' + money(room.price) + '</option>').join('');
    if (params.get('room_type_id')) select.value = params.get('room_type_id');
    updateSummary();
  }).catch(error => message(error.message));
  request('auth.php').then(data => {
    if (!data.user) throw new Error('Vui l\u00f2ng đ\u0103ng nh\u1eadp đ\u1ec3 ti\u1ebfp t\u1ee5c.');
    fields.guest_full_name.value = data.user.full_name || '';
    fields.guest_phone.value = data.user.phone || '';
  }).catch(error => message(error.message));
  form.addEventListener('input', updateSummary);
  form.addEventListener('change', updateSummary);
  root.querySelector('[data-find]').addEventListener('click', async () => {
    try {
      const values = new FormData(form);
      const query = new URLSearchParams({ action: 'availability', check_in: values.get('check_in_date'), check_out: values.get('check_out_date'), room_type_id: values.get('room_type_id'), guest_count: values.get('guest_count') });
      const result = await request('bookings.php?' + query);
      const notice = root.querySelector('[data-results]');
      notice.hidden = false;
      notice.textContent = 'C\u00f3 ' + (result.data || []).length + ' ph\u00f2ng ph\u00f9 h\u1ee3p.';
    } catch (error) { message(error.message); }
  });
  form.addEventListener('submit', async event => {
    event.preventDefault();
    if (expired) return;
    try {
      if (fields.check_out_date.value <= fields.check_in_date.value) throw new Error('Ng\u00e0y tr\u1ea3 ph\u00f2ng ph\u1ea3i sau ng\u00e0y nh\u1eadn ph\u00f2ng.');
      const auth = await request('auth.php');
      const payload = Object.fromEntries(new FormData(form));
      const result = await request('bookings.php', { method: 'POST', headers: { 'X-CSRF-Token': auth.csrf }, body: JSON.stringify({ action: 'create', ...payload }) });
      location.href = 'booking-success.html?id=' + encodeURIComponent(result.data.id);
    } catch (error) { message(error.message); }
  });
  let remaining = 5 * 60;
  const timer = root.querySelector('[data-timer]');
  const confirm = root.querySelector('[data-confirm]');
  function tick() {
    timer.textContent = String(Math.floor(remaining / 60)).padStart(2, '0') + ':' + String(remaining % 60).padStart(2, '0');
    if (remaining <= 0) {
      clearInterval(clock);
      expired = true;
      confirm.disabled = true;
      const notice = root.querySelector('[data-expired]');
      notice.textContent = '\u0110\u00e3 h\u1ebft th\u1eddi gian gi\u1eef ch\u1ed7 5 ph\u00fat, vui l\u00f2ng ch\u1ecdn l\u1ea1i ph\u00f2ng.';
      notice.hidden = false;
      window.setTimeout(() => { location.href = 'search.html'; }, 3000);
      return;
    }
    remaining -= 1;
  }
  tick();
  const clock = setInterval(tick, 1000);
})();
