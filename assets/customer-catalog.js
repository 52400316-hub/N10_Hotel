(function () {
  'use strict';

  var body = document.body;
  if (!body || !/^(home|search)$/.test(body.dataset.page || '')) return;

  var grid = document.querySelector('[data-live-rooms]');
  var form = document.querySelector('form[action="search.html"]');
  var api = '../backend/api/';
  var imageGallery = {
    Standard: ['standard-1.jpg','standard-2.jpg','standard-3.jpg','standard-4.jpg'],
    Deluxe: ['deluxe-1.jpg','deluxe-2.jpg','deluxe-3.jpg','deluxe-4.jpg'],
    Family: ['family-1.jpg','family-2.jpg','family-3.jpg','family-4.jpg'],
    Suite: ['suite-1.jpg','suite-2.jpg','suite-3.jpg','suite-4.jpg']
  };
  function escapeHtml(value) {
    return String(value == null ? '' : value).replace(/[&<>"']/g, function (c) {
      return ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c];
    });
  }
  function imageFor(type, index) {
    var gallery = type.image_gallery && type.image_gallery.length ? type.image_gallery : null;
    var path = gallery ? gallery[index || 0] : null;
    if (!path && imageGallery[type.name]) path = 'assets/images/rooms/' + imageGallery[type.name][index || 0];
    if (!path) path = type.image_path || 'assets/images/rooms/standard-1.jpg';
    return /^(https?:|data:)/i.test(path) ? path : '../' + String(path).replace(/^\/+/, '');
  }
  function fallbackFor(type, index) {
    var fallback = type.image_fallbacks && type.image_fallbacks[index || 0];
    return fallback || '';
  }
  function request(url) {
    return fetch(api + url, { credentials: 'same-origin', headers: { Accept: 'application/json' } }).then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error || 'Không tải được dữ liệu phòng.');
        return data;
      });
    });
  }
  function render(types, counts, query) {
    var guests = Number(query.guest_count || 1);
    var typeId = Number(query.room_type_id || 0);
    var rooms = types.filter(function (type) {
      return Number(type.capacity) >= guests && (!typeId || Number(type.id) === typeId);
    });
    grid.innerHTML = rooms.map(function (type) {
      var args = new URLSearchParams({ room_type_id: type.id, check_in: query.check_in || '', check_out: query.check_out || '', guest_count: String(guests) });
      var availableCount = Number(counts[type.id] || 0);
      var unavailable = body.dataset.page === 'search' && availableCount <= 0;
      var availability = body.dataset.page === 'search'
        ? (unavailable ? '<span class="badge b-bad">H\u1ebft ph\u00f2ng</span>' : '<span class="badge b-ok">C\u00f2n ' + availableCount + ' ph\u00f2ng</span>') : '';
      var bookingAction = unavailable
        ? '<button class="btn" type="button" disabled>H\u1ebft ph\u00f2ng</button>'
        : '<a class="btn" href="booking-new.html?' + args + '">\u0110\u1eb7t ph\u00f2ng</a>';
      return '<article class="card room-card"><img class="img" src="' + escapeHtml(imageFor(type)) + '" alt="' + escapeHtml(type.name) + '" loading="lazy">' +
        '<h3>' + escapeHtml(type.name) + '</h3><p class="room-card-amenities">' + escapeHtml(type.capacity) + ' kh\u00e1ch \u00b7 ' + escapeHtml(type.amenities) + '</p>' + availability +
        '<p><b>' + new Intl.NumberFormat('vi-VN').format(Number(type.price || 0)) + ' VND</b> / \u0111\u00eam</p>' +
        '<div class="room-card-actions"><a class="btn" href="room-detail.html?' + args + '">Chi ti\u1ebft</a>' + bookingAction + '</div></article>';
    }).join('') || '<p class="notice n-info">Kh\u00f4ng c\u00f3 h\u1ea1ng ph\u00f2ng ph\u00f9 h\u1ee3p v\u1edbi s\u1ed1 kh\u00e1ch \u0111\u00e3 ch\u1ecdn.</p>';
    grid.querySelectorAll('img').forEach(function (img) {
      img.addEventListener('error', function () {
        var type = rooms.find(function (item) { return item.name === img.alt; });
        if (type && fallbackFor(type, 0)) img.src = fallbackFor(type, 0);
      }, { once: true });
    });
  }
  function values() {
    var fields = form.querySelectorAll('input[type="date"], select, input[type="number"]');
    return { check_in: fields[0].value, check_out: fields[1].value, room_type_id: fields[2].value, guest_count: fields[3].value };
  }
  function load() {
    if (!grid) return;
    grid.innerHTML = '<p class="mute">Đang tải danh sách phòng…</p>';
    var query = body.dataset.page === 'search' ? values() : { guest_count: 1 };
    if (body.dataset.page === 'search') {
      var summary = document.querySelector('.pagehead .mute');
      if (summary && query.check_in && query.check_out) {
        summary.textContent = new Date(query.check_in + 'T00:00:00').toLocaleDateString('vi-VN') + ' \u2192 ' +
          new Date(query.check_out + 'T00:00:00').toLocaleDateString('vi-VN') + ' \u00b7 ' + query.guest_count + ' Kh\u00e1ch';
      }
    }
    request('room_types.php').then(function (result) {
      var types = Array.isArray(result.data) ? result.data : [];
      if (body.dataset.page !== 'search') return render(types, {}, query);
      var params = new URLSearchParams({ action: 'availability', check_in: query.check_in, check_out: query.check_out, guest_count: query.guest_count, room_type_id: query.room_type_id });
      return request('bookings.php?' + params).then(function (availability) {
        var counts = {};
        (Array.isArray(availability.data) ? availability.data : []).forEach(function (room) {
          counts[room.room_type_id] = (counts[room.room_type_id] || 0) + 1;
        });
        render(types, counts, query);
      });
    }).catch(function (error) {
      grid.innerHTML = '<p class="notice n-warn">' + escapeHtml(error.message) + ' Vui lòng thử lại.</p>';
    });
  }

  if (form) {
    form.onsubmit = null;
    var fields = form.querySelectorAll('input[type="date"], select, input[type="number"]');
    fields[0].name = 'check_in'; fields[1].name = 'check_out';
    fields[2].name = 'room_type_id'; fields[3].name = 'guest_count';
    var params = new URLSearchParams(location.search);
    var today = new Date();
    function dateAfter(days) { var d = new Date(today); d.setDate(d.getDate() + days); return d.toISOString().slice(0, 10); }
    fields[0].value = params.get('check_in') || dateAfter(1);
    fields[1].value = params.get('check_out') || dateAfter(3);
    fields[3].value = params.get('guest_count') || '1';
    request('room_types.php').then(function (result) {
      fields[2].innerHTML = '<option value="0">Tất cả</option>' + (result.data || []).map(function (type) {
        return '<option value="' + escapeHtml(type.id) + '">' + escapeHtml(type.name) + '</option>';
      }).join('');
      fields[2].value = params.get('room_type_id') || '0';
      load();
    }).catch(function () { load(); });
    form.addEventListener('submit', function (event) {
      event.preventDefault();
      if (!fields[0].value || !fields[1].value || fields[1].value <= fields[0].value) {
        grid.innerHTML = '<p class="notice n-warn">Ngày trả phòng phải sau ngày nhận phòng.</p>';
        return;
      }
      var search = new URLSearchParams(new FormData(form));
      location.href = 'search.html?' + search.toString();
    });
  } else load();
  if (body.dataset.page === 'search') {
    var statusNote = document.querySelector('[data-search-status]');
    if (statusNote) request('auth.php').then(function (session) {
      if (session.user) statusNote.hidden = true;
    }).catch(function () {});
  }
})();
