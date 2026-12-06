(() => {
  const api='../backend/api/auth.php';
  const labels={customer:'Khách hàng',receptionist:'Lễ tân',manager:'Quản lý',staff:'Nhân viên dịch vụ',admin:'Quản trị viên'};
  const name=document.querySelector('[data-profile="full_name"]'), phone=document.querySelector('[data-profile="phone"]'), email=document.querySelector('[data-profile="email"]'), role=document.querySelector('[data-profile="role"]'), form=document.querySelector('[data-staff-profile]'), msg=document.querySelector('[data-profile-message]');
  const show=(text,bad=false)=>{msg.hidden=false;msg.className='notice mt '+(bad?'n-warn':'n-ok');msg.textContent=text};
  fetch(api,{credentials:'same-origin'}).then(async r=>{const d=await r.json();if(!r.ok||!d.user)throw Error(d.error||'Vui lòng đăng nhập.');name.value=d.user.full_name||'';phone.value=d.user.phone||'';email.value=d.user.email||'';if(role)role.value=labels[d.user.role]||d.user.role;form.onsubmit=async e=>{e.preventDefault();try{const r=await fetch(api,{method:'PUT',credentials:'same-origin',headers:{'Content-Type':'application/json','X-CSRF-Token':d.csrf},body:JSON.stringify({full_name:name.value,phone:phone.value})}),x=await r.json();if(!r.ok)throw Error(x.error||'Không thể lưu hồ sơ.');show(x.message)}catch(err){show(err.message,true)}}}).catch(e=>show(e.message,true));
})();
