/* Customer booking and reception workflow pages backed by the PHP API. */
(() => {
  const api = '../backend/api/';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const money = n => new Intl.NumberFormat('vi-VN').format(Number(n || 0)) + ' ₫';
  const date = s => s ? new Date(s).toLocaleDateString('vi-VN') : '';
  async function call(file, opts={}) {
    const res=await fetch(api+file,{credentials:'same-origin',...opts,headers:{'Content-Type':'application/json',...(opts.headers||{})}});
    const data=await res.json();
    if(!res.ok) {
      const error=new Error(data.error||'Yêu cầu thất bại');
      error.status=res.status;
      throw error;
    }
    return data;
  }
  async function csrf(){return (await call('auth.php')).csrf;}
  function panel(title,html){const el=document.createElement('section');el.className='card mb';el.innerHTML=`<h2>${title}</h2>${html}<div class="notice mt" data-message hidden></div>`;(document.querySelector('.wrap')||document.querySelector('.main')||document.querySelector('#app'))?.prepend(el);return el;}
  function message(el,text,bad=false){const n=el.querySelector('[data-message]');n.hidden=false;n.className=`notice mt ${bad?'n-warn':'n-info'}`;n.textContent=text;}
  const page=document.body.dataset.page;
  if(page==='checkout') {
    const el=document.querySelector('[data-checkout]');
    const content=el.querySelector('[data-checkout-content]');
    const params=new URLSearchParams(location.search);
    const bookingId=params.get('booking_id') ?? params.get('id');
    const q=params.get('q') || '';
    el.querySelector('[name=q]').value=q;

    function renderCheckout(booking) {
      const active=booking.active_rooms;
      const invoice=booking.invoice;
      const items=booking.items.map(item=>`<tr><td>${esc(item.item_type)}</td><td>${esc(item.description)}</td>
        <td>${esc(Number(item.quantity))}${item.item_type==='Phòng'?' đêm':''}</td><td>${money(item.unit_price)}</td><td>${money(item.line_total)}</td></tr>`).join('');

      content.innerHTML=`<section class="card" aria-labelledby="checkout-heading">
        <h2 id="checkout-heading">${active.length?'Xác nhận trả phòng':'Đã trả phòng'}</h2>
        <div class="grid g2 mt">
          <p>Mã đặt phòng<br><b>${esc(booking.booking_code)}</b></p>
          <p>Khách hàng<br><b>${esc(booking.guest_name)}</b></p>
          <p>Ngày lưu trú<br><b>${date(booking.check_in_date)} – ${date(booking.check_out_date)}</b></p>
          ${active.length?`<p>Phòng sẽ trả<br><b>${active.map(room=>esc(room.room_number)+' · '+esc(room.room_type)).join(', ')}</b></p>`:''}
        </div>
        <h3 class="mt">Chi tiết tiền phòng và dịch vụ</h3>
        <div class="tw"><table><thead><tr><th>Loại</th><th>Nội dung</th><th>Số lượng</th><th>Đơn giá</th><th>Thành tiền</th></tr></thead>
          <tbody>${items||'<tr><td colspan="5">Chưa có chi phí.</td></tr>'}</tbody></table></div>
        ${!invoice&&!booking.items.some(item=>item.item_type==='Dịch vụ')?'<p class="small mute mt">Không có dịch vụ đã hoàn tất để tính phí.</p>':''}
        <p class="mt">Tổng tiền hóa đơn <b>${money(booking.total_amount)}</b></p>
        ${invoice?`<p>Mã hóa đơn <b>${esc(invoice.invoice_number)}</b></p>`:''}
        ${active.length?`<form data-confirm-checkout><button class="btn" type="submit">Xác nhận Check-out &amp; ${invoice?'dùng hóa đơn hiện có':'tạo hóa đơn'}</button></form>`:''}
        ${invoice&&!active.length?`<a class="btn" href="payment.html?invoice_id=${encodeURIComponent(invoice.id)}">Xem hóa đơn tại quầy</a>`:''}
        <a class="btn ghost" href="checkout.html">Danh sách lượt đang lưu trú</a>
      </section>`;

      const form=content.querySelector('[data-confirm-checkout]');
      if(!form) return;
      form.addEventListener('submit',async event=>{
        event.preventDefault();
        const button=form.querySelector('button');
        if(button.disabled) return;
        button.disabled=true;
        try {
          const result=await call('stays.php',{
            method:'POST',headers:{'X-CSRF-Token':await csrf()},
            body:JSON.stringify({action:'checkout',booking_id:booking.booking_id,quote_version:booking.quote_version})
          });
          renderCheckout(result.data);
          message(el,result.message);
        } catch(error) {
          if(error.status===409) await loadCheckout();
          message(el,error.message,true);
          button.disabled=false;
        }
      });
    }

    async function loadCheckout() {
      try {
        if(bookingId!==null) {
          if(!/^[1-9]\d*$/.test(bookingId)) throw new Error('Mã đặt phòng không hợp lệ.');
          const result=await call('stays.php?action=checkout&booking_id='+encodeURIComponent(bookingId));
          renderCheckout(result.data);
          return;
        }
        const result=await call('stays.php?q='+encodeURIComponent(q));
        const bookings=new Map();
        for(const room of result.data.filter(row=>Number(row.stay_active))) {
          if(!bookings.has(room.booking_id)) bookings.set(room.booking_id,{...room,rooms:[]});
          bookings.get(room.booking_id).rooms.push(room.room_number);
        }
        content.innerHTML=[...bookings.values()].map(booking=>`<section class="card mb checkin-booking-row">
          <span>${esc(booking.booking_code)} · ${esc(booking.guest_name)} · Phòng ${esc(booking.rooms.join(', '))}</span>
          <a class="btn checkin-booking-action" href="checkout.html?booking_id=${encodeURIComponent(booking.booking_id)}">Check-out</a>
        </section>`).join('')||'<div class="card">Không có lượt lưu trú phù hợp.</div>';
      } catch(error) {
        content.textContent='';
        message(el,error.message,true);
      }
    }

    loadCheckout();
  }
  if(page==='booking-history') {
    const body=document.querySelector('[data-bookings]');
    const note=document.querySelector('[data-booking-message]');
    const showError=error=>{
      const text=error&&error.message?error.message:'Không thể tải lịch sử đặt phòng.';
      if(body)body.innerHTML=`<tr><td colspan="6">${esc(text)}</td></tr>`;
      if(note){note.hidden=false;note.textContent=`Không tải được lịch sử đặt phòng: ${text}`;}
    };
    if(!body){showError(new Error('Không tìm thấy bảng lịch sử đặt phòng ([data-bookings]).'));return;}
    const statusClass=status=>({
      'Đã xác nhận':'b-ok','Đã nhận phòng':'b-info','Đang lưu trú':'b-info',
      'Đã hoàn tất':'b-mute','Đã hủy':'b-bad','Chờ xác nhận':'b-warn','Vắng mặt':'b-bad'
    }[status]||'b-mute');
    const datePart=value=>{const parts=String(value||'').slice(0,10).split('-');return parts.length===3&&parts.every(Boolean)?{day:parts[2],month:parts[1],year:parts[0]}:null;};
    const renderRows=rows=>{
      if(!rows.length){body.innerHTML='<tr><td colspan="6">Tài khoản chưa có đặt phòng nào.</td></tr>';return;}
      body.innerHTML=rows.map(b=>{
        const id=b.id==null?'':String(b.id),rawStatus=b.status==null?'':String(b.status);
        const status=rawStatus==='Đã nhận phòng'?'Đang lưu trú':rawStatus;
        const start=datePart(b.check_in_date),end=datePart(b.check_out_date);
        const range=start&&end?`${start.day}/${start.month} – ${end.day}/${end.month}/${end.year}`:'—';
        const amount=Number(b.total_amount),total=new Intl.NumberFormat('vi-VN').format(Number.isFinite(amount)?amount:0)+'đ';
        return `<tr><td>${esc(b.booking_code||'—')}</td><td>${esc(b.room_type||'—')}</td><td>${esc(range)}</td><td>${total}</td><td><span class="badge ${statusClass(status)}">${esc(status||'—')}</span></td><td>${id?`<a class="btn ghost sm" href="booking-detail.html?id=${encodeURIComponent(id)}">Chi tiết</a>`:''}</td></tr>`;
      }).join('');
    };
    const loadBookingHistory=async()=>{
      body.innerHTML='<tr><td colspan="6">Đang tải đặt phòng...</td></tr>';
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),15000);
      try {
        const result=await call('bookings.php',{signal:controller.signal});
        if(!result||!Array.isArray(result.data))throw Error('API không trả về danh sách đặt phòng hợp lệ.');
        renderRows(result.data.filter(b=>b&&typeof b==='object'));
        if(note)note.hidden=true;
      } catch(error) {
        showError(controller.signal.aborted?new Error('Hết thời gian tải. Hãy tải lại trang.'):error);
      } finally { clearTimeout(timeout); }
    };
    loadBookingHistory();
  }
  if(page==='booking-detail') {
    const el=panel('Chi ti\u1ebft \u0111\u1eb7t ph\u00f2ng','<div data-detail><p class="mute">\u0110ang t\u1ea3i th\u00f4ng tin...</p></div>');
    const id=new URLSearchParams(location.search).get('id')||'';
    const statusClass=status=>({ '\u0110\u00e3 x\u00e1c nh\u1eadn':'b-ok','\u0110\u00e3 nh\u1eadn ph\u00f2ng':'b-info','\u0110\u00e3 ho\u00e0n t\u1ea5t':'b-mute','\u0110\u00e3 h\u1ee7y':'b-bad','Ch\u1edd x\u00e1c nh\u1eadn':'b-warn','V\u1eafng m\u1eb7t':'b-bad' }[status]||'b-mute');
    const moneyVnd=value=>new Intl.NumberFormat('vi-VN').format(Number(value||0))+' VND';
    const dateVn=value=>{const p=String(value||'').slice(0,10).split('-');return p.length===3?p[2]+'/'+p[1]+'/'+p[0]:'';};
    const render=b=>{
      const rooms=Array.isArray(b.rooms)?b.rooms:[],services=Array.isArray(b.services)?b.services:[],invoices=Array.isArray(b.invoices)?b.invoices:[];
      const nights=Number(b.nights||0),total=Number(b.total_room_amount||rooms.reduce((sum,r)=>sum+Number(r.price_per_night||0)*nights,0));
      const statusHex=String(b.status||'');
      const canCancel=(statusHex==='\u0110\u00e3 x\u00e1c nh\u1eadn'||statusHex==='Ch\u1edd x\u00e1c nh\u1eadn');
      const canPrecheckin=statusHex==='\u0110\u00e3 x\u00e1c nh\u1eadn';
      const canRequestService=statusHex==='\u0110\u00e3 x\u00e1c nh\u1eadn'||statusHex==='\u0110\u00e3 nh\u1eadn ph\u00f2ng'||statusHex==='\u0110ang l\u01b0u tr\u00fa';
      const roomRows=rooms.map(r=>`<tr><td>${esc(r.room_type)}</td><td>${esc(r.room_number||'\u0110ang ph\u00e2n ph\u00f2ng')}</td><td>${moneyVnd(r.price_per_night)} / \u0111\u00eam</td><td>${moneyVnd(Number(r.price_per_night||0)*nights)}</td></tr>`).join('');
      const serviceRows=services.map(s=>`<tr><td>${esc(s.service_name)}</td><td>${esc(s.request_code)}</td><td>${esc(s.status)}</td><td>${esc(s.quantity)}</td><td>${moneyVnd(Number(s.unit_price||0)*Number(s.quantity||0))}</td></tr>`).join('');
      const invoiceCards=invoices.map(i=>`<section class="card mt"><div class="row"><b>${esc(i.invoice_number)}</b><span class="badge ${i.balance_due>0?'b-warn':'b-ok'}">${esc(i.status)}</span></div><p>T\u1ed5ng h\u00f3a \u0111\u01a1n: ${moneyVnd(i.total_amount)} \u00b7 \u0110\u00e3 thanh to\u00e1n: ${moneyVnd(i.paid_amount)} \u00b7 C\u00f2n l\u1ea1i: ${moneyVnd(i.balance_due)}</p>${(i.items||[]).map(line=>`<div class="small mute">${esc(line.description)} \u00b7 ${moneyVnd(line.line_total)}</div>`).join('')}${(i.payments||[]).length?'<h4 class="mt">Thanh to\u00e1n</h4>'+i.payments.map(p=>`<div class="small">${dateVn(p.paid_at)} \u00b7 ${esc(p.payment_method)} \u00b7 ${moneyVnd(p.amount)} \u00b7 ${esc(p.status)}</div>`).join(''):'<p class="small mute">Ch\u01b0a c\u00f3 giao d\u1ecbch thanh to\u00e1n.</p>'}</section>`).join('');
      el.querySelector('[data-detail]').innerHTML=`<div class="booking-detail-head"><div><div class="small mute">M\u00e3 \u0111\u1eb7t ph\u00f2ng</div><h2>${esc(b.booking_code)}</h2></div><span class="badge booking-detail-status ${statusClass(b.status)}">${esc(b.status)}</span></div>
      <div class="grid g3 mt"><section class="card"><div class="small mute">Nh\u1eadn / Tr\u1ea3</div><b>${dateVn(b.check_in_date)} \u2013 ${dateVn(b.check_out_date)}</b><div>${nights} \u0111\u00eam</div></section><section class="card"><div class="small mute">Kh\u00e1ch / Ph\u00f2ng</div><b>${esc(b.guest_count)} kh\u00e1ch \u00b7 ${rooms.length} ph\u00f2ng</b></section><section class="card"><div class="small mute">T\u1ed5ng ti\u1ec1n ph\u00f2ng</div><b>${moneyVnd(total)}</b></section></div>
      <section class="card mt"><h3>H\u1ea1ng ph\u00f2ng v\u00e0 \u0111\u01a1n gi\u00e1</h3><div class="tw"><table><thead><tr><th>H\u1ea1ng ph\u00f2ng</th><th>S\u1ed1 ph\u00f2ng d\u1ef1 ki\u1ebfn</th><th>\u0110\u01a1n gi\u00e1</th><th>Th\u00e0nh ti\u1ec1n</th></tr></thead><tbody>${roomRows||'<tr><td colspan="4">Ch\u01b0a c\u00f3 th\u00f4ng tin ph\u00f2ng.</td></tr>'}</tbody></table></div></section>
      <div class="grid g2 mt"><section class="card"><h3>Ng\u01b0\u1eddi nh\u1eadn ph\u00f2ng</h3><p><b>${esc(b.guest_name)}</b></p><p>${esc(b.phone||'Ch\u01b0a c\u1eadp nh\u1eadt s\u1ed1 \u0111i\u1ec7n tho\u1ea1i')}</p></section><section class="card"><h3>Ghi ch\u00fa</h3><p>${esc(b.special_requests||'Kh\u00f4ng c\u00f3 ghi ch\u00fa.')}</p></section></div>
      <section class="card mt"><h3>D\u1ecbch v\u1ee5 \u0111i k\u00e8m</h3>${serviceRows?`<div class="tw"><table><thead><tr><th>D\u1ecbch v\u1ee5</th><th>M\u00e3 y\u00eau c\u1ea7u</th><th>Tr\u1ea1ng th\u00e1i</th><th>S\u1ed1 l\u01b0\u1ee3ng</th><th>Th\u00e0nh ti\u1ec1n</th></tr></thead><tbody>${serviceRows}</tbody></table></div>`:'<p class="mute">Ch\u01b0a c\u00f3 d\u1ecbch v\u1ee5 ph\u00e1t sinh.</p>'}</section>
      <section class="card mt"><h3>H\u00f3a \u0111\u01a1n v\u00e0 thanh to\u00e1n</h3>${invoiceCards||'<p class="mute">Ch\u01b0a ph\u00e1t h\u00e0nh h\u00f3a \u0111\u01a1n cho \u0111\u1eb7t ph\u00f2ng n\u00e0y.</p>'}</section>
      <section class="card mt"><h3>Khai b\u00e1o tr\u01b0\u1edbc nh\u1eadn ph\u00f2ng</h3><p><span class="badge ${b.precheckin_status==='\u0110\u00e3 khai b\u00e1o'?'b-ok':'b-mute'}">${esc(b.precheckin_status||'Ch\u01b0a khai b\u00e1o')}</span>${b.expected_arrival_time?' \u00b7 Gi\u1edd \u0111\u1ebfn d\u1ef1 ki\u1ebfn: '+esc(String(b.expected_arrival_time).slice(0,5)):''}</p><p>${esc(b.precheckin_notes||'Ch\u01b0a c\u00f3 y\u00eau c\u1ea7u \u0111\u1eb7c bi\u1ec7t.')}</p></section>
      <div class="booking-detail-actions mt"><div class="booking-detail-action-group">${canPrecheckin?`<a class="btn booking-detail-action" href="pre-checkin.html?id=${encodeURIComponent(b.id)}">Pre-check-in</a>`:''}${canRequestService?`<a class="btn ghost booking-detail-action" href="service-request.html?booking_id=${encodeURIComponent(b.id)}">Y\u00eau c\u1ea7u d\u1ecbch v\u1ee5</a>`:''} ${canCancel?'<button class="btn danger booking-detail-action" data-cancel-booking>H\u1ee7y \u0111\u1eb7t ph\u00f2ng</button>':''}</div><a class="btn ghost booking-detail-action" href="booking-history.html">Quay l\u1ea1i l\u1ecbch s\u1eed \u0111\u1eb7t ph\u00f2ng</a></div>`;
      const cancel=el.querySelector('[data-cancel-booking]');if(cancel)cancel.onclick=async()=>{if(!confirm('B\u1ea1n c\u00f3 ch\u1eafc mu\u1ed1n h\u1ee7y \u0111\u1eb7t ph\u00f2ng n\u00e0y?'))return;cancel.disabled=true;try{const token=await csrf();const result=await call('bookings.php',{method:'POST',headers:{'X-CSRF-Token':token},body:JSON.stringify({action:'cancel',id:b.id})});render(result.data);message(el,result.message||'Đã hủy đặt phòng.',false);}catch(error){message(el,error.message,true);cancel.disabled=false;}};
    };
    call(`bookings.php?id=${encodeURIComponent(id)}`).then(x=>render(x.data)).catch(e=>message(el,e.message,true));
  }
  if(page==='booking-edit') {const el=panel('Cập nhật đặt phòng',`<form><label>Mã đặt phòng <input name="id" type="number" required></label><label>Ngày nhận <input name="check_in_date" type="date" required></label><label>Ngày trả <input name="check_out_date" type="date" required></label><label>Số khách <input name="guest_count" type="number" min="1" value="1"></label><button class="btn">Lưu cập nhật</button></form>`);el.querySelector('form').onsubmit=async e=>{e.preventDefault();try{await call('bookings.php',{method:'PUT',headers:{'X-CSRF-Token':await csrf()},body:JSON.stringify(Object.fromEntries(new FormData(e.currentTarget)))});message(el,'Đã cập nhật đặt phòng.')}catch(err){message(el,err.message,true)}};}
  if(page==='invoice'||page==='payment') {
    const isReception=page==='payment';
    const content=document.querySelector('[data-invoice-content]');
    const el=content||panel(isReception?'Thanh toán tại quầy':'Hóa đơn của tôi',`${isReception?'<form data-issue class="booking-search"><select name="booking_id" aria-label="Chọn lượt lưu trú hoặc đơn đặt phòng" required><option value="">Đang tải lượt lưu trú...</option></select><button class="btn" disabled>Tạo hóa đơn</button></form>':''}<div data-list class="mt">Đang tải hóa đơn...</div><div data-detail></div>`);
    if(content&&!content.querySelector('[data-message]')){const n=document.createElement('div');n.dataset.message='';n.className='notice mt';n.hidden=true;content.prepend(n);}
    let selectedInvoice=null;
    const badge=status=>status==='\u0110\u00e3 thanh to\u00e1n'?'b-ok':status==='Ch\u1edd thanh to\u00e1n'||status==='Thanh to\u00e1n m\u1ed9t ph\u1ea7n'?'b-warn':'b-mute';
    const showInvoice=async id=>{
      const i=(await call('invoices.php?id='+encodeURIComponent(id))).data;if(!i)throw Error('API không trả về chi tiết hóa đơn.');selectedInvoice=id;
      const paid=Number(i.is_paid)===1||Number(i.balance_due)<=0;
      const items=(i.items||[]).map(a=>`<tr><td>${esc(a.item_type)}</td><td>${esc(a.description)}</td><td>${esc(a.quantity)}</td><td>${money(a.unit_price)}</td><td>${money(a.line_total)}</td></tr>`).join('');
      el.querySelector('[data-detail]').innerHTML=`<section class="card mt"><div class="row"><h2>Chi ti\u1ebft h\u00f3a \u0111\u01a1n</h2><span class="badge ${badge(paid?'\u0110\u00e3 thanh to\u00e1n':i.status)}">${esc(paid?'\u0110\u00e3 thanh to\u00e1n':i.status)}</span></div><div class="grid g2 mt"><p><span class="mute">M\u00e3 h\u00f3a \u0111\u01a1n</span><br><b>${esc(i.invoice_number)}</b></p><p><span class="mute">M\u00e3 \u0111\u1eb7t ph\u00f2ng</span><br><b>${esc(i.booking_code)}</b></p><p><span class="mute">Kh\u00e1ch h\u00e0ng</span><br><b>${esc(i.guest_name)}</b></p><p><span class="mute">Ph\u00f2ng & h\u1ea1ng ph\u00f2ng</span><br><b>${esc(i.room_summary||'\u2014')}</b></p></div><h3 class="mt">B\u1ea3ng k\u00ea chi ti\u1ebft</h3><div class="tw"><table><thead><tr><th>Lo\u1ea1i</th><th>N\u1ed9i dung</th><th>S\u1ed1 l\u01b0\u1ee3ng</th><th>\u0110\u01a1n gi\u00e1</th><th>Th\u00e0nh ti\u1ec1n</th></tr></thead><tbody>${items||'<tr><td colspan="5">Ch\u01b0a c\u00f3 chi ti\u1ebft.</td></tr>'}</tbody></table></div><div class="grid g2 mt"><p>T\u1ea1m t\u00ednh: <b>${money(i.subtotal)}</b><br>Gi\u1ea3m gi\u00e1: ${money(i.discount_amount)}<br>Thu\u1ebf: ${money(i.tax_amount)}</p><p class="right">T\u1ed5ng c\u1ed9ng: <b>${money(i.total_amount)}</b><br>\u0110\u00e3 thanh to\u00e1n: ${money(i.paid_amount)}<br>C\u00f2n l\u1ea1i: <b>${money(i.balance_due)}</b></p></div></section>${isReception?(paid?`<section class="card mt"><h2>Ghi nh\u1eadn thanh to\u00e1n</h2><p><span class="badge b-ok">\u0110\u00e3 thanh to\u00e1n \u0111\u1ea7y \u0111\u1ee7</span></p></section>`:`<section class="card mt"><h2>Ghi nh\u1eadn thanh to\u00e1n</h2><form data-pay><input type="hidden" name="invoice_id" value="${i.id}"><div class="grid g2"><label>Ph\u01b0\u01a1ng th\u1ee9c<select name="payment_method"><option>Ti\u1ec1n m\u1eb7t</option><option>Chuy\u1ec3n kho\u1ea3n</option><option>Th\u1ebb</option></select></label><label>S\u1ed1 ti\u1ec1n<input name="amount" type="number" min="0.01" step="0.01" max="${Number(i.balance_due)}" value="${Number(i.balance_due)}" required></label></div><button class="btn mt">X\u00e1c nh\u1eadn thanh to\u00e1n</button></form></section>`):''}`;
      const pf=el.querySelector('[data-pay]');if(pf)pf.onsubmit=async e=>{e.preventDefault();try{await call('invoices.php',{method:'POST',headers:{'X-CSRF-Token':await csrf()},body:JSON.stringify({action:'pay',...Object.fromEntries(new FormData(pf))})});message(el,'\u0110\u00e3 ghi nh\u1eadn thanh to\u00e1n.');await render();await showInvoice(id);}catch(err){message(el,err.message,true)}};
    };
    const render=async()=>{
      if(isReception){const optionsResponse=await call('invoices.php?action=eligible-bookings'),options=Array.isArray(optionsResponse.data)?optionsResponse.data:[],issueForm=el.querySelector('[data-issue]'),select=issueForm&&issueForm.querySelector('select'),button=issueForm&&issueForm.querySelector('button');if(!select||!button)throw Error('Thiếu dropdown hoặc nút tạo hóa đơn trên trang thanh toán.');select.innerHTML='<option value="">'+(options.length?'Chọn lượt lưu trú / đơn đặt phòng':'Không có lượt lưu trú chưa lập hóa đơn')+'</option>'+options.map(b=>`<option value="${esc(b.id)}">${esc(b.booking_code)} - ${esc(b.guest_name)} (${esc(b.room_summary||'Phòng')})</option>`).join('');button.disabled=!options.length;}
      const list=el.querySelector('[data-list]'),detail=el.querySelector('[data-detail]');
      if(!list||!detail)throw Error('Thiếu vùng hiển thị danh sách hoặc chi tiết hóa đơn.');
      const x=await call('invoices.php'),rows=Array.isArray(x.data)?x.data:[];
      list.innerHTML=`<div class="tw"><table><thead><tr><th>MÃ HÓA ĐƠN</th><th>MÃ ĐƠN</th>${isReception?'<th>KHÁCH HÀNG</th>':''}<th>TỔNG TIỀN</th><th>TRẠNG THÁI</th><th>THAO TÁC</th></tr></thead><tbody>${rows.map(i=>`<tr><td>${esc(i.invoice_number||'—')}</td><td>${esc(i.booking_code||'—')}</td>${isReception?`<td>${esc(i.guest_name||'—')}</td>`:''}<td>${money(i.total_amount)}</td><td><span class="badge ${badge(Number(i.is_paid)===1?'Đã thanh toán':i.status)}">${esc(Number(i.is_paid)===1?'Đã thanh toán':i.status||'Chưa thanh toán')}</span></td><td><button class="btn sm" type="button" data-invoice="${esc(i.id)}">Xem</button></td></tr>`).join('')||`<tr><td colspan="${isReception?6:5}">Chưa có hóa đơn.</td></tr>`}</tbody></table></div>`;
      el.querySelectorAll('[data-invoice]').forEach(b=>b.onclick=()=>showInvoice(b.dataset.invoice));if(selectedInvoice)await showInvoice(selectedInvoice);
    };
    if(isReception){const issueForm=el.querySelector('[data-issue]');if(issueForm)issueForm.onsubmit=async e=>{e.preventDefault();try{const result=await call('invoices.php',{method:'POST',headers:{'X-CSRF-Token':await csrf()},body:JSON.stringify({action:'issue',...Object.fromEntries(new FormData(e.currentTarget))})});message(el,'Đã tạo hóa đơn.');await render();if(result.data?.id)await showInvoice(result.data.id);}catch(err){message(el,err.message,true)}};}
    render().then(async()=>{
      if(!isReception) return;
      const invoiceId=new URLSearchParams(location.search).get('invoice_id');
      if(invoiceId && /^[1-9]\d*$/.test(invoiceId)) await showInvoice(invoiceId);
    }).catch(e=>message(el,e.message,true));
  }
})();
