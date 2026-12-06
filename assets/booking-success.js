(() => {
  const wrap = document.querySelector('.wrap');
  if (!wrap) return;
  const esc = value => String(value ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = value => new Intl.NumberFormat('vi-VN').format(Number(value || 0)) + ' VND';
  const date = value => {
    const p = String(value || '').slice(0, 10).split('-');
    return p.length === 3 ? `${p[2]}/${p[1]}/${p[0]}` : '—';
  };
  const card = document.createElement('section');
  card.className = 'card';
  card.style.maxWidth = '760px';
  card.style.margin = '12px auto 32px';
  card.innerHTML = '<div data-success><p class="mute">Đang tải thông tin đặt phòng…</p></div>';
  wrap.prepend(card);
  const id = new URLSearchParams(location.search).get('id');
  if (!id) {
    card.querySelector('[data-success]').innerHTML = '<h1>Đặt phòng đã được gửi</h1><p class="mute">Bạn có thể xem trạng thái mới nhất trong lịch sử đặt phòng.</p><a class="btn" href="booking-history.html">Xem lịch sử đặt phòng</a>';
    return;
  }
  fetch(`../backend/api/bookings.php?id=${encodeURIComponent(id)}`, {credentials: 'same-origin'})
    .then(async response => {
      const payload = await response.json();
      if (!response.ok) throw new Error(payload.error || 'Không tải được thông tin đặt phòng.');
      return payload.data;
    })
    .then(b => {
      const nights = Number(b.nights || 0);
      const total = Number(b.total_room_amount || 0);
      card.querySelector('[data-success]').innerHTML = `
        <div class="small mute">HOÀN TẤT ĐẶT PHÒNG</div>
        <h1>Đặt phòng thành công</h1>
        <p>Thông tin đặt phòng đã được lưu vào tài khoản của bạn.</p>
        <div class="grid g2 mt">
          <div><div class="small mute">Mã đặt phòng</div><b>${esc(b.booking_code)}</b></div>
          <div><div class="small mute">Trạng thái</div><span class="badge b-ok">${esc(b.status)}</span></div>
          <div><div class="small mute">Nhận / Trả</div><b>${date(b.check_in_date)} – ${date(b.check_out_date)} · ${nights} đêm</b></div>
          <div><div class="small mute">Hạng phòng</div><b>${esc((b.rooms || []).map(r => r.room_type).filter(Boolean).join(', ') || 'Đang cập nhật')}</b></div>
          <div><div class="small mute">Số khách</div><b>${esc(b.guest_count)}</b></div>
          <div><div class="small mute">Tổng tiền phòng dự kiến</div><b>${money(total)}</b></div>
        </div>
        <div class="row mt"><a class="btn" href="booking-detail.html?id=${encodeURIComponent(b.id)}">Xem chi tiết đặt phòng</a><a class="btn ghost" href="booking-history.html">Lịch sử đặt phòng</a></div>`;
    })
    .catch(error => {
      card.querySelector('[data-success]').innerHTML = `<h1>Đặt phòng đã được gửi</h1><p class="notice n-warn">${esc(error.message)}</p><a class="btn" href="booking-history.html">Xem lịch sử đặt phòng</a>`;
    });
})();
