(function () {
  'use strict';
  var message = document.querySelector('[data-profile-message]');
  fetch('../backend/api/auth.php', { credentials: 'same-origin', headers: { Accept: 'application/json' } })
    .then(function (response) {
      return response.json().then(function (data) {
        if (!response.ok) throw new Error(data.error || 'Không tải được hồ sơ.');
        return data;
      });
    })
    .then(function (data) {
      var user = data.user;
      if (!user || user.role !== 'customer') {
        message.textContent = 'Vui lòng đăng nhập bằng tài khoản khách hàng để xem hồ sơ.';
        message.hidden = false;
        return;
      }
      document.querySelectorAll('[data-profile]').forEach(function (field) {
        var value = user[field.dataset.profile];
        field.value = value == null ? '' : value;
      });
    })
    .catch(function (error) {
      message.textContent = error.message;
      message.hidden = false;
    });
})();
