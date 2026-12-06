(function () {
  'use strict';
  var API = '../backend/api/';
  var csrfToken = null;
  function byId(id) { return document.getElementById(id); }
  function esc(v) { return String(v == null ? '' : v).replace(/[&<>"']/g, function (c) { return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); }
  function money(v) { return Number(v || 0).toLocaleString('vi-VN') + 'đ'; }
  function say(id, text, error) { var n=byId(id); if(n){n.textContent=text||'';n.style.color=error?'#b42318':'';} }
  async function api(file, method, data, id) {
    var url=API+file+(method==='DELETE'?'?id='+encodeURIComponent(id):method==='GET'?'?view=management':'');
    var options={method:method,credentials:'same-origin',headers:{'Accept':'application/json'}};
    if(method!=='GET'){
      if(!csrfToken){var auth=await fetch(API+'auth.php',{credentials:'same-origin'});var session=await auth.json();csrfToken=session.csrf||'';}
      if(!csrfToken)throw new Error('Không lấy được CSRF token. Vui lòng đăng nhập lại.');
      options.headers['X-CSRF-Token']=csrfToken;
    }
    if(data){options.headers['Content-Type']='application/json';options.body=JSON.stringify(data);}
    var response;
    try { response=await fetch(url,options); }
    catch(e){throw new Error('Không gọi được PHP API. Hãy mở trang qua http://localhost/... bằng Apache, không mở trực tiếp bằng file://.');}
    var result;
    try { result=await response.json(); }
    catch(e){throw new Error('PHP không trả JSON. Kiểm tra đường dẫn API, Apache và lỗi PHP.');}
    if(!response.ok) throw new Error(result.error || ('HTTP '+response.status));
    return result;
  }
  function badge(status,code){var cls=(code==='READY'||code==='ACTIVE')?'b-ok':code==='OCCUPIED'?'b-info':code==='MAINTENANCE'?'b-bad':'b-warn';return '<span class="badge '+cls+'">'+esc(status)+'</span>';}

  function imageUrl(path) {
    if (typeof path !== 'string' || !path) return '';
    try {
      var url = new URL(path, new URL('../', location.href));
      return ['http:', 'https:'].includes(url.protocol) ? url.href : '';
    } catch (error) { return ''; }
  }

  function thumbnail(path) {
    var src = imageUrl(path);
    return src ? '<img src="'+esc(src)+'" alt="" loading="lazy">' : '<span class="mute">—</span>';
  }

  function imageEditor() {
    var host=byId('catalogImageEditor'), input=byId('imgFile'), preview=byId('imgThumbs');
    var remove=byId('restoreCatalogImages'), limit=Number(host.dataset.max);
    var saved=[], files=[], objectUrls=[], restore=false;
    function draw() {
      objectUrls.forEach(url=>URL.revokeObjectURL(url));
      objectUrls=files.map(file=>URL.createObjectURL(file));
      var paths=files.length?objectUrls:restore?[]:saved;
      preview.replaceChildren();
      paths.forEach(path=>{
        var tile=document.createElement('div'), image=document.createElement('img');
        tile.className='thumb';
        image.alt='Ảnh danh mục';
        image.src=path;
        tile.appendChild(image);
        preview.appendChild(tile);
      });
      remove.hidden=restore||(!saved.length&&!files.length);
    }
    input.onchange=function(){
      var selection=Array.from(input.files);
      input.value='';
      if(!selection.length)return;
      if(selection.length>limit||selection.some(file=>file.size>8*1024*1024||!/^image\/(jpeg|png|webp|gif)$/.test(file.type))){
        say('imgMsg','Chọn tối đa '+limit+' ảnh JPG, PNG, WebP hoặc GIF, mỗi ảnh tối đa 8 MB.',true);
        return;
      }
      files=selection;
      restore=false;
      draw();
      say('imgMsg','Ảnh đã chọn sẽ thay bộ ảnh tải lên khi lưu.');
    };
    remove.onclick=function(){
      files=[];
      restore=true;
      draw();
      say('imgMsg','Ảnh mặc định sẽ được dùng sau khi lưu.');
    };
    async function encode(file) {
      var bitmap;
      try { bitmap=await createImageBitmap(file); }
      catch (error) { throw Error('Không đọc được ảnh '+file.name+'.'); }
      try {
        var scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height)), canvas=document.createElement('canvas');
        canvas.width=Math.max(1,Math.round(bitmap.width*scale));
        canvas.height=Math.max(1,Math.round(bitmap.height*scale));
        var context=canvas.getContext('2d',{alpha:false});
        context.fillStyle='#fff';
        context.fillRect(0,0,canvas.width,canvas.height);
        context.drawImage(bitmap,0,0,canvas.width,canvas.height);
        return canvas.toDataURL('image/jpeg',0.82);
      } finally { bitmap.close(); }
    }
    return {
      set(row) {
        saved=(row?.uploaded_images||[]).map(imageUrl).filter(Boolean);
        files=[];
        restore=false;
        input.value='';
        draw();
        say('imgMsg','');
      },
      async attach(payload) {
        if(files.length)payload.images=await Promise.all(files.map(encode));
        else if(restore)payload.images=[];
      },
    };
  }

  // LOAI PHONG
  if(byId('roomTypesBody')){
    var types=[], editing=null;
    var body=byId('roomTypesBody'), typeImages=imageEditor();
    async function load(){
      body.innerHTML='<tr><td colspan="6">Đang tải dữ liệu...</td></tr>';
      try{var res=await api('room_types.php','GET');types=res.data||[];
        body.innerHTML=types.map(function(t){return '<tr><td class="thumbcell">'+thumbnail(t.image_path)+'</td><td>'+esc(t.name)+(Number(t.is_active)===0?' <span class="badge b-mute">Ngừng sử dụng</span>':'')+'<div class="small mute">'+esc(t.amenities||'')+'</div></td><td>'+esc(t.capacity)+'</td><td>'+money(t.price)+'</td><td>'+esc(t.room_count)+'</td><td><button type="button" class="btn ghost sm" data-edit-type="'+t.id+'">Sửa</button> <button type="button" class="btn danger sm" data-delete-type="'+t.id+'">Xóa</button></td></tr>';}).join('')||'<tr><td colspan="6">Chưa có loại phòng.</td></tr>';
      }catch(e){body.innerHTML='<tr><td colspan="6">Không tải được dữ liệu: '+esc(e.message)+'</td></tr>';say('typeMsg',e.message,true);}
    }
    function reset(){editing=null;typeImages.set();byId('typeName').value='';byId('typeCap').value='';byId('typePrice').value='';byId('typeAmenities').value='';byId('typeName').disabled=false;byId('typeFormTitle').textContent='Thêm loại phòng';byId('saveTypeBtn').textContent='Thêm loại phòng';say('typeMsg','');}
    byId('saveTypeBtn').addEventListener('click',async function(){
      var data={name:byId('typeName').value.trim(),capacity:Number(byId('typeCap').value),price:Number(byId('typePrice').value),amenities:byId('typeAmenities').value.trim()};
      if(!data.name||!byId('typeCap').value||data.capacity<1||byId('typePrice').value===''||!Number.isFinite(data.price)||data.price<0){say('typeMsg','Vui lòng nhập tên, sức chứa lớn hơn 0 và giá không âm.',true);return;}
      if(editing!==null)data.id=editing;
      var button=byId('saveTypeBtn');button.disabled=true;try{var editingNow=editing!==null;await typeImages.attach(data);await api('room_types.php',editingNow?'PUT':'POST',data);reset();await load();say('typeMsg',editingNow?'Đã cập nhật loại phòng.':'Đã thêm loại phòng.');}
      catch(e){say('typeMsg',e.message,true);}finally{button.disabled=false;}
    });
    byId('resetTypeBtn').addEventListener('click',reset);
    body.addEventListener('click',async function(e){
      var edit=e.target.closest('[data-edit-type]'),del=e.target.closest('[data-delete-type]');
      if(edit){var t=types.find(function(x){return Number(x.id)===Number(edit.dataset.editType);});if(!t)return;editing=Number(t.id);typeImages.set(t);byId('typeName').value=t.name;byId('typeCap').value=t.capacity;byId('typePrice').value=t.price;byId('typeAmenities').value=t.amenities||'';byId('typeFormTitle').textContent='Sửa loại phòng';byId('saveTypeBtn').textContent='Lưu thay đổi';say('typeMsg','Đang sửa: '+t.name);}
      if(del&&confirm('Bạn có chắc muốn xóa loại phòng này? Không thể xóa nếu vẫn còn phòng sử dụng loại phòng đó.')){try{var dr=await api('room_types.php','DELETE',null,del.dataset.deleteType);if(editing===Number(del.dataset.deleteType))reset();await load();say('typeMsg',dr.message||'Đã xóa loại phòng.');}catch(err){say('typeMsg',err.message,true);}}
    });
    load();
  }

  // PHONG RIENG LE
  if(byId('roomsBody')){
    var rooms=[],editingRoom=null,roomTypes=[];var bodyR=byId('roomsBody');
    async function loadTypes(selected){var r=await api('room_types.php','GET');roomTypes=r.data||[];byId('roomType').innerHTML='<option value="">-- Chọn loại phòng --</option>'+roomTypes.map(function(t){return '<option value="'+t.id+'">'+esc(t.name)+'</option>';}).join('');if(selected)byId('roomType').value=String(selected);}
    async function loadRooms(){bodyR.innerHTML='<tr><td colspan="5">Đang tải dữ liệu...</td></tr>';try{var r=await api('rooms.php','GET');rooms=r.data||[];bodyR.innerHTML=rooms.map(function(x){return '<tr><td>'+esc(x.room_number)+'</td><td>'+esc(x.floor_number)+'</td><td>'+esc(x.room_type)+'</td><td>'+badge(x.status,x.status_code)+'</td><td><button type="button" class="btn ghost sm" data-edit-room="'+x.id+'">Sửa</button> <button type="button" class="btn danger sm" data-delete-room="'+x.id+'">Xóa</button></td></tr>';}).join('')||'<tr><td colspan="5">Chưa có phòng.</td></tr>';}catch(e){bodyR.innerHTML='<tr><td colspan="5">Không tải được dữ liệu: '+esc(e.message)+'</td></tr>';say('roomMsg',e.message,true);}}
    function resetRoom(){editingRoom=null;byId('roomNumber').value='';byId('roomFloor').value='';byId('roomType').value='';byId('roomStatus').value='Sẵn sàng';byId('roomFormTitle').textContent='Thêm phòng';byId('saveRoomBtn').textContent='Thêm phòng';say('roomMsg','');}
    byId('saveRoomBtn').addEventListener('click',async function(){var data={room_number:byId('roomNumber').value.trim(),floor_number:Number(byId('roomFloor').value),room_type_id:Number(byId('roomType').value),status:byId('roomStatus').value};if(!data.room_number||!byId('roomFloor').value||data.floor_number<1||!data.room_type_id){say('roomMsg','Vui lòng nhập số phòng, tầng và chọn loại phòng.',true);return;}if(editingRoom!==null)data.id=editingRoom;try{var wasEdit=editingRoom!==null;await api('rooms.php',wasEdit?'PUT':'POST',data);resetRoom();await loadRooms();say('roomMsg',wasEdit?'Đã cập nhật phòng.':'Đã thêm phòng.');}catch(e){say('roomMsg',e.message,true);}});
    byId('resetRoomBtn').addEventListener('click',resetRoom);
    bodyR.addEventListener('click',async function(e){var edit=e.target.closest('[data-edit-room]'),del=e.target.closest('[data-delete-room]');if(edit){var r=rooms.find(function(x){return Number(x.id)===Number(edit.dataset.editRoom);});if(!r)return;editingRoom=Number(r.id);byId('roomNumber').value=r.room_number;byId('roomFloor').value=r.floor_number;await loadTypes(r.room_type_id);byId('roomStatus').value=r.status;byId('roomFormTitle').textContent='Sửa thông tin phòng';byId('saveRoomBtn').textContent='Lưu thay đổi';say('roomMsg','Đang sửa phòng '+r.room_number+'.');}if(del&&confirm('Bạn có chắc muốn xóa phòng này?')){try{var dr=await api('rooms.php','DELETE',null,del.dataset.deleteRoom);await loadRooms();say('roomMsg',dr.message||'Đã xóa phòng.');}catch(err){say('roomMsg',err.message,true);}}});
    loadTypes().then(loadRooms).catch(function(e){say('roomMsg',e.message,true);});
  }

  // DICH VU
  if(byId('servicesBody')){
    var services=[],editingService=null;var bodyS=byId('servicesBody'), serviceImages=imageEditor();
    async function loadServices(){bodyS.innerHTML='<tr><td colspan="5">Đang tải dữ liệu...</td></tr>';try{var r=await api('services.php','GET');services=r.data||[];bodyS.innerHTML=services.map(function(s){return '<tr><td class="thumbcell">'+thumbnail(s.image_path)+'</td><td>'+esc(s.name)+'<div class="small mute">'+esc(s.description||'')+'</div></td><td>'+money(s.price)+'</td><td>'+badge(s.status,s.status_code)+'</td><td><button type="button" class="btn ghost sm" data-edit-service="'+s.id+'">Sửa</button> <button type="button" class="btn danger sm" data-delete-service="'+s.id+'">Xóa</button></td></tr>';}).join('')||'<tr><td colspan="5">Chưa có dịch vụ.</td></tr>';}catch(e){bodyS.innerHTML='<tr><td colspan="5">Không tải được dữ liệu: '+esc(e.message)+'</td></tr>';say('serviceMsg',e.message,true);}}
    function resetService(){editingService=null;serviceImages.set();byId('svcName').value='';byId('svcDesc').value='';byId('svcPrice').value='';byId('svcStatus').value='Đang cung cấp';byId('serviceFormTitle').textContent='Thêm dịch vụ';byId('saveServiceBtn').textContent='Thêm dịch vụ';say('serviceMsg','');}
    byId('saveServiceBtn').addEventListener('click',async function(){var data={name:byId('svcName').value.trim(),description:byId('svcDesc').value.trim(),price:Number(byId('svcPrice').value),status:byId('svcStatus').value};if(!data.name||byId('svcPrice').value===''||!Number.isFinite(data.price)||data.price<0){say('serviceMsg','Vui lòng nhập tên dịch vụ và đơn giá không âm.',true);return;}if(editingService!==null)data.id=editingService;var button=byId('saveServiceBtn');button.disabled=true;try{var wasEdit=editingService!==null;await serviceImages.attach(data);await api('services.php',wasEdit?'PUT':'POST',data);resetService();await loadServices();say('serviceMsg',wasEdit?'Đã cập nhật dịch vụ.':'Đã thêm dịch vụ.');}catch(e){say('serviceMsg',e.message,true);}finally{button.disabled=false;}});
    byId('resetServiceBtn').addEventListener('click',resetService);
    bodyS.addEventListener('click',async function(e){var edit=e.target.closest('[data-edit-service]'),del=e.target.closest('[data-delete-service]');if(edit){var s=services.find(function(x){return Number(x.id)===Number(edit.dataset.editService);});if(!s)return;editingService=Number(s.id);serviceImages.set(s);byId('svcName').value=s.name;byId('svcDesc').value=s.description||'';byId('svcPrice').value=s.price;byId('svcStatus').value=s.status;byId('serviceFormTitle').textContent='Sửa dịch vụ';byId('saveServiceBtn').textContent='Lưu thay đổi';say('serviceMsg','Đang sửa: '+s.name);}if(del&&confirm('Bạn có chắc muốn xóa dịch vụ này?')){try{var dr=await api('services.php','DELETE',null,del.dataset.deleteService);if(editingService===Number(del.dataset.deleteService))resetService();await loadServices();say('serviceMsg',dr.message||'Đã xóa dịch vụ.');}catch(err){say('serviceMsg',err.message,true);}}});
    loadServices();
  }
})();
