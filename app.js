const API = "";
const $ = id => document.getElementById(id);
const fallbackRestaurants = [
 {id:"amber",name:"Amber Table",cuisine:"North Indian",area:"Main Dining",description:"Comforting Indian favourites in a warm, elegant setting.",price:"₹₹",rating:4.7},
 {id:"coast",name:"Coastal Leaf",cuisine:"Coastal",area:"Window & Patio",description:"Fresh coastal flavours and relaxed patio dining.",price:"₹₹₹",rating:4.6},
 {id:"rooftop",name:"Sky & Spice",cuisine:"Fusion",area:"Rooftop Lounge",description:"Creative small plates with a beautiful rooftop atmosphere.",price:"₹₹₹",rating:4.8}
];
let currentRestaurants = fallbackRestaurants;
async function api(url, options={}) {
 const response = await fetch(API + url, {headers:{"Content-Type":"application/json"}, ...options});
 const data = await response.json();
 if (!response.ok) throw new Error(data.message || "Something went wrong.");
 return data;
}
async function loadRestaurants(){
 const q = encodeURIComponent($("search").value.trim()), cuisine=encodeURIComponent($("cuisine").value);
 try { currentRestaurants=await api(`/api/restaurants?q=${q}&cuisine=${cuisine}`); }
 catch(e) { currentRestaurants=fallbackRestaurants.filter(r=>(!q||`${r.name} ${r.cuisine}`.toLowerCase().includes(decodeURIComponent(q).toLowerCase()))&&(!cuisine||r.cuisine===decodeURIComponent(cuisine))); }
 $("restaurantList").innerHTML=currentRestaurants.length?currentRestaurants.map(r=>`<article class="restaurant"><div class="restaurant-visual">${r.id==="coast"?"❋":r.id==="rooftop"?"✧":"❦"}</div><div class="restaurant-body"><div class="meta">${r.cuisine} · ${r.area} · ★ ${r.rating}</div><h3>${r.name}</h3><p>${r.description}</p><div class="meta">${r.price} &nbsp; · &nbsp; Tables available</div><button class="primary" onclick="openBooking('${r.id}')">Reserve a table →</button></div></article>`).join(""):"<p>No restaurants match your search. Try another cuisine.";
}
async function openBooking(id){
 const r=currentRestaurants.find(x=>x.id===id)||fallbackRestaurants.find(x=>x.id===id);
 $("restaurantId").value=id;$("modalTitle").textContent=`Reserve at ${r.name}`;$("confirmation").innerHTML="";
 $("date").min=new Date().toISOString().slice(0,10);$("date").value=$("date").min;
 const tables=Array.from({length:8},(_,i)=>({id:`${id}-${i+1}`,number:i+1,zone:["Main Dining","Window & Patio","Rooftop Lounge","VIP Corner"][i%4]}));
 try {const remote=await api(`/api/tables?restaurantId=${id}`);if(remote.length)tables.splice(0,tables.length,...remote.map(t=>({id:t._id,number:t.number,zone:t.zone,status:t.status})));}
 catch(e){}
 function fill(){const zone=$("zone").value;const choices=tables.filter(t=>t.zone===zone&&t.status!=="maintenance");$("tableId").innerHTML=choices.map(t=>`<option value="${t.id}">Table ${t.number}</option>`).join("")||"<option value=''>No tables in this zone</option>";}
 $("zone").onchange=fill;fill();$("bookingModal").classList.add("show");
}
function closeModal(){$("bookingModal").classList.remove("show")}
$("bookingForm").addEventListener("submit",async e=>{
 e.preventDefault();
 const data={name:$("name").value.trim(),phone:$("phone").value.trim(),email:$("email").value.trim(),guests:$("guests").value,date:$("date").value,time:$("time").value,restaurantId:$("restaurantId").value,tableId:$("tableId").value,requests:$("requests").value,occasion:$("occasion").value};
 try{
  const result=await api("/api/bookings",{method:"POST",body:JSON.stringify(data)});
  $("confirmation").innerHTML=`<div class="success"><b>Reservation request confirmed!</b><p>Your booking code: <strong>${result.code}</strong></p><p>${result.restaurantName} · ${result.date} · ${result.time}</p>${result.demoMode?"<small>Demo mode: connect MongoDB to permanently save reservations.</small>":""}</div>`;
  $("bookingForm").reset();
 }catch(err){$("confirmation").innerHTML=`<p class="fine">${err.message}</p>`;}
});
async function findBookings(){
 const email=$("lookupEmail").value.trim();if(!email)return alert("Please enter your email address.");
 try{const rows=await api(`/api/bookings?email=${encodeURIComponent(email)}`);$("bookingResults").innerHTML=rows.length?rows.map(b=>`<div class="booking-row"><span><b>${b.restaurantName}</b><br>${b.date} · ${b.time} · ${b.guests} guest(s)<br>Code: ${b.code} · ${b.status}</span>${b.status==="confirmed"?`<button class="outline" onclick="cancelBooking('${b._id}')">Cancel</button>`:""}</div>`).join(""):"<p class='fine'>No saved bookings found. Saved booking lookup requires MongoDB mode.</p>";}
 catch(e){$("bookingResults").textContent=e.message;}
}
async function cancelBooking(id){if(!confirm("Cancel this reservation?"))return;try{await api(`/api/bookings/${id}/cancel`,{method:"PATCH"});findBookings();}catch(e){alert(e.message)}}
function openAdmin(){$("adminModal").classList.add("show")}
function closeAdmin(){$("adminModal").classList.remove("show")}
async function adminLogin(){
 try{await api("/api/admin/login",{method:"POST",body:JSON.stringify({email:$("adminEmail").value,password:$("adminPassword").value})});$("adminLogin").hidden=true;$("adminPanel").hidden=false;loadAdmin();}
 catch(e){alert(e.message)}
}
async function loadAdmin(){
 try{
  const [stats,rows]=await Promise.all([api("/api/admin/stats"),api("/api/admin/bookings")]);
  $("stats").innerHTML=`<div class="stat"><b>${stats.total}</b><span>Total bookings</span></div><div class="stat"><b>${stats.confirmed}</b><span>Confirmed</span></div><div class="stat"><b>${stats.cancelled}</b><span>Cancelled</span></div>`;
  $("adminBookings").innerHTML=rows.length?rows.map(b=>`<div class="booking-row"><span><b>${b.name}</b> · ${b.restaurantName}<br>${b.date} ${b.time} · ${b.guests} guest(s)<br>${b.code} · ${b.status}</span></div>`).join(""):"<p class='fine'>No saved reservations yet, or MongoDB is not connected.</p>";
 }catch(e){$("adminBookings").textContent=e.message}
}
loadRestaurants();