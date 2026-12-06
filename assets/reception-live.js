(() => {
 const api='../backend/api/',page=document.body.dataset.page,root=document.querySelector('[data-live-page]');
 const esc=v=>String(v??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 async function call(file,opts={}){const res=await fetch(api+file,{credentials:'same-origin',...opts,headers:{'Content-Type':'application/json',...(opts.headers||{})}}),data=await res.json();if(!res.ok)throw Error(data.error||'Yêu cầu thất bại');return data}
 async function token(){return (await call('auth.php')).csrf}
 function notice(text,bad=false){let n=document.querySelector('[data-live-message]');if(!n){n=document.createElement('div');n.dataset.liveMessage='';n.className='notice mt';(root||document.querySelector('#app')).prepend(n)}n.hidden=false;n.className='notice mt '+(bad?'n-warn':'n-ok');n.textContent=text}
 const date=x=>String(x||'').slice(0,10);
 async function boot(){try{
 if(page==='dashboard'){const z=await Promise.all([call('reports.php'),call('bookings.php')]),report=z[0].data,rows=z[1].data;document.querySelector('[data-stat="bookings"]').textContent=report.counts.bookings;document.querySelector('[data-stat="stays"]').textContent=report.counts.stays;document.querySelector('[data-stat="services"]').textContent=report.counts.service_requests;document.querySelector('[data-live-bookings]').innerHTML=rows.slice(0,10).map(x=>`<tr><td>${esc(x.booking_code)}</td><td>${esc(x.guest_name)}</td><td>${date(x.check_in_date)} \u2013 ${date(x.check_out_date)}</td><td>${esc(x.status)}</td></tr>`).join('')||'<tr><td colspan="4">Chưa có đặt phòng.</td></tr>'; }
 if (page==='booking-lookup') {
  root.innerHTML='<form data-search class="card mb booking-search"><input name="q" aria-label="Từ khóa" placeholder="Mã đặt phòng, tên khách hoặc SĐT"><select name="status" aria-label="Lọc trạng thái"><option value="">Tất cả trạng thái</option><option>Đã xác nhận</option><option>Đang lưu trú</option><option>Đã trả phòng</option><option>Đã hủy</option><option>Đã hoàn tất</option></select><button class="btn">Tra cứu</button></form><div data-results></div>';
  const form=root.querySelector('form');
  const results=root.querySelector('[data-results]');
  const badge={'Đã xác nhận':'b-ok','Đang lưu trú':'b-info','Đã trả phòng':'b-mute','Đã hủy':'b-bad','Đã hoàn tất':'b-mute'};

  async function load() {
   try {
    const fields=new FormData(form);
    const response=await call('bookings.php?q='+encodeURIComponent(fields.get('q')));
    const rows=response.data.map(booking=>{
     let status=booking.status;
     if(Number(booking.stay_active)) status='Đang lưu trú';
     else if(Number(booking.stay_checked_out) && (status==='Đã nhận phòng' || status==='Đang lưu trú')) status='Đã trả phòng';
     return {...booking,status};
    }).filter(booking=>!fields.get('status') || booking.status===fields.get('status'));

    results.innerHTML=`<div class="tw"><table><thead><tr><th>Mã</th><th>Khách</th><th>Nhận / trả</th><th>Trạng thái</th><th>Thao tác</th></tr></thead>
     <tbody>${rows.map(booking=>{
      const id=encodeURIComponent(booking.id);
      let actions='';
      if(booking.status==='Đã xác nhận') actions+=`<a class="btn ghost sm" href="booking-edit.html?id=${id}">Sửa</a> `;
      if(Number(booking.stay_pending)&&(booking.status==='Đã xác nhận'||Number(booking.stay_active))) actions+=`<a class="btn sm" href="checkin.html?id=${id}">Check-in</a> `;
      if(Number(booking.stay_active)) actions+=`<a class="btn sm" href="checkout.html?booking_id=${id}">Check-out</a>`;
      return `<tr><td>${esc(booking.booking_code)}</td><td>${esc(booking.guest_name)} · ${esc(booking.phone)}</td>
       <td>${date(booking.check_in_date)} – ${date(booking.check_out_date)}</td><td><span class="badge ${badge[booking.status]||'b-warn'}">${esc(booking.status)}</span></td><td>${actions}</td></tr>`;
     }).join('')||'<tr><td colspan="5">Không có đặt phòng phù hợp.</td></tr>'}</tbody></table></div>`;
   } catch(error) {
    notice(error.message,true);
   }
  }

  form.onsubmit=event=>{event.preventDefault();load();};
  await load();
 }
 if(page==='booking-edit'){
  const requestedId=new URLSearchParams(location.search).get('id')||'';
  root.innerHTML=`<section class="card mb"><label>Ch\u1ebf \u0111\u1ed9 thao t\u00e1c<select data-mode><option value="edit">Ch\u1ecdn \u0111\u01a1n \u0111\u1eb7t ph\u00f2ng c\u00f3 s\u1eb5n</option><option value="new">+ T\u1ea1o \u0111\u1eb7t ph\u00f2ng m\u1edbi t\u1ea1i qu\u1ea7y</option></select></label></section><form class="card" data-edit><div data-edit-fields><div class="f"><label>\u0110\u01a1n \u0111\u1eb7t ph\u00f2ng</label><select data-booking-select required><option value="">Ch\u1ecdn \u0111\u01a1n</option></select></div><div class="grid g2 mt"><div><span class="small mute">Kh\u00e1ch h\u00e0ng</span><p data-guest></p></div><div><span class="small mute">H\u1ea1ng ph\u00f2ng</span><p data-room-type></p></div></div><div class="row"><div class="f"><label>Ng\u00e0y nh\u1eadn</label><input name="check_in_date" type="date" required></div><div class="f"><label>Ng\u00e0y tr\u1ea3</label><input name="check_out_date" type="date" required></div></div><div class="f"><label>S\u1ed1 kh\u00e1ch</label><input name="guest_count" type="number" min="1" max="20" required></div><div data-stay-notice class="notice mt" hidden>\u0110\u01a1n \u0111ang l\u01b0u tr\u00fa; kh\u00f4ng th\u1ec3 \u0111i\u1ec1u ch\u1ec9nh ho\u1eb7c h\u1ee7y t\u1ea1i \u0111\u00e2y.</div></div><div data-new-fields hidden><div class="f"><label>Kh\u00e1ch h\u00e0ng</label><select data-guest-mode><option value="account">Ch\u1ecdn t\u00e0i kho\u1ea3n kh\u00e1ch h\u00e0ng</option><option value="walkin">Kh\u00e1ch v\u00e3ng lai</option></select></div><div class="f" data-account-field><label>T\u00e0i kho\u1ea3n kh\u00e1ch</label><select name="guest_user_id" data-customer><option value="">Ch\u1ecdn kh\u00e1ch h\u00e0ng</option></select></div><div data-walkin-fields hidden><div class="f"><label>T\u00ean kh\u00e1ch</label><input name="guest_name" maxlength="150"></div><div class="f"><label>S\u1ed1 \u0111i\u1ec7n tho\u1ea1i</label><input name="phone" maxlength="30" type="tel"></div></div><div class="f"><label>H\u1ea1ng ph\u00f2ng</label><select name="room_type_id" data-type required><option value="">Ch\u1ecdn h\u1ea1ng ph\u00f2ng</option></select></div><div class="row"><div class="f"><label>Ng\u00e0y nh\u1eadn</label><input name="new_check_in_date" type="date" required></div><div class="f"><label>Ng\u00e0y tr\u1ea3</label><input name="new_check_out_date" type="date" required></div></div><div class="f"><label>S\u1ed1 kh\u00e1ch</label><input name="new_guest_count" type="number" min="1" max="20" value="1" required></div></div><div class="row mt"><button class="btn" data-save>L\u01b0u thay \u0111\u1ed5i</button><button class="btn danger" type="button" data-cancel hidden>H\u1ee7y \u0111\u1eb7t ph\u00f2ng</button><a class="btn ghost" href="booking-lookup.html">Quay l\u1ea1i tra c\u1ee9u</a></div></form>`;
  const form=root.querySelector('[data-edit]'),mode=root.querySelector('[data-mode]'),editFields=root.querySelector('[data-edit-fields]'),newFields=root.querySelector('[data-new-fields]'),bookingSelect=root.querySelector('[data-booking-select]'),save=root.querySelector('[data-save]'),cancel=root.querySelector('[data-cancel]'),guestMode=root.querySelector('[data-guest-mode]'),accountField=root.querySelector('[data-account-field]'),walkin=root.querySelector('[data-walkin-fields]');
  const confirmed='\u0110\u00e3 x\u00e1c nh\u1eadn',inhouse='\u0110\u00e3 nh\u1eadn ph\u00f2ng';let selectedBooking=null;
  const options=await call('bookings.php?action=reception-options'),list=await call('bookings.php');const eligible=(list.data||[]).filter(b=>b.status===confirmed||b.status===inhouse);
  bookingSelect.innerHTML='<option value="">Ch\u1ecdn \u0111\u01a1n \u0111\u1eb7t ph\u00f2ng</option>'+eligible.map(b=>`<option value="${Number(b.id)}">${esc(b.booking_code)} - ${esc(b.guest_name)} (${esc(b.room_type||'Ch\u01b0a c\u00f3 h\u1ea1ng ph\u00f2ng')})</option>`).join('');
  root.querySelector('[data-customer]').innerHTML='<option value="">Ch\u1ecdn kh\u00e1ch h\u00e0ng</option>'+(options.customers||[]).map(c=>`<option value="${Number(c.id)}">${esc(c.full_name)} - ${esc(c.phone||c.email)}</option>`).join('');root.querySelector('[data-type]').innerHTML='<option value="">Ch\u1ecdn h\u1ea1ng ph\u00f2ng</option>'+(options.room_types||[]).map(t=>`<option value="${Number(t.id)}">${esc(t.name)} - ${Number(t.price).toLocaleString('vi-VN')}\u0111/\u0111\u00eam</option>`).join('');
  const showMode=()=>{const creating=mode.value==='new',editable=!!selectedBooking&&selectedBooking.status===confirmed;editFields.hidden=creating;newFields.hidden=!creating;editFields.querySelectorAll('input').forEach(x=>x.disabled=creating||!editable);bookingSelect.disabled=creating;newFields.querySelectorAll('input,select').forEach(x=>x.disabled=!creating);save.disabled=!creating&&!editable;cancel.hidden=creating||!editable;save.textContent=creating?'T\u1ea1o \u0111\u1eb7t ph\u00f2ng':'L\u01b0u thay \u0111\u1ed5i';};mode.onchange=showMode;guestMode.onchange=()=>{const walk=guestMode.value==='walkin';accountField.hidden=walk;walkin.hidden=!walk;root.querySelector('[name="guest_user_id"]').required=!walk;root.querySelector('[name="guest_name"]').required=walk;root.querySelector('[name="phone"]').required=walk;};guestMode.onchange();
  const loadBooking=async id=>{selectedBooking=null;cancel.hidden=true;root.querySelector('[data-stay-notice]').hidden=true;if(!id){root.querySelector('[data-guest]').textContent='';root.querySelector('[data-room-type]').textContent='';for(const f of ['check_in_date','check_out_date','guest_count']){form.elements[f].value='';form.elements[f].disabled=true;}save.disabled=true;return;}const b=(await call('bookings.php?id='+encodeURIComponent(id))).data;selectedBooking=b;root.querySelector('[data-guest]').textContent=b.guest_name;root.querySelector('[data-room-type]').textContent=(b.rooms||[]).map(r=>r.room_type).filter(Boolean).join(', ');form.elements.check_in_date.value=date(b.check_in_date);form.elements.check_out_date.value=date(b.check_out_date);form.elements.guest_count.value=b.guest_count;const editable=b.status===confirmed;for(const field of ['check_in_date','check_out_date','guest_count'])form.elements[field].disabled=!editable;save.disabled=!editable;cancel.hidden=!editable;root.querySelector('[data-stay-notice]').hidden=editable;};bookingSelect.onchange=()=>loadBooking(bookingSelect.value).catch(e=>notice(e.message,true));if(requestedId&&eligible.some(b=>String(b.id)===requestedId)){mode.value='edit';bookingSelect.value=requestedId;await loadBooking(requestedId)}else if(!requestedId){mode.value='edit'}showMode();
  form.onsubmit=async e=>{e.preventDefault();try{const csrf=await token();if(mode.value==='new'){const walkinMode=guestMode.value==='walkin',payload={action:'reception_create',room_type_id:Number(form.elements.room_type_id.value),check_in_date:form.elements.new_check_in_date.value,check_out_date:form.elements.new_check_out_date.value,guest_count:Number(form.elements.new_guest_count.value)};if(walkinMode){payload.guest_name=form.elements.guest_name.value;payload.phone=form.elements.phone.value}else payload.guest_user_id=Number(form.elements.guest_user_id.value);const out=await call('bookings.php',{method:'POST',headers:{'X-CSRF-Token':csrf},body:JSON.stringify(payload)});notice(out.message);location.href='booking-edit.html?id='+encodeURIComponent(out.data.id)}else{if(!selectedBooking)throw Error('Ch\u1ecdn \u0111\u01a1n \u0111\u1eb7t ph\u00f2ng tr\u01b0\u1edbc.');await call('bookings.php',{method:'PUT',headers:{'X-CSRF-Token':csrf},body:JSON.stringify({id:selectedBooking.id,check_in_date:form.elements.check_in_date.value,check_out_date:form.elements.check_out_date.value,guest_count:Number(form.elements.guest_count.value)})});notice('\u0110\u00e3 c\u1eadp nh\u1eadt \u0111\u1eb7t ph\u00f2ng.');}}catch(err){notice(err.message,true)}};
  cancel.onclick=async()=>{if(!selectedBooking||!confirm('X\u00e1c nh\u1eadn h\u1ee7y \u0111\u01a1n '+selectedBooking.booking_code+'?'))return;cancel.disabled=true;try{const out=await call('bookings.php',{method:'POST',headers:{'X-CSRF-Token':await token()},body:JSON.stringify({action:'cancel',id:selectedBooking.id})});notice(out.message);await call('bookings.php?action=reception-options');location.href='booking-lookup.html'}catch(err){notice(err.message,true);cancel.disabled=false}};
 }
 if(page==='checkin'){
  const params=new URLSearchParams(location.search);
  const initialId=params.get('id')||'', initialQ=params.get('q')||'';
  root.innerHTML=`<form class="card mb booking-search" data-find>
   <input name="q" aria-label="Mã đặt phòng, khách hoặc số phòng" placeholder="Mã đặt phòng, khách hoặc số phòng" value="${esc(initialQ)}">
   <button class="btn">Tìm</button></form><div data-results></div><div data-confirm></div>`;
  const search=root.querySelector('[data-find]');
  const results=root.querySelector('[data-results]'), confirmBox=root.querySelector('[data-confirm]');

  async function load(q){
   const response=await call('stays.php?q='+encodeURIComponent(q));
   const rows=response.data.filter(r=>['Đã xác nhận','Đã nhận phòng'].includes(r.booking_status)&&!r.stay_id);
   results.innerHTML=rows.map(r=>`<section class="card mb checkin-booking-row">
    <span>${esc(r.booking_code)} · ${esc(r.guest_name)} · Phòng ${esc(r.room_number)} · ${date(r.check_in_date)} – ${date(r.check_out_date)}</span>
    <button class="btn checkin-booking-action" type="button" data-stay="${Number(r.booking_id)}" data-booking-room="${Number(r.booking_room_id)}">Check-in</button>
   </section>`).join('')||'<div class="card">Không có lượt lưu trú phù hợp.</div>';
  }

  async function showConfirm(id, bookingRoomId){
   const query=new URLSearchParams({id});
   if(bookingRoomId)query.set('booking_room_id',bookingRoomId);
   const {data:b}=await call('stays.php?'+query);
   confirmBox.innerHTML=`<section class="card mb"><h2>Xác nhận thông tin nhận phòng</h2>
    <div class="grid g2"><p>Mã đơn<br><b>${esc(b.booking_code)}</b></p><p>Khách hàng<br><b>${esc(b.guest_name)}</b></p>
    <p>Hạng phòng<br><b>${esc(b.room_type)}</b></p><p>Ngày lưu trú<br><b>${date(b.check_in_date)} – ${date(b.check_out_date)}</b></p></div>
    <form data-confirm-form><label>Chọn số phòng trống thực tế để giao cho khách<select name="room_id" required>
    ${b.available_rooms.map(r=>`<option value="${Number(r.id)}" ${Number(r.id)===Number(b.current_room_id)?'selected':''}>Phòng ${esc(r.room_number)}</option>`).join('')}</select></label>
    <label class="mt">Số giấy tờ tùy thân<input name="identity_number" maxlength="50" required value="${esc(b.identity_number||'')}" placeholder="CCCD hoặc số hộ chiếu"></label>
    <button class="btn mt" ${b.available_rooms.length?'':'disabled'}>Xác nhận Check-in</button></form></section>`;
   if(!b.available_rooms.length)notice('Hiện không còn phòng trống phù hợp với hạng phòng của đơn này.',true);
   const form=confirmBox.querySelector('form');
   form.onsubmit=async event=>{
    event.preventDefault();
    const button=form.querySelector('button');
    button.disabled=true;
    const payload={action:'checkin',booking_id:Number(b.booking_id),booking_room_id:Number(b.booking_room_id),
     room_id:Number(form.elements.room_id.value),id_number:form.elements.identity_number.value};
    try{
     const response=await call('stays.php',{method:'POST',headers:{'X-CSRF-Token':await token()},body:JSON.stringify(payload)});
     notice(response.message);
     confirmBox.innerHTML='';
     await load(search.elements.q.value);
    }catch(error){notice(error.message,true);button.disabled=false;}
   };
  }

  results.onclick=event=>{
   const button=event.target.closest('[data-stay]');
   if(button)showConfirm(button.dataset.stay,button.dataset.bookingRoom).catch(error=>notice(error.message,true));
  };
  search.onsubmit=event=>{
   event.preventDefault();
   confirmBox.innerHTML='';
   load(search.elements.q.value).catch(error=>notice(error.message,true));
  };
  await load(initialQ);
  if(initialId)await showConfirm(initialId);
 }

 }catch(e){notice(e.message,true)}}
 if(root)boot();
})();
