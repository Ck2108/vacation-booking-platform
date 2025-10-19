
function startDateTime() {
  const el = document.getElementById('datetime');
  if(!el) return;
  function update(){
    const now = new Date();
    el.textContent = now.toLocaleString();
  }
  update();
  setInterval(update,1000);
}

function setupControls(){
  const fontSelect = document.getElementById('fontSizeSelect');
  const bgSelect = document.getElementById('bgColorSelect');
  const main = document.querySelector('.main');
  try{
    const savedBg = localStorage.getItem('bgColor');
    if(savedBg){ document.body.style.background = savedBg; }
  }catch(e){ }
  if(fontSelect){
    fontSelect.addEventListener('change',()=>{ main.style.fontSize = fontSelect.value + 'px'; });
  }
  if(bgSelect){
    try{
      const saved = localStorage.getItem('bgColor');
      if(saved){
        const opt = Array.from(bgSelect.options).find(o=>o.value === saved);
        if(opt) bgSelect.value = saved;
      }
    }catch(e){ }

    bgSelect.addEventListener('change',()=>{
      const v = bgSelect.value;
      document.body.style.background = v;
      try{ localStorage.setItem('bgColor', v); }catch(e){ }
    });
  }
}

const TEXAS_CITIES = ['houston','dallas','austin','san antonio','el paso','fort worth', 'plano', 'laredo', 'lubbock', 'garland', 'irving', 'amarillo', 'grand prairie', 'brownsville', 'pasadena', 'mesquite', 'mckinney', 'killeen', 'frisco', 'waco'];
const CALI_CITIES = ['los angeles','san francisco','san diego','sacramento','fresno','oakland', 'long beach', 'bakersfield', 'santa ana', 'san jose'];
function isValidStateCity(city){
  if(!city) return false;
  const c = city.trim().toLowerCase();
  return TEXAS_CITIES.includes(c) || CALI_CITIES.includes(c);
}

function validateContactForm(ev){
  ev.preventDefault();
  const f = ev.target;
  const fname = f.firstname.value.trim();
  const lname = f.lastname.value.trim();
  const phone = f.phone.value.trim();
  const email = f.email.value.trim();
  const genderNode = f.querySelector('input[name="gender"]:checked');
  const gender = genderNode ? genderNode.value : '';
  const comment = f.comment.value.trim();
  const errors = [];
  const nameRE = /^[A-Z][a-zA-Z]*$/; 
  if(!nameRE.test(fname)) errors.push('First name must be alphabetic and start with a capital letter.');
  if(!nameRE.test(lname)) errors.push('Last name must be alphabetic and start with a capital letter.');
  if(fname.toLowerCase() === lname.toLowerCase()) errors.push('First name and last name cannot be the same.');
  const phoneRE = /^\(\d{3}\)\s?\d{3}-\d{4}$/; 
  if(!phoneRE.test(phone)) errors.push('Phone must be in format (ddd) ddd-dddd.');
  const emailRE = /^[^@\s]+@[^@\s]+\.[^@\s]+$/;
  if(!emailRE.test(email)) errors.push('Email must be valid and contain @ and .');
  if(!gender) errors.push('Gender must be selected.');
  if(comment.length < 10) errors.push('Comment must be at least 10 characters.');
  const out = document.getElementById('contactErrors');
  out.innerHTML = '';
  if(errors.length){
    errors.forEach(e=>{ const p = document.createElement('p'); p.className='error'; p.textContent = e; out.appendChild(p); });
    return false;
  }
  const res = document.getElementById('contactResult');
  res.innerHTML = `<strong>Submitted</strong><div class='result'>Name: ${fname} ${lname}<br/>Phone: ${phone}<br/>Email: ${email}<br/>Gender: ${gender}<br/>Comment: ${comment}</div>`;
  return true;
}

function validateFlightsForm(ev){
  ev.preventDefault();
  const f = ev.target;
  const trip = f.trip.value; 
  const origin = f.origin.value.trim();
  const dest = f.destination.value.trim();
  const depart = f.depart.value; 
  const returnD = f.returnDate ? f.returnDate.value : '';
  const errors = [];
  const dateRE = /^\d{4}-\d{2}-\d{2}$/; 
  const nameRE = /^[A-Za-z ]+$/; 
  if(!depart) errors.push('Departure date is required.');
  else if(!dateRE.test(depart)) errors.push('Departure date format is invalid.');
  if(trip === 'round'){
    if(!returnD) errors.push('Return date is required for round-trip.');
    else if(!dateRE.test(returnD)) errors.push('Return date format is invalid.');
  }
  if(!origin) errors.push('Origin is required.');
  else if(!nameRE.test(origin)) errors.push('Origin must contain alphabetic characters only.');
  else if(!isValidStateCity(origin)) errors.push('Origin must be a city in Texas or California');
  if(!dest) errors.push('Destination is required.');
  else if(!nameRE.test(dest)) errors.push('Destination must contain alphabetic characters only.');
  else if(!isValidStateCity(dest)) errors.push('Destination must be a city in Texas or California');

  const min = new Date('2024-09-01');
  const max = new Date('2024-12-01');
  function checkDateRange(s, name){
    if(!dateRE.test(s)) return;
    const d = new Date(s + 'T00:00:00');
    if(isNaN(d)) { errors.push(name+' invalid date'); return; }
    if(d < min || d > max) errors.push(name+' must be between Sep 1, 2024 and Dec 1, 2024');
  }
  if(depart) checkDateRange(depart, 'Departure date');
  if(trip === 'round' && returnD) checkDateRange(returnD, 'Return date');
  ['adults','children','infants'].forEach(pn=>{
    const v = Number(f[pn].value);
    if(isNaN(v) || v < 0) errors.push(pn+' must be a number 0+');
    if(v > 4) errors.push('Number of '+pn+' cannot be more than 4');
  });
  const out = document.getElementById('flightsErrors'); out.innerHTML='';
  if(errors.length){ errors.forEach(e=>{ const p=document.createElement('p'); p.className='error'; p.textContent=e; out.appendChild(p); }); return false; }
  const res = document.getElementById('flightsResult');
  res.innerHTML = `<div class='result'><strong>Search info</strong><br/>Trip: ${trip}<br/>Origin: ${origin}<br/>Destination: ${dest}<br/>Departure: ${depart}${trip==='round'?'<br/>Return: '+returnD:''}<br/>Adults: ${f.adults.value}, Children: ${f.children.value}, Infants: ${f.infants.value}</div>`;
  return true;
}

function validateStaysForm(ev){
  ev.preventDefault();
  const f = ev.target;
  const city = f.city.value.trim();
  const checkin = new Date(f.checkin.value);
  const checkout = new Date(f.checkout.value);
  const min = new Date('2024-09-01');
  const max = new Date('2024-12-01');
  const errors = [];
  if(checkin < min || checkin > max) errors.push('Check-in must be between Sep 1 and Dec 1, 2024');
  if(checkout < min || checkout > max) errors.push('Check-out must be between Sep 1 and Dec 1, 2024');
  if(!isValidStateCity(city)) errors.push('City must be in Texas or California');
  const adults = Number(f.adults.value);
  const children = Number(f.children.value);
  const infants = Number(f.infants.value);
  const guestCount = adults + children;
  if(isNaN(adults) || isNaN(children) || isNaN(infants) || adults < 0 || children < 0 || infants < 0){
    errors.push('Number of guests must be non-negative numbers.');
  }
  if(guestCount === 0){
    if(infants > 0) errors.push('Infants must be accompanied by at least one adult.');
    else errors.push('Please enter at least one adult or child.');
  }
  if(infants > 0 && adults === 0) errors.push('Infants must be accompanied by at least one adult.');
  const out = document.getElementById('staysErrors'); out.innerHTML='';
  if(errors.length){ errors.forEach(e=>{ const p=document.createElement('p'); p.className='error'; p.textContent=e; out.appendChild(p); }); return false; }
  const roomsNeeded = guestCount > 0 ? Math.ceil(guestCount / 2) : 0;
  const res = document.getElementById('staysResult');
  res.innerHTML = `<div class='result'><strong>Stay search</strong><br/>City: ${city}<br/>Check-in: ${f.checkin.value}<br/>Check-out: ${f.checkout.value}<br/>Adults: ${f.adults.value}, Children: ${f.children.value}, Infants: ${f.infants.value}<br/>Rooms needed: ${roomsNeeded}</div>`;
  return true;
}

function showCarsResult(info){
  const out = document.getElementById('carsResult');
  out.innerHTML = `<div class='result'><strong>Car Search</strong><br/>City: ${info.city}<br/>Type: ${info.type}<br/>Check-in: ${info.checkin}<br/>Check-out: ${info.checkout}</div>`;
}

window.addEventListener('DOMContentLoaded',()=>{ startDateTime(); setupControls();
  const contact = document.getElementById('contactForm'); if(contact) contact.addEventListener('submit',validateContactForm);
  const flights = document.getElementById('flightsForm'); if(flights) flights.addEventListener('submit',validateFlightsForm);
  const stays = document.getElementById('staysForm'); if(stays) stays.addEventListener('submit',validateStaysForm);
  if(flights){
    try{
      const tripSel = flights.querySelector('select[name="trip"]');
      const returnInput = flights.querySelector('input[name="returnDate"]');
      if(tripSel && returnInput){
        const returnLabel = returnInput.closest('label') || returnInput.parentElement;
        function updateReturn(){
          if(tripSel.value === 'oneway'){
            returnLabel.style.display = 'none';
            returnInput.value = '';
            returnInput.removeAttribute('required');
            returnLabel.setAttribute('aria-hidden','true');
          } else {
            returnLabel.style.display = '';
            returnInput.setAttribute('required','');
            returnLabel.removeAttribute('aria-hidden');
          }
        }
        tripSel.addEventListener('change', updateReturn);
        updateReturn();
      }
    }catch(e){  }
  }
});
