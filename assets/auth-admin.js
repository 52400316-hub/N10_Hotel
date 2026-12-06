(function(){
  var API='../backend/api/', csrf='';
  function request(url,method,data){return fetch(API+url,{method:method,credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':csrf},body:data?JSON.stringify(data):undefined}).then(function(r){return r.json().then(function(x){if(!r.ok)throw Error(x.error||'Yêu cầu thất bại.');return x;});});}
  function notice(el,msg,bad){if(!el)return;el.textContent=msg;el.hidden=false;el.className='notice '+(bad?'n-warn':'n-info');}
  function msgNode(form){var n=form.parentNode.querySelector('[data-api-message]');if(!n){n=document.createElement('div');n.dataset.apiMessage='';form.parentNode.insertBefore(n,form);}return n;}
  function values(form){var o={};new FormData(form).forEach(function(v,k){o[k]=v;});return o;}
  function escape(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
  var login=document.getElementById('loginForm');if(login)login.addEventListener('submit',function(e){e.preventDefault();var d={action:'login',email:document.getElementById('email').value,password:document.getElementById('pw').value};request('auth.php','POST',d).then(function(x){csrf=x.csrf;var dest={admin:'../admin/accounts.html',customer:'../customer/home.html',receptionist:'../reception/dashboard.html',staff:'../service/tasks.html',manager:'../manager/reports.html'}[x.user.role]||'../customer/home.html';if(x.user.role==='customer'&&new URLSearchParams(location.search).get('next')==='booking-new')dest='../customer/booking-new.html';location.href=dest;}).catch(function(err){notice(document.getElementById('err'),err.message,true);});});
  var reg=document.getElementById('registerForm');if(reg)reg.addEventListener('submit',function(e){e.preventDefault();var i=reg.querySelectorAll('input'),d={full_name:i[0].value,email:i[1].value,phone:i[2].value,password:i[3].value,password_confirm:i[4].value};if(d.password!==d.password_confirm)return notice(msgNode(reg),'Mật khẩu nhập lại không khớp.',true);d.action='register';request('auth.php','POST',d).then(function(x){notice(msgNode(reg),x.message,false);setTimeout(function(){location.href='login.html';},900);}).catch(function(err){notice(msgNode(reg),err.message,true);});});
  var cp=document.getElementById('cpForm');if(cp)cp.addEventListener('submit',function(e){e.preventDefault();var i=cp.querySelectorAll('input'),d={current_password:i[0].value,new_password:i[1].value,password_confirm:i[2].value};if(d.new_password!==d.password_confirm)return notice(msgNode(cp),'Mật khẩu mới nhập lại không khớp.',true);d.action='change_password';request('auth.php','POST',d).then(function(x){notice(msgNode(cp),x.message,false);}).catch(function(err){notice(msgNode(cp),err.message,true);});});
  const accountForm=document.getElementById('accountForm');
  const accountRows=document.getElementById('accountsTable');
  const auditRows=document.getElementById('auditTable');
  if(accountForm||accountRows||auditRows){
    const session=request('auth.php','GET').then(result=>{
      if(!result.user)throw Error('Vui lòng đăng nhập.');
      if(result.user.role!=='admin')throw Error('Bạn không có quyền quản trị.');
      csrf=result.csrf;
    });
    if(accountForm)setupAccountForm(accountForm,session);
    if(accountRows)setupAccountList(accountRows,session);
    if(auditRows)setupAuditList(auditRows,session);
  }else{
    request('auth.php','GET').then(function(x){csrf=x.csrf||'';}).catch(function(){});
  }

  function setupAccountForm(form,session){
    const button=form.querySelector('button[type=submit]');
    const message=form.querySelector('[data-api-message]');
    session.then(()=>{button.disabled=false;}).catch(error=>notice(message,error.message,true));
    form.onsubmit=async event=>{
      event.preventDefault();
      button.disabled=true;
      try{
        const result=await request('admin_accounts.php','POST',values(form));
        form.reset();
        notice(message,result.message,false);
      }catch(error){notice(message,error.message,true);}
      finally{button.disabled=false;}
    };
  }

  function setupAccountList(body,session){
    const message=document.getElementById('accountsMessage');
    async function refresh(){
      await session;
      const {accounts}=await request('admin_accounts.php','GET');
      body.innerHTML=accounts.map(account=>{
        const active=Number(account.is_active)===1;
        return '<tr><td>'+escape(account.full_name)+'</td><td>'+escape(account.email)+'</td><td>'+escape(account.role_name)
          +'</td><td>'+escape(account.created_at)+'</td><td><span class="badge '+(active?'b-ok':'b-mute')+'">'+escape(account.status)
          +'</span></td><td><button type="button" class="btn ghost sm" data-edit="'+Number(account.id)+'" data-name="'+escape(account.full_name)
          +'" data-phone="'+escape(account.phone||'')+'">Sửa</button> <button type="button" class="btn sm" data-toggle="'+Number(account.id)
          +'" data-status="'+(active?'Khóa':'Hoạt động')+'">'+(active?'Khóa':'Mở khóa')+'</button></td></tr>';
      }).join('')||'<tr><td colspan="6">Chưa có tài khoản nhân viên.</td></tr>';
    }

    refresh().catch(error=>{
      body.innerHTML='<tr><td colspan="6">Không tải được tài khoản.</td></tr>';
      notice(message,error.message,true);
    });
    body.onclick=async event=>{
      const button=event.target.closest('[data-edit],[data-toggle]');
      if(!button)return;
      let method='POST',data={action:'status',id:Number(button.dataset.toggle),status:button.dataset.status};
      if(button.dataset.edit){
        const name=prompt('Họ tên',button.dataset.name);
        if(name===null)return;
        const phone=prompt('Điện thoại',button.dataset.phone);
        if(phone===null)return;
        method='PUT';
        data={id:Number(button.dataset.edit),full_name:name,phone};
      }
      button.disabled=true;
      try{
        const result=await request('admin_accounts.php',method,data);
        await refresh();
        notice(message,result.message,false);
      }catch(error){
        notice(message,error.message,true);
        button.disabled=false;
      }
    };
  }

  function setupAuditList(body,session){
    const form=document.getElementById('auditFilter'),message=document.getElementById('auditMessage');
    const email=document.getElementById('auditEmail'),action=document.getElementById('auditAction');
    const from=document.getElementById('auditFrom'),to=document.getElementById('auditTo');
    const paging=document.getElementById('auditPaging'),previous=document.getElementById('auditPrevious');
    const next=document.getElementById('auditNext'),pageLabel=document.getElementById('auditPage');
    const labels={LOGIN:'Đăng nhập',LOGOUT:'Đăng xuất',CREATE_ACCOUNT:'Tạo tài khoản',UPDATE_ACCOUNT:'Sửa tài khoản',
      LOCK_ACCOUNT:'Khóa tài khoản',UNLOCK_ACCOUNT:'Mở khóa tài khoản',CHECKIN:'Nhận phòng',CHECKOUT:'Trả phòng',
      PAYMENT:'Thanh toán',UPDATE_STATUS:'Đổi trạng thái',ASSIGN:'Phân công',CLAIM:'Nhận việc'};
    let filters=new URLSearchParams(),page=1,requestId=0;
    async function load(requestedPage){
      const id=++requestId;
      const query=new URLSearchParams(filters);
      query.set('page',requestedPage);
      query.set('limit',50);
      message.hidden=true;
      previous.disabled=next.disabled=true;
      try{
        await session;
        const result=await request('audit_logs.php?'+query,'GET');
        if(id!==requestId)return;
        action.replaceChildren(new Option('Tất cả',''),...result.actions.map(code=>new Option(labels[code]||code,code)));
        action.value=query.get('action')||'';
        body.innerHTML=result.logs.map(log=>'<tr><td>'+escape(log.created_at)+'</td><td>'+escape(log.email||'—')
          +'</td><td>'+escape(labels[log.action]||log.action)+'</td><td>'+escape(log.entity_type)+' '+escape(log.entity_id||'')
          +'</td><td>'+escape(log.details||'—')+'</td></tr>').join('')||'<tr><td colspan="5">Không có nhật ký phù hợp.</td></tr>';
        page=result.page;
        pageLabel.textContent='Trang '+page;
        paging.hidden=page===1&&!result.has_more;
        previous.disabled=page<=1;
        next.disabled=!result.has_more;
      }catch(error){
        if(id!==requestId)return;
        body.innerHTML='<tr><td colspan="5">Không tải được nhật ký.</td></tr>';
        paging.hidden=true;
        notice(message,error.message,true);
      }
    }
    form.onsubmit=event=>{
      event.preventDefault();
      filters=new URLSearchParams();
      Object.entries({email:email.value.trim(),action:action.value,from:from.value,to:to.value})
        .forEach(([key,value])=>{if(value)filters.set(key,value);});
      load(1);
    };
    previous.onclick=()=>load(page-1);
    next.onclick=()=>load(page+1);
    load(1);
  }

  document.querySelectorAll('[data-logout]').forEach(function(a){a.addEventListener('click',function(e){e.preventDefault();request('auth.php','POST',{action:'logout'}).finally(function(){location.href='../auth/login.html';});});});
})();
