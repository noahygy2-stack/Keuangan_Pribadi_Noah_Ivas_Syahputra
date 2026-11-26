(function(){
var CATS={in:["Gaji","Bonus","Usaha","Hadiah","Lainnya"],out:["Makanan","Transportasi","Belanja","Tagihan","Hiburan","Kesehatan","Pendidikan","Lainnya"]};
var KEY="keuangan-pribadi-v1";
function load(k,d){try{var v=localStorage.getItem(k);return v?JSON.parse(v):d}catch(e){return d}}
function save(k,v){try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}}
var data=load(KEY,[]),type="in";
var $=function(i){return document.getElementById(i)};
var rp=function(n){return new Intl.NumberFormat("id-ID",{style:"currency",currency:"IDR",maximumFractionDigits:0}).format(n)};
function esc(s){return String(s).replace(/[&<>"]/g,function(c){return{"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]})}
function today(){var d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")+"-"+String(d.getDate()).padStart(2,"0")}
$("dt").value=today();

function fillCat(){$("cat").innerHTML=CATS[type].map(function(c){return"<option>"+c+"</option>"}).join("")}
var all=[].concat(CATS.in,CATS.out).filter(function(c,i,a){return a.indexOf(c)===i});
$("fC").innerHTML='<option value="">Semua</option>'+all.map(function(c){return"<option>"+c+"</option>"}).join("");
function setType(t){type=t;$("tI").classList.toggle("on",t==="in");$("tO").classList.toggle("on",t==="out");fillCat()}
$("tI").onclick=function(){setType("in")};$("tO").onclick=function(){setType("out")};
fillCat();

$("add").onclick=function(){
 var a=parseFloat($("amt").value);
 if(!(a>0)){$("amt").focus();return}
 data.push({id:Date.now()+Math.random(),type:type,amount:a,cat:$("cat").value,date:$("dt").value||today(),note:$("nt").value.trim()});
 save(KEY,data);$("amt").value="";$("nt").value="";render();
};
["fT","fC","fM","fQ"].forEach(function(i){$(i).oninput=render});

function chart(){
 var now=new Date(),ms=[];
 for(var i=5;i>=0;i--){var d=new Date(now.getFullYear(),now.getMonth()-i,1);ms.push({k:d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0"),l:d.toLocaleDateString("id-ID",{month:"short"}),in:0,out:0})}
 data.forEach(function(t){var m=ms.filter(function(x){return x.k===t.date.slice(0,7)})[0];if(m)m[t.type]+=t.amount});
 var max=Math.max.apply(null,ms.map(function(m){return Math.max(m.in,m.out)}).concat([1]));
 var H=170,top=15,s="";
 for(var g=0;g<=3;g++){var y=top+H-H*g/3;s+='<line x1="48" x2="590" y1="'+y+'" y2="'+y+'" stroke="var(--bd)"/><text x="44" y="'+(y+4)+'" text-anchor="end">'+short(max*g/3)+'</text>'}
 var bw=24,step=90;
 ms.forEach(function(m,i){
  var x=60+i*step,hi=H*m.in/max,ho=H*m.out/max;
  s+='<rect x="'+x+'" y="'+(top+H-hi)+'" width="'+bw+'" height="'+hi+'" rx="3" fill="var(--in)"><title>'+m.l+" pemasukan: "+rp(m.in)+'</title></rect>';
  s+='<rect x="'+(x+bw+4)+'" y="'+(top+H-ho)+'" width="'+bw+'" height="'+ho+'" rx="3" fill="var(--out)"><title>'+m.l+" pengeluaran: "+rp(m.out)+'</title></rect>';
  s+='<text x="'+(x+bw+2)+'" y="'+(top+H+18)+'" text-anchor="middle">'+m.l+'</text>';
 });
 $("ch").innerHTML=s;
}
function short(n){if(n>=1e9)return(n/1e9).toFixed(1).replace(".0","")+"M";if(n>=1e6)return(n/1e6).toFixed(1).replace(".0","")+"jt";if(n>=1e3)return Math.round(n/1e3)+"rb";return Math.round(n)}

function render(){
 var i=0,o=0;data.forEach(function(t){t.type==="in"?i+=t.amount:o+=t.amount});
 $("sIn").textContent=rp(i);$("sOut").textContent=rp(o);
 var b=$("sBal");b.textContent=rp(i-o);b.className="v "+(i-o<0?"out":"");
 var ft=$("fT").value,fc=$("fC").value,fm=$("fM").value,fq=$("fQ").value.toLowerCase();
 var rows=data.filter(function(t){return(!ft||t.type===ft)&&(!fc||t.cat===fc)&&(!fm||t.date.slice(0,7)===fm)&&(!fq||(t.note+" "+t.cat).toLowerCase().indexOf(fq)>-1)})
  .sort(function(a,b){return b.date.localeCompare(a.date)||b.id-a.id});
 $("list").innerHTML=rows.length?rows.map(function(t){
  var c=t.type==="in"?"in":"out";
  return'<div class="it"><div class="dot '+c+'">'+(t.type==="in"?"+":"−")+'</div><div class="m"><b>'+esc(t.note||t.cat)+'</b><span>'+esc(t.cat)+" · "+new Date(t.date+"T00:00").toLocaleDateString("id-ID",{day:"numeric",month:"short",year:"numeric"})+'</span></div><div class="amt '+c+'">'+(t.type==="in"?"+":"−")+rp(t.amount)+'</div><button class="x" data-id="'+t.id+'" aria-label="Hapus">×</button></div>'
 }).join(""):'<div class="empty">Belum ada transaksi yang cocok.</div>';
 Array.prototype.forEach.call(document.querySelectorAll(".x"),function(btn){btn.onclick=function(){var id=btn.getAttribute("data-id");data=data.filter(function(t){return String(t.id)!==id});save(KEY,data);render()}});
 chart();
}
render();
})();