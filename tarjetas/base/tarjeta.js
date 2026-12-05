/* Tarjetas de contacto · HypercubedLabs
   Motor común: cada tarjeta (src/tarjetas/<nombre>/index.html) solo define
   window.CIFRADO; aquí se descifra con la clave del enlace (#k=...) y se pinta.
   No hace falta tocar este archivo para crear tarjetas nuevas. */
(function(){
"use strict";

const TXT = {
  es:{ tel:"Teléfono", mail:"Correo", web:"Web", in:"LinkedIn", ig:"Instagram", pin:"Ubicación", perfil:"Ver perfil",
       guardar:"Guardar contacto", enviar:"Enviarme tus datos",
       pcT:"No disponible para ordenadores", pcP:"Abre este enlace desde tu teléfono móvil.",
       noT:"No disponible", noP:"Este enlace no es válido o ha caducado.", hecho:"Tarjeta por" },
  ca:{ tel:"Telèfon", mail:"Correu", web:"Web", in:"LinkedIn", ig:"Instagram", pin:"Ubicació", perfil:"Veure perfil",
       guardar:"Desar contacte", enviar:"Envia'm les teves dades",
       pcT:"No disponible per a ordinadors", pcP:"Obre aquest enllaç des del teu telèfon mòbil.",
       noT:"No disponible", noP:"Aquest enllaç no és vàlid o ha caducat.", hecho:"Targeta per" },
  en:{ tel:"Phone", mail:"Email", web:"Website", in:"LinkedIn", ig:"Instagram", pin:"Location", perfil:"View profile",
       guardar:"Save contact", enviar:"Send me your details",
       pcT:"Not available on computers", pcP:"Please open this link on your phone.",
       noT:"Not available", noP:"This link is not valid or has expired.", hecho:"Card by" }
};

const ICO = {
  tel:'<path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.8 19.8 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.12 4.18 2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72c.13.96.36 1.9.7 2.81a2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45c.91.34 1.85.57 2.81.7A2 2 0 0 1 22 16.92z"/>',
  mail:'<path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"/><polyline points="22,6 12,13 2,6"/>',
  web:'<circle cx="12" cy="12" r="10"/><line x1="2" y1="12" x2="22" y2="12"/><path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z"/>',
  in:'<path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-4 0v7h-4v-7a6 6 0 0 1 6-6z"/><rect x="2" y="9" width="4" height="12"/><circle cx="4" cy="4" r="2"/>',
  ig:'<rect x="2" y="2" width="20" height="20" rx="5"/><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>',
  pin:'<path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"/><circle cx="12" cy="10" r="3"/>',
  movil:'<rect x="7" y="2" width="10" height="20" rx="2"/><line x1="11" y1="18" x2="13" y2="18"/>',
  candado:'<rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/>',
  add:'<path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><line x1="19" y1="8" x2="19" y2="14"/><line x1="22" y1="11" x2="16" y2="11"/>'
};
const svg = k => '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round">'+ICO[k]+'</svg>';
const esc = s => String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));

/* ---------- Descifrado (AES-GCM; clave en el fragmento #k=, nunca llega al servidor) ---------- */
function b64uDecode(s){ s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s+="="; return Uint8Array.from(atob(s),c=>c.charCodeAt(0)); }
async function descifrar(){
  // __VISTA_PREVIA solo lo usa la plantilla privada para enseñar la tarjeta antes de subirla
  const m = location.hash.match(/k=([A-Za-z0-9_-]+)/) || (window.__VISTA_PREVIA && [0, window.__VISTA_PREVIA]);
  if (!m || !window.CIFRADO || !window.crypto || !crypto.subtle) return null;
  try{
    const clave = await crypto.subtle.importKey("raw", b64uDecode(m[1]), "AES-GCM", false, ["decrypt"]);
    const d = b64uDecode(window.CIFRADO);
    const plano = await crypto.subtle.decrypt({name:"AES-GCM", iv:d.slice(0,12)}, clave, d.slice(12));
    return JSON.parse(new TextDecoder().decode(plano));
  }catch(e){ return null; }
}

function esMovil(){
  const tactil = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
  return tactil && Math.min(screen.width, screen.height) <= 600;
}

function aviso(icono, titulo, texto){
  const s = document.createElement("section");
  s.className = "aviso";
  s.innerHTML = svg(icono)+"<h1>"+esc(titulo)+"</h1><p>"+esc(texto)+"</p>";
  document.body.appendChild(s);
}

/* ---------- vCard 3.0 ---------- */
const v = s => String(s||"").replace(/\\/g,"\\\\").replace(/\n/g,"\\n").replace(/,/g,"\\,").replace(/;/g,"\\;");
function plegar(linea){ // líneas de máx. 75 caracteres (RFC 2425)
  if (linea.length <= 75) return linea;
  let out = linea.slice(0,75), i = 75;
  while (i < linea.length){ out += "\r\n " + linea.slice(i, i+74); i += 74; }
  return out;
}
function vcard(C, nombreCompleto){
  const L = ["BEGIN:VCARD","VERSION:3.0","N:"+v(C.apellidos)+";"+v(C.nombre)+";;;","FN:"+v(nombreCompleto)];
  if (C.organizacion) L.push("ORG:"+v(C.organizacion)+(C.departamento?";"+v(C.departamento):""));
  if (C.cargo)    L.push("TITLE:"+v(C.cargo));
  if (C.telefono) L.push("TEL;TYPE=CELL,VOICE:"+C.telefono.replace(/\s+/g,""));
  if (C.email)    L.push("EMAIL;TYPE=INTERNET,WORK:"+C.email);
  if (C.web)      L.push("URL:"+C.web);
  if (C.linkedin) L.push("X-SOCIALPROFILE;TYPE=linkedin:"+C.linkedin);
  if (C.instagram)L.push("X-SOCIALPROFILE;TYPE=instagram:"+C.instagram);
  if (C.ciudad)   L.push("ADR;TYPE=WORK:;;;"+v(C.ciudad)+";;;");
  if (C.nota)     L.push("NOTE:"+v(C.nota));
  const f = (C.foto||"").match(/^data:image\/(jpeg|png);base64,(.+)$/);
  if (f) L.push("PHOTO;ENCODING=b;TYPE="+f[1].toUpperCase()+":"+f[2]);
  L.push("END:VCARD");
  return L.map(plegar).join("\r\n")+"\r\n";
}
function descargarVCard(texto, nombreArchivo){
  const url = URL.createObjectURL(new Blob([texto],{type:"text/vcard;charset=utf-8"}));
  if (/iPhone|iPad|iPod/i.test(navigator.userAgent)){
    window.location.href = url; // iPhone muestra "Crear contacto nuevo"
  } else {
    const a = document.createElement("a"); a.href = url; a.download = nombreArchivo;
    document.body.appendChild(a); a.click(); a.remove();
  }
  setTimeout(()=>URL.revokeObjectURL(url), 10000);
}

/* ---------- Pintar ---------- */
function pintar(C){
  const T = TXT[C.idioma] || TXT.es;
  document.documentElement.lang = C.idioma || "es";
  const nombreCompleto = [C.nombre, C.apellidos].filter(Boolean).join(" ");
  document.title = nombreCompleto;
  if (/^#[0-9a-f]{6}$/i.test(C.acento||"")){
    document.documentElement.style.setProperty("--acento", C.acento);
    document.documentElement.style.setProperty("--acento-claro", "color-mix(in srgb, "+C.acento+" 70%, white)");
  }

  const fila = (k, etq, val, href) => {
    const dentro = '<span class="ico">'+svg(k)+'</span><span class="txt"><span class="etq">'+esc(etq)+'</span><span class="val">'+esc(val)+'</span></span>';
    if (!href) return "<li><div>"+dentro+"</div></li>";
    const ext = /^https?:/.test(href) ? ' target="_blank" rel="noopener noreferrer"' : "";
    return '<li><a href="'+esc(href)+'"'+ext+'>'+dentro+"</a></li>";
  };
  let filas = "";
  if (C.telefono)  filas += fila("tel", T.tel, C.telefono, "tel:"+C.telefono.replace(/\s+/g,""));
  if (C.email)     filas += fila("mail", T.mail, C.email, "mailto:"+C.email);
  if (C.web)       filas += fila("web", T.web, C.web.replace(/^https?:\/\//,"").replace(/\/$/,""), C.web);
  if (C.linkedin)  filas += fila("in", T.in, T.perfil, C.linkedin);
  if (C.instagram) filas += fila("ig", T.ig, (C.instagram.match(/instagram\.com\/([^/?#]+)/)||[,T.perfil])[1].replace(/^(?!@)/,"@"), C.instagram);
  if (C.ciudad)    filas += fila("pin", T.pin, C.ciudad, null);

  const iniciales = ((C.nombre||"")[0]||"") + ((C.apellidos||"")[0]||"");
  const avatar = C.foto ? '<img src="'+esc(C.foto)+'" alt="">' : esc(iniciales);

  let mailto = "";
  if (C.email && C.correo && C.correo.mostrar !== false){
    const cuerpo = (C.correo.cuerpo||"").replace(/\{nombre\}/g, C.nombre||"");
    mailto = "mailto:"+C.email+"?subject="+encodeURIComponent(C.correo.asunto||"")+"&body="+encodeURIComponent(cuerpo);
  }

  const main = document.createElement("main");
  main.className = "tarjeta";
  main.innerHTML =
    '<header class="cabecera">'+
      '<div class="avatar">'+avatar+'</div>'+
      '<div class="nombre">'+esc(nombreCompleto)+'</div>'+
      (C.cargo ? '<div class="cargo">'+esc(C.cargo)+'</div>' : "")+
      ((C.organizacion||C.departamento) ? '<div class="org">'+esc([C.organizacion,C.departamento].filter(Boolean).join("\n"))+'</div>' : "")+
    '</header>'+
    (filas ? '<ul class="datos">'+filas+'</ul>' : "")+
    '<div class="botones">'+
      '<button class="btn btn-principal" type="button" id="btnGuardar">'+svg("add")+esc(T.guardar)+'</button>'+
      (mailto ? '<a class="btn btn-secundario" href="'+esc(mailto)+'">'+svg("mail")+esc(T.enviar)+'</a>' : "")+
    '</div>';
  document.body.appendChild(main);

  if (C.marca !== false){
    const pie = document.createElement("p");
    pie.className = "pie";
    pie.innerHTML = esc(T.hecho)+' <a href="https://hypercubedlabs.com" target="_blank" rel="noopener noreferrer"><span class="marca">Hyper<em>cubed</em>Labs</span></a>';
    document.body.appendChild(pie);
  }

  document.getElementById("btnGuardar").addEventListener("click", () =>
    descargarVCard(vcard(C, nombreCompleto), (nombreCompleto||"contacto").replace(/\s+/g,"_")+".vcf"));
}

/* ---------- Arranque ---------- */
(async function(){
  const C = await descifrar();
  const T = TXT[(C && C.idioma) || (navigator.language||"es").slice(0,2)] || TXT.es;
  if (!C){ aviso("candado", T.noT, T.noP); return; }
  if (C.soloMovil !== false && !window.__VISTA_PREVIA && !esMovil()){ aviso("movil", T.pcT, T.pcP); return; }
  pintar(C);
})();
})();
