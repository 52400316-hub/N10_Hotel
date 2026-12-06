(function () {
  var NAV = {
    customer: {
      top: true,
      items: [
        ["home.html", "Trang chủ"],
        ["search.html", "Tìm phòng"],
        ["booking-history.html", "Đặt phòng của tôi"],
        ["services.html", "Dịch vụ"],
        ["service-tracking.html", "Yêu cầu của tôi"],
        ["invoice.html", "Hóa đơn"],
      ],
    },
    reception: {
      label: "Lễ tân",
      items: [
        ["dashboard.html", "Tổng quan"],
        ["booking-lookup.html", "Tra cứu đặt phòng"],
        ["booking-edit.html", "Tạo / sửa / hủy đặt phòng"],
        ["checkin.html", "Check-in"],
        ["service-assign.html", "Phân công dịch vụ"],
        ["checkout.html", "Check-out & hóa đơn"],
        ["payment.html", "Thanh toán tại quầy"],
      ],
    },
    service: {
      label: "Nhân viên dịch vụ",
      items: [
        ["tasks.html", "Công việc được giao"],
        ["task-update.html", "Cập nhật yêu cầu"],
        ["room-cleaning.html", "Vệ sinh phòng"],
      ],
    },
    manager: {
      label: "Quản lý",
      items: [
        ["reports.html", "Báo cáo thống kê"],
        ["room-board.html", "Tình trạng phòng"],
        ["room-types.html", "Loại phòng"],
        ["rooms.html", "Phòng riêng lẻ"],
        ["services.html", "Danh mục dịch vụ"],
        ["guests.html", "Hồ sơ khách hàng"],
      ],
    },
    admin: {
      label: "Quản trị viên",
      items: [
        ["accounts.html", "Tài khoản nhân viên"],
        ["account-new.html", "Tạo tài khoản"],
        ["audit-logs.html", "Nhật ký thao tác"],
      ],
    },
  };
  var NAME = {
    customer: "Nguyễn Văn An",
    reception: "Lễ tân",
    service: "Lê Minh Quân",
    manager: "Phạm Quốc Bảo",
    admin: "Admin hệ thống",
  };
  function g(k) {
    try {
      return sessionStorage.getItem(k);
    } catch (e) {
      return null;
    }
  }
  var b = document.body,
    page = b.dataset.page || "",
    role = b.dataset.role,
    pub = b.dataset.public === "1",
    active = b.dataset.active || "";
  var sess = g("role");
  if (role === "staff") {
    role = sess && sess !== "customer" ? sess : "reception";
  }
  if (pub) {
    role = sess === "customer" ? "customer" : null;
  }
  var nav = NAV[role && NAV[role] ? role : "customer"];
  var root = document.getElementById("app");
  var main = root.innerHTML;
  function link(folder, f, t) {
    return (
      '<a href="../' +
      folder +
      "/" +
      f +
      '"' +
      (f === active ? ' class="on"' : "") +
      ">" +
      t +
      "</a>"
    );
  }
  if (role === "customer" || (!role && pub)) {
    var items = nav.items;
    if (!role) items = items.slice(0, 2);
    var u = role
      ? '<span class="small mute">' +
        NAME.customer +
        '</span><a class="btn ghost sm" href="../customer/notifications.html">Thông báo <span class="badge b-info">3</span></a><a class="btn ghost sm" data-account-drawer="profile" href="../customer/profile.html">Hồ sơ</a><a class="btn sm" href="../auth/login.html" data-logout>Đăng xuất</a>'
      : '<a class="btn ghost sm" href="../auth/login.html">Đăng nhập</a><a class="btn sm" href="../auth/register.html">Đăng ký</a>';
    root.innerHTML =
      '<header class="topbar"><div class="brand">Hotel<b>UP</b></div><nav>' +
      items
        .map(function (i) {
          return link("customer", i[0], i[1]);
        })
        .join("") +
      '</nav><div class="userbox">' +
      u +
      '</div></header><div class="wrap">' +
      main +
      "</div><footer>© 2026 HotelUP · Hệ thống Quản lý Đặt phòng & Dịch vụ Khách sạn</footer>";
  } else if (role && NAV[role]) {
    var folder = role;
    var side =
      link(folder, "__", "").slice(0, 0) +
      '<div class="grp">T\u00e0i kho\u1ea3n</div><a href="../staff/profile.html"' +
      (page === "staff-profile" ? ' class="on"' : "") +
      ">H\u1ed3 s\u01a1 c\u00e1 nh\u00e2n</a><a href=\"../staff/notifications.html\"" +
      (page === "staff-notifications" ? ' class="on"' : "") +
      ">Th\u00f4ng b\u00e1o</a>";
    root.innerHTML =
      '<header class="topbar"><div class="brand">Hotel<b>UP</b> <span class="badge b-mute">' +
      nav.label +
      '</span></div><nav></nav><div class="userbox"><span class="small mute">' +
      NAME[role] +
      '</span></div></header><div class="shell"><aside class="side">' +
      side +
      '</aside><main class="main">' +
      main +
      "</main></div>";
  }
  document.querySelectorAll("[data-logout]").forEach(function (a) {
    a.addEventListener("click", function () {
      try {
        sessionStorage.clear();
      } catch (e) {}
    });
  });
  document.querySelectorAll("[data-book]").forEach(function (a) {
    a.addEventListener("click", function (e) {
      if (!g("role")) {
        e.preventDefault();
        location.href = "../auth/login.html?next=booking-new";
      }
    });
  });
  // ===== Ảnh minh họa (phòng / dịch vụ) =====
  // Quản lý chọn ảnh từ máy ở manager/room-types.html và manager/services.html;
  // ảnh được thu nhỏ rồi lưu trong localStorage của trình duyệt (bản demo chưa có backend)
  // và hiển thị ở các ô [data-img] bên trang khách hàng.
  function html(v){return String(v||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})}
  function cash(v){return new Intl.NumberFormat('vi-VN').format(Number(v||0))+' VND'}
  var apiRoot=/\/(?:customer|reception|manager|service|staff|admin|auth)\//.test(location.pathname)?'../backend/api/':'backend/api/';
  fetch(apiRoot+'auth.php',{credentials:'same-origin'}).then(function(r){return r.json()}).then(function(x){
    var box=document.querySelector('.userbox'),user=x.user;if(!box)return;
    if(user){var extra=user.role==='customer'?'<a href="../customer/notifications.html">\u0054h\u00f4ng b\u00e1o</a> <a data-account-drawer="profile" href="../customer/profile.html">H\u1ed3 s\u01a1</a>':'';box.innerHTML=(user.role==='customer'?'<b>'+html(user.full_name)+'</b>':'<b class="account-trigger" role="button" tabindex="0" data-account-drawer="profile" style="cursor:pointer">'+html(user.full_name)+'</b>')+' '+extra+' <a href="#" data-server-logout>\u0110\u0103ng xu\u1ea5t</a>';var rmap={receptionist:'reception',staff:'service'},nr=rmap[user.role]||user.role,nv=NAV[nr],tn=document.querySelector('.topbar nav');if(tn&&nv)tn.innerHTML=nv.items.map(function(i){return '<a href="../'+nr+'/'+i[0]+'">'+i[1]+'</a>'}).join('');var sideNav=document.querySelector('.side');if(sideNav&&nv){var sideItems=nv.items.map(function(i){return '<a href="../'+nr+'/'+i[0]+'"'+(i[0]===active?' class="on"':'')+'>'+i[1]+'</a>'}).join('');sideItems+='<div class="grp">T\u00e0i kho\u1ea3n</div><a data-account-drawer="profile" href="../staff/profile.html"'+(page==='staff-profile'?' class="on"':'')+'>H\u1ed3 s\u01a1 c\u00e1 nh\u00e2n</a>'+'<a data-account-drawer="notifications" href="../staff/notifications.html"'+(page==='staff-notifications'?' class="on"':'')+'>Th\u00f4ng b\u00e1o</a>';sideNav.innerHTML='<div class="grp">'+nv.label+'</div>'+sideItems}installAccountDrawers(user,x.csrf,apiRoot);if(!window.accountDrawerEvents){window.accountDrawerEvents=true;document.addEventListener('click',function(e){var a=e.target.closest('[data-account-drawer]');if(!a)return;e.preventDefault();openAccountDrawer(a.dataset.accountDrawer)});document.addEventListener('keydown',function(e){var a=e.target.closest&&e.target.closest('[data-account-drawer]');if(a&&(e.key==='Enter'||e.key===' ')){e.preventDefault();openAccountDrawer(a.dataset.accountDrawer)}});}box.querySelector('[data-server-logout]').onclick=async function(event){
      event.preventDefault();
      try {
        var response=await fetch(apiRoot+'auth.php',{
          method:'POST',
          credentials:'same-origin',
          headers:{'Content-Type':'application/json','X-CSRF-Token':x.csrf},
          body:JSON.stringify({action:'logout'})
        });
        if(!response.ok)throw new Error('Logout failed');
        try { sessionStorage.removeItem('role'); } catch (error) {}
        location.href='../auth/login.html';
      } catch (error) {
        window.alert('Không thể đăng xuất. Vui lòng thử lại.');
      }
    };try{sessionStorage.setItem('role',user.role)}catch(e){}}
    else{box.innerHTML='<a href="../auth/login.html">\u0110\u0103ng nh\u1eadp</a> <a href="../auth/register.html">\u0110\u0103ng k\u00fd</a>';try{sessionStorage.removeItem('role')}catch(e){}}
  }).catch(function(){});
  var typePromise=fetch(apiRoot+'room_types.php').then(function(r){return r.json()});
  document.querySelectorAll('form[action="search.html"]').forEach(function(form){var fields=form.querySelectorAll('input[type=date],select,input[type=number]');if(fields.length<4)return;fields[0].name='check_in';fields[1].name='check_out';fields[2].name='room_type_id';fields[3].name='guest_count';var d=new Date(),f=function(n){var x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};fields[0].value=f(1);fields[1].value=f(3);typePromise.then(function(x){fields[2].innerHTML='<option value="0">All room types</option>'+(x.data||[]).map(function(t){return '<option value="'+t.id+'">'+html(t.name)+'</option>'}).join('');fields[2].value=new URLSearchParams(location.search).get('room_type_id')||'0'});form.onsubmit=function(e){e.preventDefault();var q=new URLSearchParams(new FormData(form));location.href=(location.pathname.indexOf('/customer/')>=0?'search.html':'customer/search.html')+'?'+q.toString()}});
  if(page==='room-detail'){
    var q=new URLSearchParams(location.search),d=new Date();
    var future=function(n){var x=new Date(d);x.setDate(x.getDate()+n);return x.toISOString().slice(0,10)};
    var ci=q.get('check_in')||future(1),co=q.get('check_out')||future(3),gu=q.get('guest_count')||'1';
    typePromise.then(function(x){
      var t=(x.data||[]).find(function(item){return String(item.id)===q.get('room_type_id')})||(x.data||[]).find(function(item){return item.name==='Deluxe'});
      if(!t)return;
      var h=document.querySelector('.pagehead h1'),pr=document.querySelector('.price'),meta=document.querySelector('.pagehead .mute');
      if(h)h.textContent=t.name;
      if(pr)pr.textContent=cash(t.price)+' / \u0111\u00eam';
      if(meta)meta.textContent='Lo\u1ea1i ph\u00f2ng \u00b7 '+t.capacity+' kh\u00e1ch';
      var desc=document.querySelector('.card.mt p');if(desc&&t.description)desc.textContent=t.description;
      var am=document.querySelector('.card.mt');
      if(am&&t.amenities){var badges=am.querySelectorAll('.badge');badges.forEach(function(b,i){var v=t.amenities.split(',')[i];if(v)b.textContent=v.trim();else b.remove()})}
      var gallery=Array.isArray(t.image_gallery)&&t.image_gallery.length?t.image_gallery.map(function(path){return '../'+path}):[1,2,3,4].map(function(i){return '../assets/images/rooms/'+String(t.name).toLowerCase()+'-'+i+'.jpg'}),imgs=document.querySelectorAll('[data-img]');
      imgs.forEach(function(el,i){
        var galleryIndex=i%gallery.length;
        el.innerHTML='<img alt="'+html(t.name)+' room photo '+(i+1)+'" src="'+gallery[galleryIndex]+'" loading="lazy">';
        var galleryImage=el.querySelector('img');
        galleryImage.addEventListener('error',function(){
          var fallback=Array.isArray(t.image_fallbacks)&&t.image_fallbacks[galleryIndex];
          if(fallback){galleryImage.onerror=null;galleryImage.src=fallback;}
        },{once:true});
        if(i>0){
          el.classList.add('room-gallery-thumb');el.setAttribute('role','button');el.setAttribute('tabindex','0');
          var choose=function(){var main=imgs[0].querySelector('img'),thumb=el.querySelector('img');if(main&&thumb)main.src=thumb.src;};
          el.addEventListener('click',choose);el.addEventListener('keydown',function(event){if(event.key==='Enter'||event.key===' '){event.preventDefault();choose()}});
        }
      });
      var fields=document.querySelectorAll('input[type=date],input[type=number]');
      fields.forEach(function(el,i){el.value=[ci,co,gu][i]||el.value});
      var bookLinks=document.querySelectorAll('[data-book]'),availability=document.querySelector('[data-room-availability]');
      function setAvailability(count){
        var unavailable=count<=0;
        if(availability){availability.textContent=unavailable?'H\u1ebft ph\u00f2ng':'C\u00f2n tr\u1ed1ng: '+count+' ph\u00f2ng';availability.className='badge '+(unavailable?'b-bad':'b-ok')}
        bookLinks.forEach(function(a){if(unavailable){a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.classList.add('is-disabled')}else{a.href='booking-new.html?room_type_id='+t.id+'&check_in='+fields[0].value+'&check_out='+fields[1].value+'&guest_count='+fields[2].value;a.removeAttribute('aria-disabled');a.classList.remove('is-disabled')}});
      }
      function syncDetail(){
        var d1=fields[0].value||ci,d2=fields[1].value||co,n=fields[2].value||gu;
        bookLinks.forEach(function(a){a.removeAttribute('href');a.setAttribute('aria-disabled','true');a.classList.add('is-disabled')});
        fetch('../backend/api/bookings.php?'+new URLSearchParams({action:'availability',room_type_id:t.id,check_in:d1,check_out:d2,guest_count:n}),{credentials:'same-origin'})
          .then(function(r){return r.json().then(function(data){if(!r.ok)throw new Error(data.error||'Availability unavailable');return data})})
          .then(function(a){setAvailability((a.data||[]).length)})
          .catch(function(){setAvailability(0)});
      }
      fields.forEach(function(el){el.addEventListener('change',syncDetail)});syncDetail();
    });
  }
  var IMG_KEY = "hotelup_images";
  function imgAll() {
    try {
      return JSON.parse(localStorage.getItem(IMG_KEY) || "{}") || {};
    } catch (e) {
      return {};
    }
  }
  function imgGet(key) {
    var a = imgAll()[key];
    return Array.isArray(a) ? a : [];
  }
  function imgSet(key, list) {
    var all = imgAll();
    if (list.length) all[key] = list;
    else delete all[key];
    try {
      localStorage.setItem(IMG_KEY, JSON.stringify(all));
      return true;
    } catch (e) {
      return false; // đầy bộ nhớ
    }
  }
  function imgShrink(file, done, fail) {
    if (!/^image\/(jpeg|png|webp|gif)$/.test(file.type)) return fail("Chỉ nhận ảnh JPG, PNG, WEBP hoặc GIF");
    if (file.size > 8 * 1024 * 1024) return fail("Mỗi ảnh tối đa 8MB");
    var fr = new FileReader();
    fr.onerror = function () {
      fail("Không đọc được file");
    };
    fr.onload = function () {
      var im = new Image();
      im.onerror = function () {
        fail("File không phải ảnh hợp lệ");
      };
      im.onload = function () {
        var max = 1000,
          k = Math.min(1, max / Math.max(im.width, im.height)),
          c = document.createElement("canvas");
        c.width = Math.round(im.width * k);
        c.height = Math.round(im.height * k);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height);
        done(c.toDataURL("image/jpeg", 0.82));
      };
      im.src = fr.result;
    };
    fr.readAsDataURL(file);
  }
  // Trang khách hàng: thay ô ảnh giả bằng ảnh đã tải lên
  document.querySelectorAll("[data-img]").forEach(function (el) {
    if (document.body.dataset.page === "room-detail") return;
    var list = imgGet(el.dataset.img),
      src = list[parseInt(el.dataset.idx || "0", 10)];
    if (!src) return;
    el.style.backgroundImage = "url(" + src + ")";
    el.style.backgroundSize = "cover";
    el.style.backgroundPosition = "center";
    el.setAttribute("role", "img");
    el.setAttribute("aria-label", el.textContent.trim());
    el.textContent = "";
  });
  // Trang quản lý: khung tải ảnh
  var up = document.getElementById("imgUploader");
  if (up) {
    var max = parseInt(up.dataset.max || "1", 10),
      prefix = up.dataset.prefix,
      nameInput = document.getElementById(up.dataset.name),
      file = document.getElementById("imgFile"),
      box = document.getElementById("imgThumbs"),
      msg = document.getElementById("imgMsg"),
      work = [];
    function say(t, bad) {
      msg.textContent = t;
      msg.style.color = bad ? "#b42318" : "";
    }
    function keyNow() {
      return prefix + ":" + nameInput.value.trim();
    }
    function draw() {
      box.innerHTML = "";
      work.forEach(function (src, i) {
        var d = document.createElement("div");
        d.className = "thumb";
        d.innerHTML =
          '<img alt="Ảnh ' + (i + 1) + '" src="' + src + '"><button type="button" title="Xóa ảnh">×</button>' +
          (i === 0 && max > 1 ? '<span>Ảnh chính</span>' : "");
        d.querySelector("button").onclick = function () {
          work.splice(i, 1);
          draw();
          say("Đã gỡ ảnh – bấm Lưu để áp dụng.");
        };
        box.appendChild(d);
      });
      if (!work.length) box.innerHTML = '<div class="small mute">Chưa có ảnh – khách sẽ thấy ô ảnh mặc định.</div>';
    }
    function load() {
      work = imgGet(keyNow()).slice();
      draw();
      say("");
    }
    nameInput.addEventListener("change", load);
    file.addEventListener("change", function () {
      var files = Array.prototype.slice.call(file.files),
        room = max - work.length;
      file.value = "";
      if (!files.length) return;
      if (room <= 0 && max > 1) return say("Tối đa " + max + " ảnh. Hãy xóa bớt ảnh trước.", true);
      if (max === 1) {
        work = [];
        room = 1;
      }
      files = files.slice(0, room);
      var left = files.length;
      files.forEach(function (f) {
        imgShrink(
          f,
          function (data) {
            work.push(data);
            if (--left === 0) {
              draw();
              say("Đã chọn ảnh – bấm Lưu để áp dụng.");
            }
          },
          function (er) {
            say(er, true);
            left--;
          }
        );
      });
    });
    document.querySelectorAll("[data-fill]").forEach(function (a) {
      a.addEventListener("click", function (e) {
        e.preventDefault();
        var v = JSON.parse(a.dataset.fill);
        Object.keys(v).forEach(function (id) {
          document.getElementById(id).value = v[id];
        });
        load();
        document.getElementById("imgUploader").scrollIntoView({ behavior: "smooth", block: "center" });
      });
    });
    document.getElementById("saveBtn").addEventListener("click", function () {
      if (!nameInput.value.trim()) return say("Vui lòng nhập tên trước khi lưu.", true);
      if (imgSet(keyNow(), work)) say("Đã lưu ảnh. Mở trang khách hàng để xem kết quả.");
      else say("Bộ nhớ trình duyệt đã đầy – hãy dùng ít ảnh hơn hoặc ảnh nhỏ hơn.", true);
      refreshThumbs();
    });
    function refreshThumbs() {
      document.querySelectorAll("[data-thumb]").forEach(function (t) {
        var l = imgGet(t.dataset.thumb);
        t.innerHTML = l.length ? '<img alt="" src="' + l[0] + '">' : '<span class="small mute">—</span>';
      });
    }
    refreshThumbs();
    load();
  }
  // countdown giữ chỗ
  var t = document.getElementById("timer");
  if (t) {
    var s = 15 * 60;
    (function tick() {
      var m = Math.floor(s / 60),
        x = s % 60;
      t.textContent = (m < 10 ? "0" : "") + m + ":" + (x < 10 ? "0" : "") + x;
      if (s > 0) {
        s--;
        setTimeout(tick, 1000);
      } else {
        t.textContent = "Hết hạn";
        var n = document.getElementById("expired");
        if (n) n.hidden = false;
      }
    })();
  }
  // đăng nhập
  var lf = document.getElementById("loginForm");
  if (lf && !window.HOTELUP_API_AUTH) {
    var ACC = {
      "khach@demo.vn": ["customer", "../customer/home.html"],
      "letan@demo.vn": ["reception", "../reception/dashboard.html"],
      "dichvu@demo.vn": ["service", "../service/tasks.html"],
      "quanly@demo.vn": ["manager", "../manager/reports.html"],
      "admin@demo.vn": ["admin", "../admin/accounts.html"],
      "nhanvienmoi@demo.vn": ["service", "../service/tasks.html", 1],
    };
    lf.addEventListener("submit", function (e) {
      e.preventDefault();
      var em = document.getElementById("email").value.trim().toLowerCase(),
        pw = document.getElementById("pw").value,
        er = document.getElementById("err");
      var a = ACC[em],
        ok = a && ((a[2] && pw === "Temp#8421") || (!a[2] && pw === "123456"));
      if (!ok) {
        er.hidden = false;
        return;
      }
      try {
        sessionStorage.setItem("role", a[0]);
        sessionStorage.setItem("dest", a[1]);
      } catch (x) {}
      var nx = new URLSearchParams(location.search).get("next");
      if (a[2]) {
        location.href = "change-password.html";
      } else if (a[0] === "customer" && nx === "booking-new") {
        location.href = "../customer/booking-new.html";
      } else {
        location.href = a[1];
      }
    });
  }
  var cp = document.getElementById("cpForm");
  if (cp && !window.HOTELUP_API_AUTH) {
    cp.addEventListener("submit", function (e) {
      e.preventDefault();
      location.href = g("dest") || "../service/tasks.html";
    });
  }
  var accountDrawerState={user:null,csrf:'',api:''};
  function installAccountDrawers(user,token,api){
    accountDrawerState={user:user,csrf:token||'',api:api};if(document.getElementById('accountDrawer'))return;
    var overlay=document.createElement('div');overlay.id='accountDrawer';overlay.className='account-overlay';overlay.hidden=true;overlay.innerHTML='<div class="account-backdrop" data-drawer-close></div><section class="account-drawer" role="dialog" aria-modal="true" aria-labelledby="drawerTitle"><header class="account-drawer-head"><div><div class="small mute">HotelUP</div><h2 id="drawerTitle"></h2></div><button type="button" class="btn ghost sm" aria-label="Close" data-drawer-close>&times;</button></header><div class="account-drawer-content" data-drawer-content></div></section>';document.body.appendChild(overlay);
    overlay.addEventListener('click',function(e){if(e.target.closest('[data-drawer-close]'))closeAccountDrawer();var change=e.target.closest('[data-change-password]');if(change){var f=overlay.querySelector('[data-password-form]');f.hidden=!f.hidden;change.setAttribute('aria-expanded',String(!f.hidden));}var read=e.target.closest('[data-mark-read]');if(read){read.disabled=true;fetch(accountDrawerState.api+'notifications.php',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':accountDrawerState.csrf},body:JSON.stringify({id:Number(read.dataset.markRead)})}).then(function(r){if(!r.ok)throw Error('Request failed');loadDrawerNotifications()}).catch(function(){read.disabled=false})}});
    document.addEventListener('keydown',function(e){if(e.key==='Escape'&&!overlay.hidden)closeAccountDrawer()});
    overlay.addEventListener('submit',async function(e){var f=e.target;if(!f.matches('[data-drawer-profile],[data-drawer-password]'))return;e.preventDefault();var n=overlay.querySelector('[data-drawer-message]');try{var d={},method='PUT';new FormData(f).forEach(function(v,k){d[k]=v});if(f.matches('[data-drawer-password]')){if(d.new_password!==d.password_confirm)throw Error('M\u1eadt kh\u1ea9u x\u00e1c nh\u1eadn kh\u00f4ng kh\u1edbp.');d.action='change_password';method='POST'}var r=await fetch(accountDrawerState.api+'auth.php',{method:method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':accountDrawerState.csrf},body:JSON.stringify(d)}),x=await r.json();if(!r.ok)throw Error(x.error||'Kh\u00f4ng th\u1ec3 l\u01b0u thay \u0111\u1ed5i.');if(f.matches('[data-drawer-profile]')){accountDrawerState.user=x.user||accountDrawerState.user;var t=document.querySelector('.account-trigger');if(t)t.textContent=accountDrawerState.user.full_name;n.textContent=x.message||'\u0110\u00e3 c\u1eadp nh\u1eadt h\u1ed3 s\u01a1.'}else{f.reset();n.textContent=x.message||'\u0110\u00e3 \u0111\u1ed5i m\u1eadt kh\u1ea9u.'}n.className='notice mt n-ok'}catch(err){n.textContent=err.message;n.className='notice mt n-warn'}n.hidden=false});
  }
  function openAccountDrawer(mode){var o=document.getElementById('accountDrawer');if(!o)return;o.hidden=false;document.body.classList.add('drawer-open');var title=o.querySelector('#drawerTitle'),host=o.querySelector('[data-drawer-content]');if(mode==='profile'){title.textContent='H\u1ed3 s\u01a1 c\u00e1 nh\u00e2n';renderDrawerProfile(host)}else{title.textContent='Th\u00f4ng b\u00e1o';host.innerHTML='<div class="notice n-info">\u0110ang t\u1ea3i...</div>';loadDrawerNotifications()}}
  function closeAccountDrawer(){var o=document.getElementById('accountDrawer');if(o)o.hidden=true;document.body.classList.remove('drawer-open')}
  function renderDrawerProfile(host){var u=accountDrawerState.user||{},roles={customer:'Kh\u00e1ch h\u00e0ng',receptionist:'L\u1ec5 t\u00e2n',staff:'Nh\u00e2n vi\u00ean d\u1ecbch v\u1ee5',manager:'Qu\u1ea3n l\u00fd',admin:'Admin'};host.innerHTML='<form data-drawer-profile><label>H\u1ecd v\u00e0 t\u00ean<input name="full_name" maxlength="150" required value="'+html(u.full_name)+'"></label><label>S\u1ed1 \u0111i\u1ec7n tho\u1ea1i<input name="phone" type="tel" maxlength="30" value="'+html(u.phone||'')+'"></label><label>Email<input value="'+html(u.email)+'" disabled></label><label>Vai tr\u00f2<input value="'+html(roles[u.role]||u.role)+'" disabled></label><button class="btn" type="submit">L\u01b0u thay \u0111\u1ed5i</button> <button class="btn ghost" type="button" data-change-password aria-expanded="false">\u0110\u1ed5i m\u1eadt kh\u1ea9u</button></form><form class="drawer-password-form" data-drawer-password data-password-form hidden><h3>\u0110\u1ed5i m\u1eadt kh\u1ea9u</h3><label>M\u1eadt kh\u1ea9u hi\u1ec7n t\u1ea1i<input type="password" name="current_password" required></label><label>M\u1eadt kh\u1ea9u m\u1edbi<input type="password" name="new_password" minlength="8" required></label><label>Nh\u1eadp l\u1ea1i m\u1eadt kh\u1ea9u m\u1edbi<input type="password" name="password_confirm" minlength="8" required></label><button class="btn" type="submit">X\u00e1c nh\u1eadn</button></form><div class="notice mt" data-drawer-message hidden></div>'}
  async function loadDrawerNotifications(){var o=document.getElementById('accountDrawer'),host=o&&o.querySelector('[data-drawer-content]');if(!host)return;try{var r=await fetch(accountDrawerState.api+'notifications.php',{credentials:'same-origin'}),x=await r.json();if(!r.ok)throw Error(x.error||'Could not load notifications');host.innerHTML='<div class="notice mt" data-drawer-message hidden></div><ul class="nl drawer-notifications">'+((x.data||[]).map(function(n){return '<li class="'+(Number(n.is_read)?'rd':'')+'"><span class="dot"></span><div><b>'+html(n.title)+'</b><div>'+html(n.message)+'</div><div class="small mute">'+html(n.created_at)+(Number(n.is_read)?'':' &middot; <button type="button" class="btn ghost sm" data-mark-read="'+Number(n.id)+'">\u0110\u00e1nh d\u1ea5u \u0111\u00e3 \u0111\u1ecdc</button>')+'</div></div></li>'}).join('')||'<li>Ch\u01b0a c\u00f3 th\u00f4ng b\u00e1o.</li>')+'</ul>'}catch(err){host.innerHTML='<div class="notice n-warn">'+html(err.message)+'</div>'}}
})();
