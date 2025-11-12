async function api(path, opts){ const res = await fetch(path, opts); return res.json(); }
document.addEventListener('DOMContentLoaded', ()=> {
  // users
  const createUserForm = document.getElementById('createUserForm');
  const usersList = document.getElementById('usersList');
  createUserForm.addEventListener('submit', async (e)=>{ e.preventDefault(); const fd = new FormData(createUserForm); const body = Object.fromEntries(fd.entries()); const r = await api('/api/users/create',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); alert(r.ok? 'تم الإنشاء':'خطأ: '+(r.error||'')); loadUsers(); });
  async function loadUsers(){ const r = await api('/api/users/list'); if(r.ok){ usersList.innerHTML = '<ul class="list-group">'+ r.users.map(u=>'<li class="list-group-item">'+u.username+' - '+u.role+'</li>').join('') +'</ul>'; } }
  loadUsers();

  // cars
  const addCarForm = document.getElementById('addCarForm'), carsList=document.getElementById('carsList');
  addCarForm.addEventListener('submit', async e=>{ e.preventDefault(); const form = new FormData(addCarForm); const r = await fetch('/api/cars',{method:'POST',body:form}); const j=await r.json(); alert(j.ok? 'تم إضافة السيارة':'خطأ'); loadCars(); });
  async function loadCars(){ const r=await api('/api/cars'); if(r.ok) carsList.innerHTML = '<ul class="list-group">'+ r.cars.map(c=>'<li class="list-group-item">'+c.make+' '+c.model+' - OMR '+c.price+' <small class="text-muted">ID:'+c.id+'</small></li>').join('')+'</ul>'; }
  loadCars();

  // offers & booking
  const createOfferForm = document.getElementById('createOfferForm'), offersList=document.getElementById('offersList');
  createOfferForm.addEventListener('submit', async e=>{ e.preventDefault(); const body=Object.fromEntries(new FormData(createOfferForm).entries()); const r=await api('/api/offers',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); alert(r.ok? 'تم إنشاء العرض':'خطأ'); loadOffers(); });
  const bookForm = document.getElementById('bookForm');
  bookForm.addEventListener('submit', async e=>{ e.preventDefault(); const body=Object.fromEntries(new FormData(bookForm).entries()); const r=await api('/api/offers/book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}); const j=await r.json(); alert(j.ok? 'تم الحجز':'خطأ: '+(j.error||'')); loadOffers(); });
  async function loadOffers(){ const r=await api('/api/offers'); if(r.ok) offersList.innerHTML = '<ul class="list-group">'+ r.offers.map(o=>'<li class="list-group-item">'+(o.title||o.type||'Booking')+' - '+(o.description|| (o.name?('Booking:'+o.name):''))+'</li>').join('') +'</ul>'; }
  loadOffers();

  // finance
  const providerSelect = document.getElementById('providerSelect'), financeForm=document.getElementById('financeForm'), financeResult=document.getElementById('financeResult');
  async function loadProviders(){ const r=await api('/api/finance/providers'); if(r.ok){ providerSelect.innerHTML = '<option value="">اختر البنك/الشركة</option>' + r.banks.concat(r.financeCompanies).map(p=>'<option value="'+p.id+'">'+p.name+' ('+p.annualRate+'%)</option>').join(''); } }
  financeForm.addEventListener('submit', async e=>{ e.preventDefault(); const body=Object.fromEntries(new FormData(financeForm).entries()); const r=await api('/api/finance/calculate',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({ price:body.price, downPayment:body.downPayment||0, tenureMonths: body.tenure||60, providerId: body.provider })}); if(r.ok){ financeResult.innerHTML = '<div class="alert alert-info">القسط الشهري: OMR '+ r.monthly +'<br>سعر الفائدة السنوي المستخدم: '+r.rate+'%<br>المبلغ المقترض: OMR '+r.principal+'</div>'; }else financeResult.innerText = 'خطأ: '+(r.error||''); });
  loadProviders();
});
