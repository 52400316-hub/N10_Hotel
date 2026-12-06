(function(){
 var api='../backend/api/', csrf='';
 function esc(v){return String(v==null?'':v).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
 function call(file,method,data,query){var opt={method:method,credentials:'same-origin',headers:{'Content-Type':'application/json'}};if(data){opt.headers['X-CSRF-Token']=csrf;opt.body=JSON.stringify(data);}return fetch(api+file+'.php'+(query||''),opt).then(function(r){return r.json().then(function(j){if(!r.ok)throw Error(j.error||'Yêu cầu thất bại');return j;});});}
 function msg(text,bad){var n=document.getElementById('apiMessage');if(!n){n=document.createElement('div');n.id='apiMessage';n.className='notice mt';var app=document.querySelector('#app');(document.querySelector('.wrap')||document.querySelector('.main')||app||document.body).prepend(n);}n.textContent=text;n.className='notice mt '+(bad?'n-warn':'n-info');}
 function boot(){call('auth','GET').then(function(x){csrf=x.csrf||'';if(!csrf)throw Error('Phiên đăng nhập đã hết hạn.');init();}).catch(function(e){msg(e.message,true);});}
 function init(){var page=document.body.dataset.page;
  if(page==='service-request')serviceRequestForm();
  if(page==='service-tracking'){serviceList('customer');var sentCode=new URLSearchParams(location.search).get('sent');if(sentCode)msg('Đã gửi yêu cầu dịch vụ thành công · '+sentCode+'.');}
  if(page==='service-assign')serviceList('reception');
  if(page==='dashboard')receptionDashboard();
  if(page==='tasks')staffTasks();
  if(page==='task-update')updatePage();
  if(page==='room-cleaning')cleaning();
  if(page==='notifications'||page==='staff-notifications')notifications();
  if(page==='reports')initReports();
  if(page==='room-board')roomBoard();
  if(page==='guests')guests();
 }
 function roomBoard(){var host=document.querySelector('[data-room-board]');if(!host)return;call('rooms','GET',null,'?view=management').then(function(x){var rows=x.data||[],floors={};rows.forEach(function(r){var k=String(r.floor_number||0);(floors[k]=floors[k]||[]).push(r);});host.innerHTML='';Object.keys(floors).sort(function(a,b){return Number(a)-Number(b);}).forEach(function(floor){var card=document.createElement('section');card.className='card mb';var title=document.createElement('h3');title.textContent='Tầng '+floor;var grid=document.createElement('div');grid.className='rooms';floors[floor].forEach(function(r){var status=r.status_code||'OTHER',label={READY:'Sẵn sàng',OCCUPIED:'Đang có khách',CLEANING:'Chờ dọn dẹp',MAINTENANCE:'Bảo trì'}[status]||r.status||'Khác',cls={READY:'a',OCCUPIED:'o',CLEANING:'c',MAINTENANCE:'m'}[status]||'',tile=document.createElement('div');tile.className='rm '+cls;tile.textContent=r.room_number;var small=document.createElement('small');small.textContent=label;tile.appendChild(small);tile.title=(r.room_type||'')+' · '+label;grid.appendChild(tile);});card.appendChild(title);card.appendChild(grid);host.appendChild(card);});if(!rows.length)host.innerHTML='<div class="card mute">Chưa có phòng trong danh mục.</div>';}).catch(function(e){host.innerHTML='<div class="notice n-warn">'+esc(e.message)+'</div>';});}
 async function guests(){
  const host=document.querySelector('[data-guests-list]'),status=document.querySelector('[data-guests-message]');
  try{
   const {data:rows}=await call('guests','GET');
   status.hidden=true;
   host.innerHTML='<div class="tw"><table><thead><tr><th>Khách hàng</th><th>Email</th><th>Điện thoại</th>'
    +'<th>Quốc tịch</th><th>Số đặt phòng</th><th>Lần đặt gần nhất</th><th>Hồ sơ</th></tr></thead><tbody>'
    +(rows.map(g=>'<tr><td>'+esc(g.full_name)+'</td><td>'+esc(g.email)+'</td><td>'+esc(g.phone||'—')
     +'</td><td>'+esc(g.nationality||'—')+'</td><td>'+esc(g.booking_count)+'</td><td>'+esc(g.last_booking_at||'—')
     +'</td><td><details><summary>Chi tiết</summary><dl class="kv"><dt>Ngày sinh</dt><dd>'+esc(g.date_of_birth||'—')
     +'</dd><dt>Giới tính</dt><dd>'+esc(g.gender||'—')+'</dd><dt>Địa chỉ</dt><dd>'+esc(g.address||'—')
     +'</dd></dl></details></td></tr>').join('')||'<tr><td colspan="7">Chưa có hồ sơ khách hàng.</td></tr>')+'</tbody></table></div>';
  }catch(error){
   status.className='notice n-warn';
   status.textContent=error.message;
  }
 }

 function receptionDashboard(){
  var today=new Date(),dateKey=[today.getFullYear(),String(today.getMonth()+1).padStart(2,'0'),String(today.getDate()).padStart(2,'0')].join('-');
  var dateLabel=new Intl.DateTimeFormat('vi-VN',{weekday:'long',day:'2-digit',month:'2-digit',year:'numeric'}).format(today);
  var dateNode=document.querySelector('[data-today]');if(dateNode)dateNode.textContent=dateLabel;
  function put(key,value){var node=document.querySelector('[data-stat="'+key+'"]');if(node)node.textContent=String(value);}
  function fail(error){var node=document.querySelector('[data-dashboard-message]');if(node){node.hidden=false;node.className='notice mt n-warn';node.textContent=error.message||'Không tải được dữ liệu tổng quan.';}}
  Promise.all([call('bookings','GET'),call('service_requests','GET'),call('rooms','GET',null,'?view=management')]).then(function(result){
   var bookings=result[0].data||[],requests=result[1].data||[],rooms=result[2].data||[];
   var arrivals=bookings.filter(function(b){return b.status==='Đã xác nhận'&&b.check_in_date===dateKey;});
   var checkouts=bookings.filter(function(b){return ['Đã xác nhận','Đã nhận phòng','Đang lưu trú'].indexOf(b.status)>=0&&String(b.check_out_date||'').slice(0,10)===dateKey;});
   var pending=requests.filter(function(r){return r.status_code==='NEW';});
   var ready=rooms.filter(function(r){return r.status_code==='READY';});
   put('checkins',arrivals.length);put('checkouts',checkouts.length);put('services',pending.length);put('ready',ready.length);put('room-total',rooms.length);
   var arrivalBody=document.querySelector('[data-arrival-rows]');if(arrivalBody)arrivalBody.innerHTML=arrivals.map(function(b){return '<tr><td>'+esc(b.booking_code)+'</td><td>'+esc(b.guest_name)+'</td><td>'+esc(b.room_type||'—')+'</td><td><a class="btn sm" href="checkin.html?q='+encodeURIComponent(b.booking_code)+'">Check-in</a></td></tr>';}).join('')||'<tr><td colspan="4">Không có khách chờ check-in hôm nay.</td></tr>';
   var serviceBody=document.querySelector('[data-pending-service-rows]');if(serviceBody)serviceBody.innerHTML=pending.map(function(r){return '<tr><td>'+esc(r.request_code)+'</td><td>'+esc(r.services)+'</td><td>'+esc(r.room_number||'—')+'</td><td><a class="btn sm" href="service-assign.html">Phân công</a></td></tr>';}).join('')||'<tr><td colspan="4">Không có yêu cầu chờ phân công.</td></tr>';
  }).catch(fail);
 }
 function serviceCatalog(){
  var grid=document.querySelector('[data-service-catalog]');if(!grid)return;
  call('services','GET').then(function(x){
   var rows=x.data||[];
   grid.innerHTML=rows.map(function(s){
    var image=String(s.image_path||'').trim()||'assets/images/services/room-service.jpg';if(!/^https?:\/\//i.test(image))image='../'+image.replace(/^\.\//,'').replace(/^\//,'');
    var price=Number(s.price||0),priceLabel=price>0?price.toLocaleString('vi-VN')+'đ'+(s.name==='Giặt ủi'?' / kg':s.name==='Xe đưa đón'?' / chuyến':''):((s.name==='Ăn uống tại phòng')?'Theo thực đơn':'Miễn phí');
    var isActive=!s.status_code||s.status_code==='ACTIVE',action=isActive?'<a class="btn sm" href="service-request.html?service_id='+encodeURIComponent(s.id)+'">Gửi yêu cầu</a>':'<button class="btn sm" type="button" disabled>Tạm ngừng</button>';
    return '<article class="card service-catalog-card"><img class="service-catalog-image" src="'+esc(image)+'" alt="'+esc(s.name)+'" loading="lazy"><h3>'+esc(s.name)+'</h3><p class="small mute service-catalog-description">'+esc(s.description||'')+'</p><div class="price service-catalog-price">'+esc(priceLabel)+'</div><div class="service-catalog-actions">'+action+'</div></article>';
   }).join('')||'<div class="card mute">Hiện chưa có dịch vụ khả dụng.</div>';
  }).catch(function(e){grid.innerHTML='<div class="notice n-warn">'+esc(e.message)+'</div>';});
 }
 function serviceRequestForm(){
  var bookingSelect=document.querySelector('[data-booking]'),serviceSelect=document.querySelector('[data-service]'),quantity=document.querySelector('[data-quantity]'),time=document.querySelector('[data-preferred-time]'),notes=document.querySelector('[data-notes]'),button=document.querySelector('[data-send-request]'),cost=document.querySelector('[data-service-cost]'),params=new URLSearchParams(location.search),requestedBooking=params.get('booking_id'),requestedService=params.get('service_id');
  if(!bookingSelect||!serviceSelect||!button)return;
  button.disabled=true;
  function setCost(){
   var item=serviceSelect.options[serviceSelect.selectedIndex],price=Number(item&&item.dataset.price||0),unit=item&&item.dataset.unit||'lượt';
   if(!cost)return;
   cost.textContent=price<=0?'Dịch vụ này được phục vụ miễn phí theo yêu cầu.':'Dịch vụ này có tính phí: '+price.toLocaleString('vi-VN')+'đ / '+unit+'. Chi phí được cộng vào hóa đơn sau khi dịch vụ hoàn thành.';
  }
  function sync(){button.disabled=!bookingSelect.value||!serviceSelect.value;setCost();}
  Promise.all([call('bookings','GET'),call('service_requests','GET')]).then(function(results){
   var bookingRows=results[0].data||[],serviceRows=results[1].services||[];
   bookingRows=bookingRows.filter(function(b){return Number(b.service_allowed)===1||['Đã xác nhận','Đang lưu trú','Đã nhận phòng'].indexOf(b.status)>=0;});
   bookingSelect.innerHTML='<option value="">Chọn lượt lưu trú</option>'+bookingRows.map(function(b){var type=b.room_type||'Hạng phòng';return '<option value="'+Number(b.id)+'">'+esc(b.booking_code)+' - '+esc(type)+' ('+esc(b.check_in_date)+' → '+esc(b.check_out_date)+')</option>';}).join('');
   serviceSelect.innerHTML='<option value="">Chọn dịch vụ</option>'+serviceRows.map(function(s){var name=String(s.name||''),unit=/Giặt ủi/i.test(name)?'kg':/Xe đưa đón/i.test(name)?'chuyến':/Ăn uống/i.test(name)?'đơn':'lượt';return '<option value="'+Number(s.id)+'" data-price="'+Number(s.price||0)+'" data-unit="'+unit+'">'+esc(name)+' · '+Number(s.price||0).toLocaleString('vi-VN')+'đ</option>';}).join('');
   if(requestedBooking&&bookingRows.some(function(b){return String(b.id)===requestedBooking;}))bookingSelect.value=requestedBooking;else if(bookingRows.length)bookingSelect.value=String(bookingRows[0].id);
   if(requestedService&&serviceRows.some(function(s){return String(s.id)===requestedService;}))serviceSelect.value=requestedService;else if(serviceRows.length)serviceSelect.value=String(serviceRows[0].id);
   if(!bookingRows.length)msg('Bạn chưa có lượt lưu trú ở trạng thái Đã xác nhận hoặc Đang lưu trú để gửi yêu cầu dịch vụ.',true);
   bookingSelect.addEventListener('change',sync);serviceSelect.addEventListener('change',sync);sync();
  }).catch(function(e){msg(e.message,true);});
  button.onclick=function(){
   if(button.disabled)return;
   button.disabled=true;
   call('service_requests','POST',{action:'create',booking_id:Number(bookingSelect.value),service_id:Number(serviceSelect.value),quantity:Number(quantity&&quantity.value||1),preferred_time:time&&time.value||'',note:notes&&notes.value||''})
    .then(function(result){var code=result.data&&result.data.request_code||'';location.href='service-tracking.html?sent='+encodeURIComponent(code);})
    .catch(function(e){msg(e.message,true);sync();});
  };
 }
 function requestForm(){
  var sel=document.querySelector('[data-booking]'),service=document.querySelector('[data-service]'),btn=document.querySelector('[data-send-request]'),params=new URLSearchParams(location.search),requestedBooking=params.get('booking_id'),requestedService=params.get('service_id');
  if(btn)btn.disabled=true;
  call('service_requests','GET').then(function(data){
   if(!sel||!service)return;
   var bookings=data.bookings||[],services=data.services||[];
   if(requestedService&&services.some(function(v){return String(v.id)===requestedService;}))setTimeout(function(){service.value=requestedService;service.dispatchEvent(new Event('change'));},0);
   sel.innerHTML='<option value="">Chọn đơn đã xác nhận hoặc đang lưu trú</option>'+bookings.map(function(b){return '<option value="'+b.id+'">'+esc(b.booking_code)+' · '+esc(b.check_in_date)+' – '+esc(b.check_out_date)+' · '+esc(b.status)+'</option>';}).join('');
   service.innerHTML='<option value="">Chọn dịch vụ</option>'+services.map(function(v){return '<option value="'+v.id+'" data-price="'+v.price+'">'+esc(v.name)+' · '+Number(v.price).toLocaleString('vi-VN')+'đ</option>';}).join('');
   if(requestedBooking&&bookings.some(function(b){return String(b.id)===requestedBooking;}))sel.value=requestedBooking;
   else if(requestedBooking)msg('Đơn này đã hủy, hoàn tất hoặc không còn ở trạng thái được yêu cầu dịch vụ.',true);
   if(!bookings.length)msg('Bạn chưa có đơn đặt phòng đã xác nhận hoặc đang lưu trú để yêu cầu dịch vụ.',true);
   var syncButton=function(){if(btn)btn.disabled=!sel.value||!service.value;};
   sel.addEventListener('change',syncButton);service.addEventListener('change',syncButton);syncButton();
  }).catch(function(e){msg(e.message,true);});
  if(btn)btn.onclick=function(){if(!sel||!sel.value||!service||!service.value)return msg('Vui lòng chọn đơn lưu trú và dịch vụ hợp lệ.',true);btn.disabled=true;call('service_requests','POST',{action:'create',booking_id:Number(sel.value),service_id:Number(service.value),quantity:Number(document.querySelector('[data-quantity]').value||1),notes:document.querySelector('[data-notes]').value}).then(function(x){msg('Đã gửi yêu cầu '+x.data.request_code);}).catch(function(e){msg(e.message,true);btn.disabled=false;});};
 }
 function serviceList(mode){call('service_requests','GET',null,mode==='staff'?'?mine=1':'').then(function(x){var marker=document.querySelector('[data-service-rows]');if(!marker)return;var body=marker.closest('tbody'),rows=x.data||[],labels={NEW:'Ch\u1edd ph\u00e2n c\u00f4ng',ASSIGNED:'\u0110\u00e3 ph\u00e2n c\u00f4ng',IN_PROGRESS:'\u0110ang x\u1eed l\u00fd',DONE:'Ho\u00e0n t\u1ea5t',CANCELLED:'\u0110\u00e3 h\u1ee7y'},classes={NEW:'b-warn',ASSIGNED:'b-info',IN_PROGRESS:'b-info',DONE:'b-ok',CANCELLED:'b-mute'};body.innerHTML=rows.map(function(r){var code=r.status_code||'OTHER',status=labels[code]||r.status||'',badge='<span class="badge '+(classes[code]||'b-mute')+'">'+esc(status)+'</span>',action='';if(mode==='reception'){var assignment=r.assigned_to_name?'<b>'+esc(r.assigned_to_name)+'</b>':'<span class="mute">Ch\u01b0a ph\u00e2n c\u00f4ng</span>';var isWaiting=code==='NEW';action=isWaiting?'<select data-assignee="'+r.id+'"><option value="">Ch\u1ecdn nh\u00e2n vi\u00ean</option>'+(x.staff||[]).map(function(v){return '<option value="'+v.id+'">'+esc(v.full_name)+'</option>';}).join('')+'</select> <button class="btn sm" data-assign="'+r.id+'">Ph\u00e2n c\u00f4ng</button> <button class="btn ghost sm" data-cancel="'+r.id+'">H\u1ee7y</button>':'<span class="badge '+(classes[code]||'b-mute')+'">'+(code==='ASSIGNED'?'\u0110\u00e3 giao vi\u1ec7c':esc(status))+'</span>';return '<tr><td>'+esc(r.request_code)+'</td><td>'+esc(r.services)+'</td><td>'+esc(r.room_number||'\u2014')+'</td><td>'+esc(r.guest_name)+'</td><td>'+esc(r.requested_at)+'</td><td>'+assignment+'<br>'+badge+'</td><td>'+action+'</td></tr>';}if(mode==='customer')return '<tr><td>'+esc(r.request_code)+'</td><td>'+esc(r.services)+'</td><td>'+esc(r.requested_at)+'</td><td>'+badge+'</td><td></td></tr>';return '<tr><td>'+esc(r.request_code)+'</td><td>'+esc(r.services)+'</td><td>'+esc(r.room_number||'\u2014')+'</td><td>'+esc(r.guest_name)+'</td><td>'+esc(r.requested_at)+'</td><td>'+badge+'</td><td>'+action+'</td></tr>';}).join('')||'<tr><td colspan="'+(mode==='customer'?5:7)+'">Ch\u01b0a c\u00f3 y\u00eau c\u1ea7u.</td></tr>';document.querySelectorAll('[data-assign]').forEach(function(b){b.onclick=function(){var id=b.dataset.assign,staff=document.querySelector('[data-assignee="'+id+'"]').value;if(!staff)return msg('H\u00e3y ch\u1ecdn nh\u00e2n vi\u00ean.',true);call('service_requests','POST',{action:'assign',id:Number(id),assigned_to:Number(staff)}).then(function(){location.reload();}).catch(function(e){msg(e.message,true);});};});document.querySelectorAll('[data-cancel]').forEach(function(b){b.onclick=function(){call('service_requests','POST',{action:'status',id:Number(b.dataset.cancel),status:'\u0110\u00e3 h\u1ee7y'}).then(function(){location.reload();}).catch(function(e){msg(e.message,true);});};});}).catch(function(e){msg(e.message,true);});}
 function staffStatusAction(code){
  if(code==='ASSIGNED')return {status:'Đang xử lý',label:'Bắt đầu xử lý'};
  if(code==='IN_PROGRESS')return {status:'Hoàn tất',label:'Hoàn tất'};
  return null;
 }
 async function staffTasks(){
  const body=document.querySelector('[data-staff-tasks]');
  try{
   const {data:rows}=await call('service_requests','GET',null,'?mine=1');
   body.innerHTML=rows.map(r=>{
    const id=Number(r.id),next=staffStatusAction(r.status_code);
    const badge={ASSIGNED:'b-info',IN_PROGRESS:'b-warn',DONE:'b-ok'}[r.status_code]||'b-mute';
    return '<tr><td>'+esc(r.request_code)+'</td><td>'+esc(r.services||'—')+'</td><td>'+esc(r.room_number||'—')
     +'</td><td>'+esc(r.guest_name)+'</td><td>'+esc(r.requested_at)+'</td><td><span class="badge '+badge+'">'+esc(r.status)
     +'</span></td><td>'+(next?'<button type="button" class="btn sm" data-task-id="'+id+'">'+next.label+'</button> ':'')
     +'<a class="btn ghost sm" href="task-update.html?id='+id+'">Chi tiết</a></td></tr>';
   }).join('')||'<tr><td colspan="7">Chưa có yêu cầu dịch vụ được giao.</td></tr>';
   body.querySelectorAll('[data-task-id]').forEach(button=>{
    button.onclick=async()=>{
     const id=Number(button.dataset.taskId), task=rows.find(r=>Number(r.id)===id);
     button.disabled=true;
     try{
      const result=await call('service_requests','POST',{action:'status',id,status:staffStatusAction(task.status_code).status});
      await staffTasks();
      msg(result.message);
     }catch(error){button.disabled=false;msg(error.message,true);}
    };
   });
  }catch(error){body.innerHTML='<tr><td colspan="7">'+esc(error.message)+'</td></tr>';}
 }

 async function cleaning(){
  const body=document.querySelector('[data-cleaning-rows]');
  try{
   const {data:rows}=await call('housekeeping','GET',null,'?mine=1');
   body.innerHTML=rows.map(r=>{
    const claim=r.assigned_to==null, pending=r.status_code==='PENDING';
    const label=claim?'Nhận việc':pending?'Bắt đầu dọn':r.task_type==='Bổ sung vật dụng'?'Hoàn tất':'Xác nhận vệ sinh xong';
    return '<tr><td>'+esc(r.room_number)+'</td><td>'+esc(r.floor_number)+'</td><td>'+esc(r.task_type)
     +'</td><td>'+esc(r.scheduled_at||'—')+'</td><td>'+esc(r.status)+'</td><td><button type="button" class="btn sm" data-clean="'+Number(r.id)+'">'+label+'</button></td></tr>';
   }).join('')||'<tr><td colspan="6">Không có công việc vệ sinh đang chờ hoặc đang làm.</td></tr>';
   body.querySelectorAll('[data-clean]').forEach(button=>{
    button.onclick=async()=>{
     const task=rows.find(r=>Number(r.id)===Number(button.dataset.clean));
     const data={id:Number(task.id),action:task.assigned_to==null?'claim':'status'};
     if(data.action==='status')data.status=task.status_code==='PENDING'?'Đang làm':'Hoàn tất';
     button.disabled=true;
     try{
      const result=await call('housekeeping','POST',data);
      await cleaning();
      msg(result.message);
     }catch(error){button.disabled=false;msg(error.message,true);}
    };
   });
  }catch(error){body.innerHTML='<tr><td colspan="6">'+esc(error.message)+'</td></tr>';}
 }

 function notifications(){call('notifications','GET').then(function(x){var list=document.querySelector('[data-notification-list]');if(!list)return;var rows=x.data||[];list.innerHTML=rows.map(function(n){return '<li class="'+(n.is_read?'rd':'')+'" data-notice="'+n.id+'"><span class="dot"></span><div><div>'+esc(n.title)+' — '+esc(n.message)+'</div><div class="small mute">'+esc(n.created_at)+(n.is_read?'':' · <button class="btn ghost sm" data-read="'+n.id+'">Đánh dấu đã đọc</button>')+'</div></div></li>';}).join('')||'<li>Chưa có thông báo.</li>';document.querySelectorAll('[data-read]').forEach(function(b){b.onclick=function(){call('notifications','POST',{id:Number(b.dataset.read)}).then(notifications).catch(function(e){msg(e.message,true);});};});}).catch(function(e){msg(e.message,true);});}
 async function updatePage(){
  const id=Number(new URLSearchParams(location.search).get('id'));
  const title=document.querySelector('[data-request-title]'),meta=document.querySelector('[data-request-meta]');
  const details=document.querySelector('[data-request-detail]'),form=document.querySelector('[data-request-form]');
  const status=document.querySelector('[data-request-status]'),notes=document.querySelector('[data-request-notes]');
  const button=document.querySelector('[data-update-request]');
  if(!Number.isSafeInteger(id)||id<1){meta.textContent='Hãy chọn yêu cầu từ danh sách công việc.';return;}

  async function load(){
   const {data}=await call('service_requests','GET',null,'?mine=1&id='+id);
   const row=data[0];
   if(!row)throw Error('Không tìm thấy yêu cầu được giao.');
   const next=staffStatusAction(row.status_code);
   const fields={'Dịch vụ':row.services,'Phòng':row.room_number,'Khách':row.guest_name,
    'Ghi chú của khách':row.notes,'Trạng thái':row.status,'Kết quả xử lý':row.result_notes,'Hoàn tất lúc':row.completed_at};
   title.textContent='Yêu cầu '+row.request_code;
   meta.textContent=row.booking_code;
   details.innerHTML=Object.entries(fields).map(([label,value])=>'<dt>'+label+'</dt><dd>'+esc(value||'—')+'</dd>').join('');
   form.hidden=!next;
   if(next){
    status.textContent=next.status;
    notes.value=row.result_notes||'';
    button.disabled=false;
    button.onclick=async()=>{
     if(!notes.reportValidity())return;
     button.disabled=true;
     try{
      const response=await call('service_requests','POST',{action:'status',id,status:next.status,result_notes:notes.value});
      await load();
      msg(response.message);
     }catch(error){button.disabled=false;msg(error.message,true);}
    };
   }
  }
  try{await load();}catch(error){meta.textContent=error.message;}
 }

 function initReports(){
  const from=document.querySelector('[data-from]'),to=document.querySelector('[data-to]');
  const form=document.querySelector('[data-report-filter]'),body=document.querySelector('[data-guest-rows]');
  const message=document.querySelector('[data-report-message]');
  let requestId=0;
  async function load(query){
   const id=++requestId;
   message.hidden=true;
   try{
    const {data}=await call('reports','GET',null,query);
    if(id!==requestId)return;
    if(!from.value)from.value=data.period.from;
    if(!to.value)to.value=data.period.to;
    const amount=value=>Number(value).toLocaleString('vi-VN')+' ₫';
    const values={
     occupancy:Number(data.occupancy_percent).toLocaleString('vi-VN',{maximumFractionDigits:2})+'%',
     'room-revenue':amount(data.room_revenue),'service-revenue':amount(data.service_revenue),
     'total-revenue':amount(data.revenue),'collected-revenue':amount(data.collected_revenue),
    };
    Object.entries(values).forEach(([key,value])=>document.querySelector('[data-report="'+key+'"]').textContent=value);
    body.innerHTML=data.current_guests.map(g=>'<tr><td>'+esc(g.booking_code)+'</td><td>'+esc(g.full_name)
     +'</td><td>'+esc(g.phone||'—')+'</td><td>'+esc(g.room_number)+'</td><td>'+esc(g.check_in_date)+' – '+esc(g.check_out_date)+'</td></tr>').join('')
     ||'<tr><td colspan="5">Hiện không có khách lưu trú.</td></tr>';
   }catch(error){
    if(id!==requestId)return;
    document.querySelectorAll('[data-report]').forEach(node=>node.textContent='—');
    body.innerHTML='<tr><td colspan="5">Không tải được danh sách khách đang lưu trú.</td></tr>';
    message.textContent=error.message;
    message.hidden=false;
   }
  }
  form.onsubmit=event=>{
   event.preventDefault();
   load('?'+new URLSearchParams(new FormData(form)));
  };
  load('');
 }
 if(document.body.dataset.page==='services')serviceCatalog();
 document.addEventListener('DOMContentLoaded',boot);
})();
