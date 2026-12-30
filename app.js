/* Pantallas de la demo. Los datos salen siempre de Datos (datos.js). */
(() => {
  const $ = (s, r = document) => r.querySelector(s);
  const app = $('#app'), ventana = $('#ventana'), aviso = $('#aviso');
  const PIN_DEMO = '1234'; // Solo para la demo: la versión real usa inicio de sesión de verdad.
  const esc = t => String(t).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));

  const sesion = {
    leer(k) { try { return localStorage.getItem('spa-demo-' + k); } catch (e) { return null; } },
    poner(k, v) { try { v ? localStorage.setItem('spa-demo-' + k, v) : localStorage.removeItem('spa-demo-' + k); } catch (e) {} }
  };
  const e = {
    lado: sesion.leer('lado') || 'clienta',
    yo: sesion.leer('yo'), duena: false,
    pestana: 'inicio', panel: 'agenda',
    servicio: null, fecha: null, hora: null,
    diaAgenda: Datos.dia(0), buscar: '', qr: null, selloNuevo: false, qrAbierto: null
  };

  /* ---------- Textos y dibujos ---------- */
  const fechaLarga = f => new Date(f + 'T12:00').toLocaleDateString('es-BO', { weekday: 'long', day: 'numeric', month: 'long' });
  const nombreDia = f => f === Datos.dia(0) ? 'Hoy' : f === Datos.dia(1) ? 'Mañana' : fechaLarga(f).replace(/^./, c => c.toUpperCase());
  const enFrase = f => f === Datos.dia(0) ? 'hoy' : f === Datos.dia(1) ? 'mañana' : 'el ' + fechaLarga(f);
  const pila = n => n.split(' ')[0];
  const yaPaso = x => { const d = new Date(); return x.fecha < Datos.dia(0) || x.fecha === Datos.dia(0) && Datos.aMin(x.hora) < d.getHours() * 60 + d.getMinutes(); };
  const plural = (n, uno, varios) => `${n} ${n === 1 ? uno : varios}`;
  const ESTADO = { pendiente: 'Por confirmar', confirmada: 'Confirmada', atendida: 'Atendida' };

  const flor = (clase = '') => `<svg class="flor ${clase}" viewBox="0 0 64 64" aria-hidden="true"><use href="#flor"/></svg>`;
  const icono = n => `<svg class="icono" viewBox="0 0 24 24" aria-hidden="true">${{
    inicio: '<path d="M4 11.5 12 5l8 6.5V19a1 1 0 0 1-1 1h-4.5v-5h-5v5H5a1 1 0 0 1-1-1z"/>',
    calendario: '<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M4 10.5h16M8.5 3.5v4M15.5 3.5v4"/>',
    lista: '<path d="M9 6.5h11M9 12h11M9 17.5h11"/><circle cx="4.7" cy="6.5" r=".8"/><circle cx="4.7" cy="12" r=".8"/><circle cx="4.7" cy="17.5" r=".8"/>',
    sello: '<circle cx="12" cy="12" r="2.4"/><path d="M12 9.6c-3-2.4-2.4-6.1 0-6.100s3 3.7 0 6.100M14.3 11.300c1.4-3.6 5-3.8 5.8-1.500s-2 4.2-5.8 1.500M13.4 14c3.8.2 5.1 3.5 3.2 4.900s-4.3-1-3.2-4.900M10.6 14c1.1 3.9-1.3 6.3-3.2 4.900s-.6-4.7 3.2-4.900M9.7 11.300c-3.8 2.7-6.6.800-5.8-1.500s4.4-2.1 5.8 1.5"/>',
    personas: '<circle cx="9" cy="8.5" r="3.5"/><path d="M2.8 19.500c.5-4 3-5.8 6.2-5.800s5.7 1.8 6.2 5.800M15.5 5.300a3.5 3.5 0 0 1 0 6.400M17.8 14.200c2 .8 3.1 2.6 3.4 5.3"/>',
    ajustes: '<path d="M4 7.500h9M19 7.500h1M4 16.500h1M11 16.500h9"/><circle cx="16" cy="7.5" r="2.6"/><circle cx="8" cy="16.5" r="2.6"/>'
  }[n]}</svg>`;

  // Cada servicio tiene su color y su dibujo; los que agregues usan la flor.
  const ARTE = {
    s1: ['cielo', '<path class="a1" d="M40 58C22 54 14 42 13 31c11 1 19 7 24 16zM40 58c18-4 26-16 27-27-11 1-19 7-24 16z"/><path class="a2" d="M40 59c-13-9-16-23-10-34 7 5 10 11 10 20 0-9 3-15 10-20 6 11 3 25-10 34z"/><path class="a3" d="M40 59c-9-12-9-29 0-41 9 12 9 29 0 41z"/><path class="onda" d="M14 66q6.5-5 13 0t13 0 13 0 13 0"/>'],
    s2: ['sol', '<path class="a1" d="M27 35h26c4 4 6 8 6 14v13a6 6 0 0 1-6 6H27a6 6 0 0 1-6-6V49c0-6 2-10 6-14z"/><path class="a3" d="M21 52h38v10a6 6 0 0 1-6 6H27a6 6 0 0 1-6-6z"/><rect class="a2" x="32" y="25" width="16" height="10" rx="2"/><path class="gota" d="M40 5c5 6 6 8 6 11a6 6 0 0 1-12 0c0-3 1-5 6-11z"/>'],
    s3: ['coral', '<ellipse class="a1" cx="40" cy="62" rx="27" ry="9"/><ellipse class="a2" cx="42" cy="48" rx="19" ry="8"/><ellipse class="a3" cx="38" cy="36" rx="13" ry="6.5"/><path class="vapor" d="M30 25q-5-5 0-10t0-9"/><path class="vapor v2" d="M42 25q-5-5 0-10t0-9"/><path class="vapor v3" d="M54 27q-5-5 0-10t0-9"/>'],
    s4: ['hoja', '<path class="a1" d="M16 36c0-17 10-27 24-27s24 10 24 27l-4 6H20z"/><path class="piel" d="M20 36c0-9 8-13 20-13s20 4 20 13c0 19-9 33-20 33S20 55 20 36z"/><path class="a2" d="M18 32c3-11 11-15 22-15s19 4 22 15c-6-5-13-7-22-7s-16 2-22 7z"/><circle class="a3" cx="31" cy="41" r="6.5"/><circle class="a3" cx="49" cy="41" r="6.5"/><circle class="pepa" cx="31" cy="41" r="3.2"/><circle class="pepa" cx="49" cy="41" r="3.2"/><path class="linea" d="M34 56q6 5 12 0"/>']
  };
  const TONOS = ['lila', 'cielo', 'sol', 'coral', 'hoja'];
  const suma = t => [...String(t)].reduce((n, c) => n + c.charCodeAt(0), 0);
  const tono = id => ARTE[id] ? ARTE[id][0] : TONOS[suma(id) % 5];
  const dibujo = id => ARTE[id] ? `<svg class="dibujo" viewBox="0 0 80 80" aria-hidden="true">${ARTE[id][1]}</svg>` : flor('dibujo');
  const cara = c => `<span class="cara ${TONOS[suma(c.id) % 5]}" aria-hidden="true">${esc(c.nombre.split(' ').slice(0, 2).map(p => p[0]).join('').toUpperCase())}</span>`;
  const mini = c => `<span class="mini" role="img" aria-label="${c.sellos} de ${Datos.negocio().meta} sellos">${Array.from({ length: Datos.negocio().meta }, (_, i) => flor(i < c.sellos ? '' : 'falta')).join('')}</span>`;

  const momento = () => { const h = new Date().getHours(); return h >= 6 && h < 12 ? 'manana' : h >= 12 && h < 18 ? 'tarde' : 'noche'; };
  const saludo = () => ({ manana: 'Buenos días', tarde: 'Buenas tardes', noche: 'Buenas noches' }[momento()]);

  // Aceite, piedras calientes y toallas: lo que dice a primera vista que esto es un spa.
  const BANDEJA = `<g class="spa">
    <ellipse class="sombra" cx="256" cy="203" rx="112" ry="9"/>
    <g class="toalla"><rect x="284" y="172" width="66" height="26" rx="13"/><rect x="290" y="147" width="54" height="26" rx="13"/>
      <path class="banda" d="M326 172h9v26h-9zM322 147h8v26h-8z"/><path class="rollo" d="M297 178a7 7 0 1 0 7 7 4 4 0 1 0-4 4M303 153a7 7 0 1 0 7 7 4 4 0 1 0-4 4"/></g>
    <g class="frasco"><rect class="corcho" x="185" y="131" width="14" height="12" rx="3"/><path class="vidrio" d="M184 142h16v7c8 4 12 10 12 19v21a9 9 0 0 1-9 9h-22a9 9 0 0 1-9-9v-21c0-9 4-15 12-19z"/><path class="aceite" d="M172 171h40v18a9 9 0 0 1-9 9h-22a9 9 0 0 1-9-9z"/><path class="brillo" d="M179 164v22"/></g>
    <g class="piedras"><ellipse class="p1" cx="248" cy="187" rx="34" ry="12"/><ellipse class="p2" cx="250" cy="167" rx="26" ry="10.500"/><ellipse class="p3" cx="246" cy="149" rx="19" ry="8.500"/><ellipse class="p4" cx="249" cy="134" rx="12.500" ry="7"/>
      <path class="luz" d="M226 182q9-5 20-5M234 163q7-4 15-4M236 146q5-3 10-3"/><use href="#flor" class="posada" x="237" y="108" width="24" height="24"/></g>
    <path class="humo" d="M226 126q-7-8 0-16t0-16"/><path class="humo h2" d="M276 130q-7-8 0-16t0-16"/>
    <rect class="tabla" x="150" y="197" width="212" height="9" rx="4.500"/>
  </g>`;

  // Paisaje con ramas de retama que se mecen; el cielo cambia según la hora.
  const rama = (x, y, alto, inclina, i) => {
    const flores = [[0, 0, 1], [-9, .18, .8], [8, .26, .9], [-7, .42, .7], [9, .5, .65]];
    return `<g transform="translate(${x} ${y}) rotate(${inclina})"><g class="rama" style="--i:${i}">
      <path class="tallo" d="M0 0Q${alto * .07} ${-alto * .5} 0 ${-alto}"/>
      ${flores.map(([dx, t, k]) => `<path class="tallo fino" d="M${alto * .03} ${-alto * (1 - t) + 14}L${dx} ${-alto * (1 - t)}"/><use href="#flor" x="${dx - 11 * k}" y="${-alto * (1 - t) - 11 * k}" width="${22 * k}" height="${22 * k}"/>`).join('')}</g></g>`;
  };
  const paisaje = (bandeja = true) => `<svg class="paisaje" viewBox="0 0 400 240" preserveAspectRatio="xMaxYMax slice" aria-hidden="true">
    ${momento() === 'noche' ? [[40, 40], [92, 22], [150, 58], [210, 26], [262, 66], [352, 96], [24, 92]].map(([x, y], i) => `<circle class="estrella" style="--i:${i}" cx="${x}" cy="${y}" r="1.8"/>`).join('') : `
    <g class="nube"><ellipse cx="236" cy="30" rx="26" ry="8"/><ellipse cx="250" cy="24" rx="15" ry="9"/></g><g class="nube n2"><ellipse cx="230" cy="74" rx="24" ry="7"/><ellipse cx="218" cy="68" rx="13" ry="8"/></g>`}
    <circle class="halo" cx="322" cy="62" r="42"/><circle class="astro" cx="322" cy="62" r="27"/>
    <path class="monte" d="M120 190 214 104l22 18 26-26 78 94z"/>
    <path class="loma l1" d="M0 158q90-40 190-8t210-20v110H0z"/><path class="loma l2" d="M0 184q120-26 230-6t170-14v76H0z"/>
    ${rama(338, 200, 104, 12, 0)}${rama(318, 200, 78, -4, 1)}
    ${bandeja ? BANDEJA : ''}
    <path class="loma l3" d="M0 226q120-12 230-2t170-6v24H0z"/></svg>`;

  // Lluvia corta de pétalos para celebrar algo que la persona acaba de lograr.
  function petalos(el) {
    if (!el || !el.getBoundingClientRect || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const r = el.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
    const donde = ventana.open ? ventana : document.body;
    for (let i = 0; i < 22; i++) {
      const p = document.createElement('i'), a = Math.random() * 6.283, d = 60 + Math.random() * 130, g = Math.random() * 700 - 350;
      p.className = 'petalo'; p.style.cssText = `left:${x}px;top:${y}px;background:var(--${['sol', 'sol', 'coral', 'cielo', 'lila'][i % 5]}-f)`;
      donde.append(p);
      p.animate([{ transform: 'translate(-50%,-50%) scale(.2)', opacity: 1 },
        { transform: `translate(${Math.cos(a) * d}px,${Math.sin(a) * d - 40}px) rotate(${g / 2}deg) scale(1)`, opacity: 1, offset: .45, easing: 'ease-in' },
        { transform: `translate(${Math.cos(a) * d * 1.2}px,${Math.sin(a) * d + 150}px) rotate(${g}deg) scale(.8)`, opacity: 0 }],
        { duration: 1300 + Math.random() * 600, easing: 'cubic-bezier(.1,.7,.3,1)' }).onfinish = () => p.remove();
    }
  }

  function tarjeta(c) {
    const n = Datos.negocio(), giro = [-9, 6, -4, 11, -7, 4, 9, -11, 3, -6];
    const faltan = Math.max(0, n.meta - c.sellos);
    const casillas = Array.from({ length: n.meta }, (_, i) => {
      const lleno = i < c.sellos, nuevo = e.selloNuevo && i === c.sellos - 1;
      return `<li class="${i === n.meta - 1 ? 'ultimo' : ''}">${lleno
        ? `<span style="--giro:${giro[i % 10]}deg">${flor(nuevo ? 'nuevo' : '')}</span>`
        : i === n.meta - 1 ? '<svg class="regalo" viewBox="0 0 24 24"><path d="M4 11h16v9H4zM3 7.5h18V11H3zM12 7.500V20M12 7.500C9 7.5 7 6.5 7.5 4.700S11 3.5 12 7.500c1-4 4-4.6 4.5-2.800S15 7.5 12 7.5"/></svg>' : flor('hueco')}</li>`;
    }).join('');
    return `<section class="tarjeta ${faltan ? '' : 'completa'}" aria-label="Tarjeta de sellos: ${c.sellos} de ${n.meta}">
      ${flor('fondo f1')}${flor('fondo f2')}<header><b>${esc(n.nombre)}</b><span>${esc(c.nombre)}</span></header>
      <ol style="--cols:${n.meta <= 6 ? 3 : n.meta <= 8 ? 4 : 5}">${casillas}</ol>
      <p>${faltan ? `<strong>Te ${faltan === 1 ? 'falta' : 'faltan'} ${plural(faltan, 'sello', 'sellos')}</strong>` : '<strong>¡Tarjeta completa!</strong>'}
      <span>Premio: ${esc(n.premio)}</span></p></section>`;
  }

  function avisar(t) {
    (ventana.open ? ventana : document.body).append(aviso); // sobre la ventana si hay una abierta
    aviso.textContent = t; aviso.classList.add('ver');
    clearTimeout(avisar.t); avisar.t = setTimeout(() => aviso.classList.remove('ver'), 3200);
  }
  function abrir(html) {
    ventana.innerHTML = `<button class="cerrar" data-a="cerrar" aria-label="Cerrar">×</button>${html}`;
    if (!ventana.open) ventana.showModal();
  }
  const cerrar = () => { if (ventana.open) ventana.close(); };
  ventana.addEventListener('close', () => { clearInterval(e.reloj); e.qrAbierto = null; });

  function whatsapp(c, texto) {
    const num = c.ejemplo ? '' : c.celular.length === 8 ? '591' + c.celular : c.celular;
    window.open(`https://wa.me/${num}?text=${encodeURIComponent(texto)}`, '_blank', 'noopener');
  }

  /* ---------- Lado de la clienta ---------- */
  function entrada() {
    const n = Datos.negocio();
    return `<main class="entrada">
      <div class="portada ${momento()}">${paisaje()}<h1>${esc(n.nombre)}</h1><p>Masajes y faciales para bajar el ritmo.</p></div>
      ${e.qr ? '<p class="nota">Escribe tus datos y tu sello se guarda en tu tarjeta.</p>' : ''}
      <form data-f="entrar">
        <label>Tu nombre<input name="nombre" autocomplete="name" required maxlength="60"></label>
        <label>Tu celular<input name="celular" type="tel" inputmode="numeric" autocomplete="tel-national" required maxlength="20" placeholder="8 dígitos"></label>
        <button class="boton">Entrar</button>
      </form>
      ${e.qr ? '' : '<button class="enlace" data-a="ejemplo">Entrar como Sofía, clienta de ejemplo</button>'}
    </main>`;
  }

  function inicio(c) {
    const n = Datos.negocio();
    const x = Datos.citasDe(c.id).find(y => !yaPaso(y) && y.estado !== 'atendida');
    const s = x && Datos.servicio(x.servicio), faltan = Math.max(0, n.meta - c.sellos);
    return `<div class="portada baja ${momento()}">${paisaje()}<h1>${saludo()}, ${esc(pila(c.nombre))}</h1></div>
      ${x ? `<button class="proxima ${tono(s.id)}" data-a="pestana" data-id="citas">${dibujo(s.id)}<span>Tu próxima cita</span>
          <b>${nombreDia(x.fecha)}, ${x.hora}</b><span>${esc(s.nombre)}</span></button>`
        : `<button class="proxima lila" data-a="pestana" data-id="reservar">${flor('dibujo')}<span>No tienes citas próximas</span><b>Regálate un momento</b><span>Reservar una cita</span></button>`}
      <button class="avance" data-a="pestana" data-id="tarjeta">${mini(c)}
        <b>${faltan ? `Te ${faltan === 1 ? 'falta' : 'faltan'} ${plural(faltan, 'sello', 'sellos')} para tu premio` : 'Tu premio te está esperando'}</b><span>${esc(n.premio)}</span></button>
      <h2>¿Qué se te antoja hoy?</h2>
      <div class="fila">${Datos.servicios().map(y => `<button class="${tono(y.id)}" data-a="ir-servicio" data-id="${y.id}">${dibujo(y.id)}<b>${esc(y.nombre)}</b><span>Bs ${y.precio}</span></button>`).join('')}</div>`;
  }

  function reservar() {
    const dias = Array.from({ length: 14 }, (_, i) => Datos.dia(i));
    const horas = e.servicio && e.fecha ? Datos.horasLibres(e.fecha, e.servicio) : [];
    const s = Datos.servicio(e.servicio);
    return `<h1>Reservar una cita</h1>
      <h2>¿Qué te gustaría?</h2>
      <div class="opciones" role="group" aria-label="Servicio">${Datos.servicios().map(x => `
        <button class="${tono(x.id)}" data-a="servicio" data-id="${x.id}" aria-pressed="${x.id === e.servicio}">
          ${dibujo(x.id)}<b>${esc(x.nombre)}</b><span>${x.min} min</span><strong>Bs ${x.precio}</strong></button>`).join('')}</div>
      ${s ? `<section data-sec="dia"><h2>¿Qué día?</h2>
      <div class="dias" role="group" aria-label="Día">${dias.map(f => {
        const d = new Date(f + 'T12:00'), libre = Datos.horasLibres(f, e.servicio).length;
        return `<button data-a="fecha" data-id="${f}" aria-pressed="${f === e.fecha}" ${libre ? '' : 'disabled'} aria-label="${fechaLarga(f)}${libre ? '' : ', sin horarios'}">
          <span>${f === Datos.dia(0) ? 'Hoy' : d.toLocaleDateString('es-BO', { weekday: 'short' }).replace('.', '')}</span><b>${d.getDate()}</b></button>`;
      }).join('')}</div></section>` : ''}
      ${s && e.fecha ? `<section data-sec="hora"><h2>¿A qué hora?</h2>
      ${horas.length ? `<div class="horas" role="group" aria-label="Hora">${horas.map(h => `<button data-a="hora" data-id="${h}" aria-pressed="${h === e.hora}">${h}</button>`).join('')}</div>`
        : '<p class="vacio">Ya no quedan horarios ese día. Prueba con otro.</p>'}</section>` : ''}
      ${s && e.fecha && e.hora ? `<div class="resumen ${tono(s.id)}" data-sec="resumen">${dibujo(s.id)}<p><b>${esc(s.nombre)}</b><br>${nombreDia(e.fecha)}, ${e.hora}. Bs ${s.precio}</p>
        <button class="boton" data-a="confirmar-reserva">Reservar</button></div>` : ''}`;
  }

  function misCitas(c) {
    const todas = Datos.citasDe(c.id), hoy = Datos.dia(0);
    const prox = todas.filter(x => x.fecha >= hoy && x.estado !== 'atendida');
    const antes = todas.filter(x => x.estado === 'atendida').reverse();
    const fila = x => { const s = Datos.servicio(x.servicio); return `<li class="${tono(s.id)} ${x.estado}">${dibujo(s.id)}
      <div class="que"><b>${esc(s.nombre)}</b><span>${nombreDia(x.fecha)}, ${x.hora}</span><span class="estado ${x.estado}">${ESTADO[x.estado]}</span></div>
      ${x.estado === 'atendida' ? '' : `<button class="enlace peligro" data-a="cancelar-mia" data-id="${x.id}">Cancelar</button>`}</li>`; };
    return `<h1>Mis citas</h1>
      ${prox.length ? `<ul class="lista citas">${prox.map(fila).join('')}</ul>`
        : '<div class="vacio grande">' + flor() + '<p>No tienes citas próximas.</p></div><button class="boton" data-a="pestana" data-id="reservar">Reservar una cita</button>'}
      ${antes.length ? `<h2>Visitas anteriores</h2><ul class="lista citas">${antes.map(fila).join('')}</ul>` : ''}`;
  }

  function miTarjeta(c) {
    const lleno = c.sellos >= Datos.negocio().meta;
    return `<h1>Mi tarjeta</h1>${tarjeta(c)}
      <p class="ayuda">${lleno ? 'Muestra esta pantalla en tu próxima visita para usar tu premio.'
        : 'Ganas un sello en cada visita. También puedes escanear con la cámara el código que te muestren en el spa.'}</p>`;
  }

  function ladoClienta() {
    const c = e.yo && Datos.clienta(e.yo);
    if (!c) return entrada();
    const tabs = [['inicio', 'Inicio', 'inicio'], ['reservar', 'Reservar', 'calendario'], ['citas', 'Mis citas', 'lista'], ['tarjeta', 'Mi tarjeta', 'sello']];
    return `<header class="barra"><b>${esc(Datos.negocio().nombre)}</b><button class="enlace" data-a="salir">Salir</button></header>
      <main>${{ inicio, reservar, citas: misCitas, tarjeta: miTarjeta }[e.pestana](c)}</main>${navegar(tabs, 'pestana', e.pestana)}`;
  }
  const navegar = (tabs, a, actual) => `<nav class="pestanas" aria-label="Secciones">${tabs.map(([id, t, i, extra]) => `<button data-a="${a}" data-id="${id}" ${id === actual ? 'aria-current="page"' : ''}>${icono(i)}<span>${t}</span>${extra || ''}</button>`).join('')}</nav>`;

  /* ---------- Lado de la dueña ---------- */
  const entradaDuena = () => `<main class="entrada">
      <div class="portada ${momento()}">${paisaje()}<h1>Panel de la dueña</h1><p>Tu agenda, tus clientas y sus sellos.</p></div>
      <form data-f="pin"><label>Clave<input name="pin" type="password" inputmode="numeric" required autocomplete="off"></label>
      <button class="boton">Entrar</button></form>
      <p class="ayuda">Clave de la demo: ${PIN_DEMO}</p></main>`;

  function agenda() {
    const citas = Datos.citasDelDia(e.diaAgenda), n = Datos.negocio(), hoy = Datos.dia(0);
    const total = citas.reduce((t, c) => t + Datos.servicio(c.servicio).precio, 0);
    const hechas = citas.filter(c => c.estado === 'atendida').length;
    const faltan = citas.filter(c => c.estado !== 'atendida'), sigue = faltan.find(c => !yaPaso(c)) || faltan[0];
    const tira = Array.from({ length: 14 }, (_, i) => Datos.dia(i - 1));
    const lista = citas.map(x => {
      const c = Datos.clienta(x.clienta), s = Datos.servicio(x.servicio), falta = n.meta - c.sellos;
      return `<li class="${x.estado} ${tono(s.id)}" data-fila="${x.id}"><div class="cuando"><b>${x.hora}</b><span>${Datos.aHora(Datos.aMin(x.hora) + s.min)}</span></div>
        <div class="ficha">${dibujo(s.id)}<div class="que"><b>${esc(c.nombre)}</b><span>${esc(s.nombre)}, Bs ${s.precio}</span>
          <span><span class="estado ${x.estado}">${ESTADO[x.estado]}</span>${falta <= 0 ? '<span class="premio">Tiene premio</span>' : ''}</span></div>
        ${x.estado === 'atendida' ? '' : `<div class="acciones">
          ${x.estado === 'pendiente' ? `<button class="boton chico" data-a="confirmar" data-id="${x.id}">Confirmar</button>`
            : x.fecha <= hoy ? `<button class="boton chico" data-a="atender" data-id="${x.id}">Atendida, +1 sello</button>` : ''}
          <button class="boton chico claro" data-a="recordar" data-id="${x.id}">WhatsApp</button>
          <button class="enlace peligro" data-a="cancelar" data-id="${x.id}">Cancelar</button></div>`}</div></li>`;
    }).join('');
    const vuelta = 163.4;
    return `<section class="jornada ${momento()}">${paisaje(false)}<h1>${nombreDia(e.diaAgenda)}</h1>
        <div class="cuentas"><div class="aro"><svg viewBox="0 0 64 64" aria-hidden="true"><circle cx="32" cy="32" r="26"/><circle class="lleno" cx="32" cy="32" r="26" style="stroke-dasharray:${citas.length ? hechas / citas.length * vuelta : 0} ${vuelta}"/></svg><b>${hechas}/${citas.length}</b></div>
        <p>${citas.length ? `<b>${sigue ? `${sigue.hora}, ${esc(pila(Datos.clienta(sigue.clienta).nombre))}` : 'Terminaste el día'}</b><span>${sigue ? yaPaso(sigue) ? 'falta marcarla como atendida' : 'es la que sigue' : 'Todas las citas atendidas'}. Bs ${total} en total</span>`
          : `<b>Sin citas este día</b><span>${Datos.abierto(e.diaAgenda) ? 'Tienes el día libre' : 'El spa está cerrado'}</span>`}</p></div></section>
      <div class="dias tira" role="group" aria-label="Elegir día">${tira.map(f => {
        const d = new Date(f + 'T12:00'), k = Datos.citasDelDia(f).length;
        return `<button data-a="dia" data-id="${f}" aria-pressed="${f === e.diaAgenda}" aria-label="${fechaLarga(f)}, ${plural(k, 'cita', 'citas')}"><span>${f === hoy ? 'Hoy' : d.toLocaleDateString('es-BO', { weekday: 'short' }).replace('.', '')}</span><b>${d.getDate()}</b><i>${'<u></u>'.repeat(Math.min(k, 5))}</i></button>`;
      }).join('')}</div>
      <div class="titulo"><button class="boton" data-a="nueva-cita">Agregar cita</button><div class="mover"><button data-a="mover" data-id="-1" aria-label="Día anterior">‹</button>
        <button data-a="mover" data-id="0">Hoy</button><button data-a="mover" data-id="1" aria-label="Día siguiente">›</button></div></div>
      ${citas.length ? `<ul class="lista agenda">${lista}</ul>` : `<div class="vacio grande">${flor()}<p>Aquí van a aparecer las citas de este día.</p></div>`}`;
  }

  function clientas() {
    return `<div class="titulo"><h1>Clientas</h1><button class="boton chico" data-a="qr" data-id="">QR para clienta nueva</button></div>
      <label class="buscar">Buscar por nombre o celular<input type="search" id="buscar" value="${esc(e.buscar)}"></label>
      <div id="resultados">${listaClientas()}</div>`;
  }
  function listaClientas() {
    const n = Datos.negocio(), q = e.buscar.toLowerCase();
    const lista = Datos.clientas().filter(c => (c.nombre + ' ' + c.celular).toLowerCase().includes(q));
    if (!lista.length) return '<p class="vacio">No hay nadie con ese nombre o celular.</p>';
    return `<ul class="lista gente">${lista.map(c => {
      const falta = n.meta - c.sellos;
      return `<li data-fila="${c.id}" class="${falta <= 0 ? 'ganadora' : ''}">${cara(c)}
        <div class="que"><b>${esc(c.nombre)}</b><span>${esc(c.celular)}</span></div>${mini(c)}
        <div class="acciones">${falta <= 0 ? `<button class="boton chico oro" data-a="canjear" data-id="${c.id}">Entregar premio</button>`
          : `<button class="boton chico" data-a="qr" data-id="${c.id}">QR de sello</button>
             <button class="boton chico claro" data-a="sello" data-id="${c.id}">+1 sello</button>`}
          <button class="boton chico claro" data-a="animar" data-id="${c.id}">WhatsApp</button></div></li>`;
    }).join('')}</ul>`;
  }

  function ajustes() {
    const n = Datos.negocio(), D = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
    return `<h1>Ajustes</h1>
      ${Datos.DEMO ? '<p class="nota">Aquí cambiarías tus servicios, precios y horarios. En la demo puedes mirar, pero los cambios no se guardan.</p>' : ''}
      <h2>Servicios</h2>
      <ul class="lista gente">${Datos.servicios().map(s => `<li><span class="cara ${tono(s.id)}">${dibujo(s.id)}</span><div class="que"><b>${esc(s.nombre)}</b><span>${s.min} min, Bs ${s.precio}</span></div>
        <button class="enlace" data-a="editar-servicio" data-id="${s.id}">Editar</button></li>`).join('')}</ul>
      <button class="boton claro" data-a="editar-servicio" data-id="">Agregar servicio</button>
      <h2>Spa y tarjeta de sellos</h2>
      <form data-f="negocio">
        <label>Nombre del spa<input name="nombre" value="${esc(n.nombre)}" required maxlength="40"></label>
        <div class="dupla"><label>Abre<input name="abre" type="time" value="${n.abre}" required></label>
        <label>Cierra<input name="cierra" type="time" value="${n.cierra}" required></label></div>
        <fieldset><legend>Días que atiendes</legend>${[1, 2, 3, 4, 5, 6, 0].map(i => `<label class="casilla"><input type="checkbox" name="dias" value="${i}" ${n.dias.includes(i) ? 'checked' : ''}>${D[i]}</label>`).join('')}</fieldset>
        <label>Sellos para ganar el premio<input name="meta" type="number" min="3" max="10" value="${n.meta}" required></label>
        <label>Premio<input name="premio" value="${esc(n.premio)}" required maxlength="50"></label>
        <button class="boton">Guardar cambios</button></form>
      <h2>${Datos.DEMO ? 'Datos de ejemplo' : 'Tus datos'}</h2>
      ${Datos.DEMO ? '<p class="ayuda">Las citas y sellos de prueba se borran cada día.</p>' : ''}
      <div class="acciones">${Datos.DEMO ? '' : '<button class="boton claro" data-a="descargar">Descargar lista de clientas</button>'}
      <button class="enlace peligro" data-a="reiniciar">Restaurar datos de ejemplo</button></div>`;
  }

  function ladoDuena() {
    if (!e.duena) return entradaDuena();
    const p = Datos.pendientes();
    const tabs = [['agenda', 'Agenda', 'calendario', p ? `<i aria-label="${p} por confirmar">${p}</i>` : ''], ['clientas', 'Clientas', 'personas'], ['ajustes', 'Ajustes', 'ajustes']];
    return `<header class="barra"><b>${esc(Datos.negocio().nombre)}</b><button class="enlace" data-a="salir-duena">Salir</button></header>
      <main>${{ agenda, clientas, ajustes }[e.panel]()}</main>${navegar(tabs, 'panel', e.panel)}`;
  }

  /* ---------- Ventanas ---------- */
  function ventanaQR(id) {
    const c = id ? Datos.clienta(id) : null, codigo = Datos.crearQR(id);
    const link = location.href.split('#')[0] + '#sello=' + codigo;
    const q = qrcode(0, 'M'); q.addData(link); q.make();
    abrir(`<h2>${c ? 'Sello para ' + esc(c.nombre) : 'Primer sello'}</h2>
      <div class="qr">${q.createSvgTag({ cellSize: 6, margin: 12, scalable: true })}</div>
      <p class="ayuda">${c ? 'Que lo escanee con la cámara de su celular.' : 'Lo escanea, escribe su nombre y celular, y recibe su primer sello.'}
        Sirve una sola vez y vence en <b id="cuenta">5:00</b>.</p>
      <button class="boton claro" data-a="simular" data-id="${codigo}">Probar como si lo escaneara</button>
      ${location.protocol === 'file:' ? '<p class="nota">Para escanearlo con otro celular, la demo tiene que estar publicada en internet.</p>' : ''}`);
    e.qrAbierto = codigo;
    const fin = Date.now() + 5 * 60000;
    clearInterval(e.reloj);
    e.reloj = setInterval(() => {
      const s = Math.max(0, Math.round((fin - Date.now()) / 1000));
      if (!s) { cerrar(); return avisar('El código venció. Genera uno nuevo.'); }
      $('#cuenta', ventana).textContent = `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
    }, 1000);
  }

  function ventanaCita() {
    const cs = Datos.clientas(), ss = Datos.servicios();
    abrir(`<h2>Agregar cita</h2><form data-f="cita">
      <label>Clienta<select name="clienta"><option value="">Clienta nueva</option>${cs.map(c => `<option value="${c.id}">${esc(c.nombre)}</option>`).join('')}</select></label>
      <div id="nueva"><label>Nombre<input name="nombre" maxlength="60"></label><label>Celular<input name="celular" type="tel" maxlength="20"></label></div>
      <label>Servicio<select name="servicio">${ss.map(s => `<option value="${s.id}">${esc(s.nombre)}, ${s.min} min</option>`).join('')}</select></label>
      <div class="dupla"><label>Día<input name="fecha" type="date" min="${Datos.dia(0)}" value="${e.diaAgenda < Datos.dia(0) ? Datos.dia(0) : e.diaAgenda}" required></label>
      <label>Hora<select name="hora" required></select></label></div>
      <button class="boton">Agregar cita</button></form>`);
    actualizarCita();
  }
  function actualizarCita() {
    const f = $('form', ventana), h = Datos.horasLibres(f.fecha.value, f.servicio.value), antes = f.hora.value;
    f.hora.innerHTML = h.length ? h.map(x => `<option ${x === antes ? 'selected' : ''}>${x}</option>`).join('') : '<option value="">Sin horarios</option>';
    const nueva = !f.clienta.value;
    $('#nueva', ventana).hidden = !nueva;
    f.nombre.required = f.celular.required = nueva;
  }

  function ventanaServicio(id) {
    const s = id ? Datos.servicio(id) : { nombre: '', min: 60, precio: '' };
    abrir(`<h2>${id ? 'Editar servicio' : 'Agregar servicio'}</h2><form data-f="servicio" data-id="${id}">
      <label>Nombre<input name="nombre" value="${esc(s.nombre)}" required maxlength="50"></label>
      <div class="dupla"><label>Duración (min)<input name="min" type="number" min="15" max="240" step="15" value="${s.min}" required></label>
      <label>Precio (Bs)<input name="precio" type="number" min="0" max="9999" value="${s.precio}" required></label></div>
      <button class="boton">Guardar servicio</button></form>
      ${id && Datos.servicios().length > 1 ? `<button class="enlace peligro" data-a="quitar-servicio" data-id="${id}">Quitar servicio</button>` : ''}`);
  }
  const preguntar = (titulo, texto, si, accion, id) => abrir(`<h2>${titulo}</h2><p>${texto}</p>
    <div class="acciones"><button class="boton rojo" data-a="${accion}" data-id="${id}">${si}</button><button class="boton claro" data-a="cerrar">Volver</button></div>`);

  /* ---------- Sellos por QR ---------- */
  function recibirQR(codigo) {
    const r = Datos.revisarQR(codigo);
    e.lado = 'clienta';
    if (r.error) { e.qr = null; pintar(); return avisar(r.error); }
    const quien = r.clienta ? r.clienta.id : (codigo.split('.')[1] === 'nueva' && e.simulado ? null : e.yo && Datos.clienta(e.yo) ? e.yo : null);
    e.simulado = false;
    if (!quien) { e.yo = null; e.qr = codigo; pintar(); return; }
    aplicarQR(codigo, quien);
  }
  function aplicarQR(codigo, id) {
    const r = Datos.usarQR(codigo, id);
    e.qr = null; e.yo = id; sesion.poner('yo', id); e.pestana = 'tarjeta';
    e.selloNuevo = !r.error && !r.lleno;
    if (e.selloNuevo) setTimeout(() => petalos($('.tarjeta .nuevo')), 380);
    pintar(); e.selloNuevo = false;
    avisar(r.error || (r.lleno ? 'Tu tarjeta ya está completa. Usa tu premio primero.' : '¡Sello guardado!'));
  }

  /* ---------- Acciones ---------- */
  const SOLO_REAL = 'Disponible en la versión completa';
  const textoSello = r => r.lleno ? `${pila(r.clienta.nombre)} ya tiene la tarjeta completa. Entrégale su premio.`
    : `Sello para ${pila(r.clienta.nombre)}: ${r.clienta.sellos} de ${Datos.negocio().meta}`;
  const acciones = {
    lado(id) { e.lado = id; sesion.poner('lado', id); window.scrollTo(0, 0); },
    cerrar() { cerrar(); return false; },
    ejemplo() { e.yo = 'c1'; sesion.poner('yo', 'c1'); e.pestana = 'inicio'; },
    'ir-servicio'(id) { e.pestana = 'reservar'; acciones.servicio(id); window.scrollTo(0, 0); },
    salir() { e.yo = null; sesion.poner('yo'); e.servicio = e.fecha = e.hora = null; e.pestana = 'inicio'; },
    pestana(id) { e.pestana = id; window.scrollTo(0, 0); },
    servicio(id) { e.servicio = id; if (e.fecha && !Datos.horasLibres(e.fecha, id).includes(e.hora)) e.hora = null; if (e.fecha && !Datos.horasLibres(e.fecha, id).length) e.fecha = null; },
    fecha(id) { e.fecha = id; e.hora = null; },
    hora(id) { e.hora = id; },
    'confirmar-reserva'() {
      const c = Datos.reservar(e.yo, e.servicio, e.fecha, e.hora);
      if (!c) { e.hora = null; return avisar('Ese horario se acaba de ocupar. Elige otro.'); }
      const s = Datos.servicio(c.servicio);
      abrir(`<div class="logro ${tono(s.id)}">${flor('abre')}</div><h2>¡Cita reservada!</h2><p><b>${esc(s.nombre)}</b><br>${nombreDia(c.fecha)}, a las ${c.hora}</p>
        <p class="ayuda">El spa te la confirma pronto.</p><button class="boton" data-a="cerrar">Listo</button>`);
      e.petalos = '.logro';
      e.servicio = e.fecha = e.hora = null; e.pestana = 'citas'; window.scrollTo(0, 0);
    },
    'cancelar-mia'(id) { const c = Datos.cita(id); preguntar('¿Cancelar tu cita?', `Es ${enFrase(c.fecha)} a las ${c.hora}. El horario queda libre para otra persona.`, 'Cancelar cita', 'si-cancelar', id); return false; },
    cancelar(id) { const c = Datos.cita(id); preguntar('¿Cancelar esta cita?', `${esc(Datos.clienta(c.clienta).nombre)}, ${enFrase(c.fecha)} a las ${c.hora}.`, 'Cancelar cita', 'si-cancelar', id); return false; },
    'si-cancelar'(id) { Datos.cambiarEstado(id, 'cancelada'); cerrar(); avisar('Cita cancelada'); },

    'salir-duena'() { e.duena = false; e.panel = 'agenda'; },
    panel(id) { e.panel = id; window.scrollTo(0, 0); },
    mover(id) { if (id === '0') e.diaAgenda = Datos.dia(0); else { const d = new Date(e.diaAgenda + 'T12:00'); d.setDate(d.getDate() + +id); e.diaAgenda = Datos.iso(d); } },
    dia(id) { e.diaAgenda = id; },
    confirmar(id) { Datos.cambiarEstado(id, 'confirmada'); avisar('Cita confirmada'); },
    atender(id) { const r = Datos.atender(id); if (r) { avisar(textoSello(r)); e.petalos = `[data-fila="${id}"]`; } },
    recordar(id) {
      const x = Datos.cita(id), c = Datos.clienta(x.clienta), s = Datos.servicio(x.servicio);
      whatsapp(c, `Hola ${pila(c.nombre)}, te recordamos tu cita en ${Datos.negocio().nombre}: ${s.nombre}, ${enFrase(x.fecha)} a las ${x.hora}. ¿Nos confirmas que vienes?`);
      return false;
    },
    animar(id) {
      const c = Datos.clienta(id), n = Datos.negocio(), f = n.meta - c.sellos;
      whatsapp(c, f <= 0 ? `Hola ${pila(c.nombre)}, completaste tu tarjeta en ${n.nombre}. Tu premio te espera: ${n.premio}. ¿Qué día te queda bien?`
        : `Hola ${pila(c.nombre)}, te ${f === 1 ? 'falta' : 'faltan'} ${plural(f, 'sello', 'sellos')} para tu premio en ${n.nombre}: ${n.premio}. ¿Te agendo una cita?`);
      return false;
    },
    'nueva-cita'() { ventanaCita(); return false; },
    qr(id) { ventanaQR(id); return false; },
    sello(id) { const r = Datos.sumarSello(id); avisar(textoSello(r)); if (!r.lleno) e.petalos = `[data-fila="${id}"] .mini`; },
    canjear(id) { const c = Datos.clienta(id); preguntar('¿Entregar el premio?', `${esc(c.nombre)} recibe: ${esc(Datos.negocio().premio)}. Su tarjeta vuelve a empezar de cero.`, 'Entregar premio', 'si-canjear', id); return false; },
    'si-canjear'(id) { Datos.canjear(id); e.petalos = `[data-fila="${id}"]`; cerrar(); avisar('Premio entregado. Empieza una tarjeta nueva.'); },
    simular(codigo) { cerrar(); e.simulado = true; recibirQR(codigo); return false; },
    'editar-servicio'(id) { ventanaServicio(id); return false; },
    'quitar-servicio'(id) { Datos.quitarServicio(id); if (!Datos.DEMO && e.servicio === id) e.servicio = null; cerrar(); avisar(Datos.DEMO ? SOLO_REAL : 'Servicio quitado'); },
    descargar() {
      const a = document.createElement('a');
      a.href = URL.createObjectURL(new Blob([Datos.copiaCSV()], { type: 'text/csv;charset=utf-8' }));
      a.download = `clientas-${Datos.dia(0)}.csv`; a.click(); setTimeout(() => URL.revokeObjectURL(a.href), 1000);
      return false;
    },
    reiniciar() { preguntar('¿Restaurar los datos de ejemplo?', 'Se borra todo lo que agregaste en esta demo.', 'Restaurar', 'si-reiniciar', ''); return false; },
    'si-reiniciar'() { Datos.reiniciar(); e.yo = null; sesion.poner('yo'); cerrar(); avisar('Datos de ejemplo restaurados'); }
  };

  const celularOk = t => t.replace(/\D/g, '').length >= 8;
  const formularios = {
    entrar(f) {
      if (!celularOk(f.celular.value)) { avisar('El celular necesita al menos 8 dígitos'); f.celular.focus(); return false; }
      if (!f.nombre.value.trim()) { avisar('Escribe tu nombre'); f.nombre.focus(); return false; }
      const c = Datos.entrar(f.nombre.value, f.celular.value);
      if (e.qr) { aplicarQR(e.qr, c.id); return false; }
      e.yo = c.id; sesion.poner('yo', c.id); e.pestana = 'inicio';
    },
    pin(f) {
      if (f.pin.value !== PIN_DEMO) { avisar(`Clave incorrecta. En la demo es ${PIN_DEMO}.`); f.pin.select(); return false; }
      e.duena = true;
    },
    cita(f) {
      if (!f.hora.value) { avisar('Elige un día con horarios libres'); return false; }
      if (!f.clienta.value && (!f.nombre.value.trim() || !celularOk(f.celular.value))) { avisar('Escribe el nombre y un celular de 8 dígitos'); return false; }
      const id = f.clienta.value || Datos.entrar(f.nombre.value, f.celular.value).id;
      if (!Datos.reservar(id, f.servicio.value, f.fecha.value, f.hora.value, 'confirmada')) { actualizarCita(); avisar('Ese horario se acaba de ocupar. Elige otro.'); return false; }
      e.diaAgenda = f.fecha.value; cerrar(); avisar('Cita agregada');
    },
    servicio(f) {
      const s = { nombre: f.nombre.value.trim(), min: +f.min.value, precio: +f.precio.value };
      if (!s.nombre) { avisar('Escribe el nombre del servicio'); return false; }
      if (f.dataset.id) s.id = f.dataset.id;
      Datos.guardarServicio(s); cerrar(); avisar(Datos.DEMO ? SOLO_REAL : 'Servicio guardado');
    },
    negocio(f) {
      const dias = [...f.querySelectorAll('[name=dias]:checked')].map(x => +x.value);
      if (f.cierra.value <= f.abre.value) { avisar('La hora de cierre tiene que ser después de abrir'); return false; }
      if (!dias.length) { avisar('Marca al menos un día'); return false; }
      Datos.guardarNegocio({ nombre: f.nombre.value.trim() || 'Mi spa', abre: f.abre.value, cierra: f.cierra.value, meta: +f.meta.value, premio: f.premio.value.trim(), dias });
      avisar(Datos.DEMO ? SOLO_REAL : 'Cambios guardados');
    }
  };

  /* ---------- Pintar y escuchar ---------- */
  function pintar() {
    const corrido = $('.dias') ? $('.dias').scrollLeft : 0;
    const antes = new Set([...app.querySelectorAll('[data-sec]')].map(x => x.dataset.sec));
    const pantalla = [e.lado, e.lado === 'duena' ? e.duena && e.panel + e.diaAgenda : e.yo && e.pestana].join();
    app.className = e.lado;
    // Así las ramas siguen meciéndose sin saltos aunque se vuelva a dibujar la pantalla.
    app.style.setProperty('--t', `${-performance.now() / 1000}s`);
    app.innerHTML = `<div class="demo" role="group" aria-label="Vista de la demo"><p>Demo hecha por <a href="https://www.instagram.com/mandragora.dev/" target="_blank" rel="noopener">@mandragora.dev</a></p>
      <button data-a="lado" data-id="clienta" aria-pressed="${e.lado === 'clienta'}">Vista clienta</button>
      <button data-a="lado" data-id="duena" aria-pressed="${e.lado === 'duena'}">Vista dueña</button></div>
      ${e.lado === 'duena' ? ladoDuena() : ladoClienta()}`;
    if (pantalla !== e.pantalla) $('main').classList.add('entra');
    e.pantalla = pantalla;
    app.querySelectorAll('[data-sec]').forEach(x => { if (!antes.has(x.dataset.sec)) x.classList.add('brota'); });
    if ($('.dias')) $('.dias').scrollLeft = corrido;
    const nueva = $('.brota:last-of-type');
    if (nueva && nueva.getBoundingClientRect().bottom > innerHeight - 90) nueva.scrollIntoView({ block: 'center', behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
    if (e.petalos) { petalos($(e.petalos)); e.petalos = null; }
  }
  document.addEventListener('click', ev => {
    const b = ev.target.closest('[data-a]');
    if (!b || !acciones[b.dataset.a]) return;
    const { a, id } = b.dataset;
    if (acciones[a](id) === false) return;
    pintar();
    // Conserva el foco para quien navega con teclado.
    const mismo = [...app.querySelectorAll('[data-a]')].find(x => x.dataset.a === a && x.dataset.id === id);
    if (mismo) mismo.focus({ preventScroll: true });
  });
  document.addEventListener('submit', ev => {
    const f = ev.target; ev.preventDefault();
    if (formularios[f.dataset.f] && formularios[f.dataset.f](f) !== false) { pintar(); window.scrollTo(0, 0); }
  });
  document.addEventListener('input', ev => {
    if (ev.target.id === 'buscar') { e.buscar = ev.target.value; $('#resultados').innerHTML = listaClientas(); }
    else if (ev.target.closest('[data-f=cita]')) actualizarCita();
  });
  window.addEventListener('datos-cambiaron', () => {
    if (e.qrAbierto && Datos.qrUsado(e.qrAbierto)) { cerrar(); avisar('Código escaneado, sello guardado'); }
    if (!(document.activeElement && document.activeElement.matches('input, select'))) pintar();
  });

  document.addEventListener('visibilitychange', () => {
    if (!document.hidden && Datos.renovar()) { cerrar(); e.diaAgenda = Datos.dia(0); e.servicio = e.fecha = e.hora = null; pintar(); }
  });

  function revisarLink() {
    const m = location.hash.match(/^#sello=([\w.]+)$/);
    if (!m) return false;
    history.replaceState(null, '', location.href.split('#')[0]);
    recibirQR(m[1]); return true;
  }
  window.addEventListener('hashchange', revisarLink);
  if (!revisarLink()) pintar();
  if ('serviceWorker' in navigator && location.protocol.startsWith('http')) navigator.serviceWorker.register('sw.js').catch(() => {});
})();
