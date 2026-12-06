(function () {
  'use strict';
  if (document.body.dataset.page !== 'pre-checkin') return;

  var api = '../backend/api/';
  var query = new URLSearchParams(location.search);
  var bookingId = query.get('id') || '';
  var bookingCode = query.get('code') || '';
  var form = document.querySelector('[data-precheckin-form]');
  var submit = document.querySelector('[data-precheckin-submit]');
  var note = document.querySelector('[data-precheckin-message]');
  var codeLabel = document.querySelector('[data-booking-code]');
  var backLink = document.querySelector('[data-back-link]');
  var booking = null;
  var csrf = '';

  function showMessage(text, bad) {
    note.hidden = false;
    note.className = 'notice mt ' + (bad ? 'n-warn' : 'n-info');
    note.textContent = text;
  }
  function field(name) { return form.elements.namedItem(name); }
  function disableForm(disabled) {
    Array.prototype.forEach.call(form.querySelectorAll('input,select,textarea,[data-precheckin-submit]'), function (el) { el.disabled = disabled; });
  }
  function readJson(response) {
    return response.json().then(function (data) {
      if (!response.ok) throw new Error(data.error || 'Không thể tải dữ liệu đặt phòng.');
      return data;
    });
  }

  disableForm(true);
  if (!bookingId && !bookingCode) {
    showMessage('Thiếu mã đơn đặt phòng. Hãy mở khai báo từ trang chi tiết đặt phòng.', true);
    return;
  }

  var bookingQuery = new URLSearchParams(bookingId ? { id: bookingId } : { code: bookingCode });
  Promise.all([
    fetch(api + 'auth.php', { credentials: 'same-origin' }).then(readJson),
    fetch(api + 'bookings.php?' + bookingQuery.toString(), { credentials: 'same-origin' }).then(readJson)
  ]).then(function (results) {
    var auth = results[0], user = auth.user, data = results[1].data;
    if (!user || user.role !== 'customer') throw new Error('Vui lòng đăng nhập bằng tài khoản khách hàng.');
    if (!data) throw new Error('Không tìm thấy đơn đặt phòng.');
    booking = data;
    csrf = auth.csrf || '';
    codeLabel.textContent = booking.booking_code;
    backLink.href = 'booking-detail.html?id=' + encodeURIComponent(booking.id);
    field('full_name').value = booking.guest_name || user.full_name || '';
    field('date_of_birth').value = booking.guest_date_of_birth || user.date_of_birth || '';
    field('nationality').value = booking.guest_nationality || user.nationality || 'Việt Nam';
    field('identity_type').value = booking.guest_identity_type || user.identity_type || 'CCCD';
    field('identity_number').value = booking.guest_identity_number || user.identity_number || '';
    field('expected_arrival_time').value = booking.expected_arrival_time ? String(booking.expected_arrival_time).slice(0, 5) : '';
    field('special_requests').value = booking.precheckin_notes || '';

    if (booking.status !== 'Đã xác nhận') {
      showMessage('Chỉ có thể khai báo trước cho đơn đã xác nhận và chưa check-in.', true);
      return;
    }
    disableForm(false);
  }).catch(function (error) {
    showMessage(error.message, true);
  });

  form.addEventListener('submit', function (event) {
    event.preventDefault();
    if (!booking || !csrf || submit.disabled) return;
    submit.disabled = true;
    var payload = Object.fromEntries(new FormData(form));
    payload.action = 'precheckin';
    payload.booking_id = Number(booking.id);
    fetch(api + 'bookings.php', {
      method: 'POST',
      credentials: 'same-origin',
      headers: { 'Content-Type': 'application/json', 'X-CSRF-Token': csrf },
      body: JSON.stringify(payload)
    }).then(readJson).then(function (result) {
      showMessage(result.message || 'Đã gửi khai báo trước nhận phòng thành công!', false);
      disableForm(true);
      window.setTimeout(function () {
        location.href = 'booking-detail.html?id=' + encodeURIComponent(booking.id);
      }, 1200);
    }).catch(function (error) {
      showMessage(error.message, true);
      submit.disabled = false;
    });
  });
})();
