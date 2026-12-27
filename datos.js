/* Capa de datos.
   Hoy guarda todo en este navegador (localStorage) con datos inventados.
   Para la versión real, se reemplaza el interior de estas funciones por Firebase;
   app.js solo habla con el objeto Datos. */
const Datos = (() => {
  const CLAVE = 'spa-demo-datos-v1';
  // Demo: se reinicia cada día y no guarda ajustes. En la versión real, poner false.
  const DEMO = true;
  let db;

  const dos = n => String(n).padStart(2, '0');
  const iso = d => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
  const dia = n => { const d = new Date(); d.setHours(12, 0, 0, 0); d.setDate(d.getDate() + n); return iso(d); };
  const aMin = h => { const [a, b] = h.split(':'); return a * 60 + +b; };
  const aHora = m => `${dos(Math.floor(m / 60))}:${dos(m % 60)}`;
  const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);

  function ejemplo() {
    const cita = (id, clienta, servicio, d, hora, estado) => ({ id, clienta, servicio, fecha: dia(d), hora, estado });
    return {
      creado: dia(0),
      negocio: { nombre: 'Retama Spa', meta: 6, premio: 'Masaje relajante gratis',
        abre: '09:00', cierra: '19:00', dias: [0, 1, 2, 3, 4, 5, 6] },
      servicios: [
        { id: 's1', nombre: 'Masaje relajante', min: 60, precio: 120 },
        { id: 's2', nombre: 'Masaje descontracturante', min: 60, precio: 150 },
        { id: 's3', nombre: 'Piedras calientes', min: 90, precio: 180 },
        { id: 's4', nombre: 'Limpieza facial', min: 45, precio: 100 }
      ],
      // ejemplo:true = persona inventada; WhatsApp se abre sin número para no escribirle a nadie.
      clientas: [
        { id: 'c1', nombre: 'Sofía Rojas', celular: '00000001', sellos: 5, canjes: 0, ejemplo: true },
        { id: 'c2', nombre: 'Ana Quispe', celular: '00000002', sellos: 2, canjes: 1, ejemplo: true },
        { id: 'c3', nombre: 'Carmen Flores', celular: '00000003', sellos: 6, canjes: 0, ejemplo: true },
        { id: 'c4', nombre: 'Luis Vargas', celular: '00000004', sellos: 1, canjes: 0, ejemplo: true },
        { id: 'c5', nombre: 'Mariana Paz', celular: '00000005', sellos: 3, canjes: 2, ejemplo: true }
      ],
      citas: [
        cita('a1', 'c2', 's1', 0, '09:30', 'atendida'),
        cita('a2', 'c5', 's3', 0, '11:00', 'confirmada'),
        cita('a3', 'c1', 's1', 0, '15:00', 'confirmada'),
        cita('a4', 'c4', 's2', 0, '17:00', 'pendiente'),
        cita('a5', 'c3', 's1', 1, '10:00', 'confirmada'),
        cita('a6', 'c2', 's4', 1, '12:00', 'pendiente'),
        cita('a7', 'c5', 's2', 1, '16:00', 'confirmada'),
        cita('a8', 'c4', 's1', 2, '11:00', 'pendiente'),
        cita('a9', 'c1', 's2', -14, '15:00', 'atendida')
      ],
      qrUsados: []
    };
  }

  function guardar() {
    try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch (e) { /* sin almacenamiento: dura hasta cerrar */ }
  }
  function cargar() {
    try { db = JSON.parse(localStorage.getItem(CLAVE)); } catch (e) { db = null; }
    if (!db || DEMO && db.creado !== dia(0)) { db = ejemplo(); guardar(); }
  }
  cargar();
  // Mantiene sincronizadas dos pestañas abiertas (dueña y clienta).
  window.addEventListener('storage', e => {
    if (e.key === CLAVE) { cargar(); window.dispatchEvent(new Event('datos-cambiaron')); }
  });

  const servicio = id => db.servicios.find(s => s.id === id);
  const clienta = id => db.clientas.find(c => c.id === id);
  const soloNumeros = t => String(t).replace(/\D/g, '');

  const api = {
    DEMO,
    // Si la demo quedó abierta de un día para otro, vuelve a los datos de ejemplo.
    renovar() { if (!DEMO || db.creado === dia(0)) return false; cargar(); return true; },
    dia, iso, aMin, aHora,
    negocio: () => db.negocio,
    servicios: () => db.servicios.filter(s => !s.oculto),
    servicio, clienta,
    clientas: () => [...db.clientas].sort((a, b) => a.nombre.localeCompare(b.nombre, 'es')),
    citasDelDia: f => db.citas.filter(c => c.fecha === f && c.estado !== 'cancelada')
      .sort((a, b) => a.hora.localeCompare(b.hora)),
    citasDe: id => db.citas.filter(c => c.clienta === id && c.estado !== 'cancelada')
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora)),
    cita: id => db.citas.find(c => c.id === id),
    pendientes: () => db.citas.filter(c => c.estado === 'pendiente' && c.fecha >= dia(0)).length,

    abierto: f => db.negocio.dias.includes(new Date(f + 'T12:00').getDay()),
    horasLibres(fecha, idServicio) {
      const s = servicio(idServicio), n = db.negocio;
      if (!s || !api.abierto(fecha)) return [];
      const ahora = new Date();
      const desde = fecha === dia(0) ? ahora.getHours() * 60 + ahora.getMinutes() : -1;
      if (fecha < dia(0)) return [];
      const ocupadas = api.citasDelDia(fecha).map(c => [aMin(c.hora), aMin(c.hora) + servicio(c.servicio).min]);
      const libres = [];
      for (let m = aMin(n.abre); m + s.min <= aMin(n.cierra); m += 30) {
        if (m > desde && !ocupadas.some(([i, f]) => m < f && m + s.min > i)) libres.push(aHora(m));
      }
      return libres;
    },

    entrar(nombre, celular) {
      const cel = soloNumeros(celular);
      let c = db.clientas.find(x => x.celular === cel);
      if (!c) {
        c = { id: nuevoId(), nombre: nombre.trim(), celular: cel, sellos: 0, canjes: 0 };
        db.clientas.push(c); guardar();
      }
      return c;
    },

    // Vuelve a revisar el horario al guardar, por si alguien lo tomó antes.
    reservar(idClienta, idServicio, fecha, hora, estado = 'pendiente') {
      if (!api.horasLibres(fecha, idServicio).includes(hora)) return null;
      const c = { id: nuevoId(), clienta: idClienta, servicio: idServicio, fecha, hora, estado };
      db.citas.push(c); guardar();
      return c;
    },
    cambiarEstado(id, estado) {
      const c = api.cita(id);
      if (!c || c.estado === estado) return;
      c.estado = estado;
      guardar();
    },
    atender(id) {
      const c = api.cita(id);
      if (!c || c.estado === 'atendida') return null;
      c.estado = 'atendida';
      return api.sumarSello(c.clienta);
    },

    sumarSello(id) {
      const c = clienta(id);
      if (!c) return null;
      const lleno = c.sellos >= db.negocio.meta;
      if (!lleno) c.sellos++;
      guardar();
      return { clienta: c, lleno };
    },
    canjear(id) {
      const c = clienta(id);
      if (!c || c.sellos < db.negocio.meta) return false;
      c.sellos = 0; c.canjes++; guardar();
      return true;
    },

    // QR de un solo uso: código.clienta.vencimiento ("nueva" si todavía no tiene cuenta).
    // En la versión real el código se valida en el servidor, no en el celular.
    crearQR: idClienta => [nuevoId(), idClienta || 'nueva', Date.now() + 5 * 60000].join('.'),
    revisarQR(codigo) {
      const [id, quien, vence] = String(codigo).split('.');
      if (!id || !quien || !+vence) return { error: 'Este código no es válido. Pide uno nuevo.' };
      if (db.qrUsados.includes(id)) return { error: 'Este código ya se usó. Pide uno nuevo.' };
      if (Date.now() > +vence) return { error: 'Este código venció. Pide uno nuevo.' };
      return { id, clienta: clienta(quien) || null };
    },
    usarQR(codigo, idClienta) {
      const r = api.revisarQR(codigo);
      if (r.error) return r;
      const res = api.sumarSello(idClienta);
      if (!res) return { error: 'No encontramos esa cuenta.' };
      db.qrUsados.push(r.id); guardar();
      return res;
    },
    qrUsado: codigo => db.qrUsados.includes(String(codigo).split('.')[0]),

    guardarNegocio(cambios) { if (DEMO) return; Object.assign(db.negocio, cambios); guardar(); },
    guardarServicio(s) {
      if (DEMO) return;
      const viejo = s.id && servicio(s.id);
      if (viejo) Object.assign(viejo, s); else db.servicios.push({ ...s, id: nuevoId() });
      guardar();
    },
    quitarServicio(id) { if (DEMO) return; servicio(id).oculto = true; guardar(); },
    copiaCSV() {
      if (DEMO) return '';
      const celda = v => { let t = String(v); if (/^[=+\-@]/.test(t)) t = "'" + t; return `"${t.replace(/"/g, '""')}"`; };
      const filas = [['Nombre', 'Celular', 'Sellos', 'Premios canjeados', 'Visitas']];
      api.clientas().forEach(c => filas.push([c.nombre, c.celular, c.sellos, c.canjes,
        db.citas.filter(x => x.clienta === c.id && x.estado === 'atendida').length]));
      return '\ufeff' + filas.map(f => f.map(celda).join(';')).join('\r\n');
    },
    reiniciar() { db = ejemplo(); guardar(); }
  };
  return api;
})();
