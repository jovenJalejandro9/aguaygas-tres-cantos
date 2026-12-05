// Instalaciones Agua y Gas
(() => {
  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => [...c.querySelectorAll(s)];

  /* ---------- la casita: recorre sola sus estancias ---------- */
  const ESTANCIAS = {
    gas: { i: 'i-llama', t: 'Gas y calderas, en la cocina', d: 'Instalamos, cambiamos y reparamos calderas y calentadores. Fugas, pruebas de estanqueidad, boletines y certificados.', n: 'Instaladores de gas autorizados nº 1095' },
    reforma: { i: 'i-ducha', t: 'Reformas de baño', d: 'Cambiamos la bañera por un plato de ducha, los sanitarios o el baño entero. Nos encargamos de dirigir y controlar todo.', n: 'Presupuesto sin compromiso' },
    bano: { i: 'i-grifo', t: 'Fontanería, en el baño', d: 'Grifos que gotean, cisternas, fugas, desatascos y humedades. Grifería y sanitarios de nuestra tienda.', n: 'Tienda y exposición en Sector Literatos 37' },
    aire: { i: 'i-aire', t: 'Aire acondicionado, en el dormitorio', d: 'Te ayudamos a elegir el equipo, lo instalamos y lo mantenemos: carga de gas refrigerante y revisión de fugas.', n: 'Instaladores de climatización nº 1724' },
    calefaccion: { i: 'i-radiador', t: 'Calefacción, en el salón', d: 'Radiadores nuevos o cambiados, purgado, fugas del circuito y suelo radiante, en pisos, chalets y comunidades.', n: 'Instaladores de calefacción nº 1724' },
  };
  const casa = $('#casa'), puntos = $$('.punto'), textos = $('#casa-textos'), barra = $('#casa-barra'), pausa = $('#casa-pausa'), foco = $('.casa__foco');
  const reducido = matchMedia('(prefers-reduced-motion: reduce)');
  textos.innerHTML = puntos.map(p => { const e = ESTANCIAS[p.dataset.estancia]; return `<div class="estancia" data-estancia="${p.dataset.estancia}"><span class="estancia__icono" aria-hidden="true"><svg><use href="#${e.i}"/></svg></span><b>${e.t}</b><p>${e.d}<small>${e.n}</small></p></div>`; }).join('');
  const fichas = $$('.estancia', textos);
  /* Máquina de estados con UN solo temporizador.
     modo: 'auto' (recorre sola) | 'parado' (lo decide el cliente: elegir, tocar o el botón).
     Retenciones pasajeras que solo congelan el tiempo: ratón encima, fuera de pantalla, pestaña oculta. */
  const DUR = reducido.matches ? 6000 : 4000;
  let actual = 0, modo = 'auto', raton = false, ignorarRaton = false, fuera = false, oculta = document.hidden;
  let temporizador = null, inicio = 0, restante = DUR;
  const anim = barra.animate([{ transform: 'scaleX(0)' }, { transform: 'scaleX(1)' }], { duration: DUR, fill: 'forwards' });
  anim.pause();
  const mostrar = (i, deUsuario) => {
    actual = (i + puntos.length) % puntos.length;
    const p = puntos[actual];
    puntos.forEach(x => x.setAttribute('aria-pressed', x === p ? 'true' : 'false'));
    fichas.forEach((f, k) => f.classList.toggle('activa', k === actual));
    foco.style.setProperty('--fx', p.style.getPropertyValue('--fx'));
    foco.style.setProperty('--fy', p.style.getPropertyValue('--fy'));
    textos.setAttribute('aria-live', deUsuario ? 'polite' : 'off');
  };
  const corre = () => modo === 'auto' && !(raton && !ignorarRaton) && !fuera && !oculta;
  const reiniciarTiempo = () => { clearTimeout(temporizador); temporizador = null; restante = DUR; anim.currentTime = 0; };
  // única función que arranca o congela el temporizador; siempre cancela lo pendiente
  const actualizar = () => {
    if (corre()) {
      if (temporizador === null) {
        inicio = performance.now();
        temporizador = setTimeout(paso, restante);
        anim.currentTime = DUR - restante; anim.play();
      }
    } else if (temporizador !== null) {
      clearTimeout(temporizador); temporizador = null;
      restante = Math.max(0, restante - (performance.now() - inicio));
      anim.pause();
    }
    casa.classList.toggle('en-marcha', modo === 'auto');
    pausa.setAttribute('aria-pressed', String(modo === 'parado'));
    pausa.setAttribute('aria-label', modo === 'auto' ? 'Pausar el recorrido por la casa' : 'Seguir el recorrido por la casa');
    pausa.querySelector('use').setAttribute('href', modo === 'auto' ? '#i-pausa' : '#i-play');
  };
  function paso() { temporizador = null; mostrar(actual + 1); restante = DUR; anim.currentTime = 0; actualizar(); }
  const parar = () => { modo = 'parado'; reiniciarTiempo(); actualizar(); };
  puntos.forEach((p, i) => p.addEventListener('click', () => { mostrar(i, true); casa.classList.add('elegida'); parar(); }));
  pausa.addEventListener('click', () => {
    if (modo === 'auto') return parar();
    modo = 'auto'; ignorarRaton = true; reiniciarTiempo(); actualizar();
  });
  casa.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { raton = true; actualizar(); } });
  casa.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse') { raton = false; ignorarRaton = false; actualizar(); } });
  casa.addEventListener('pointerdown', e => { if (e.pointerType !== 'mouse' && !e.target.closest('.punto, .casa__pausa')) parar(); });
  casa.addEventListener('focusin', e => { if (e.target.matches('.punto:focus-visible')) parar(); });
  if ('IntersectionObserver' in window) new IntersectionObserver(([e]) => { fuera = !e.isIntersecting; actualizar(); }, { threshold: .2 }).observe(casa);
  document.addEventListener('visibilitychange', () => { oculta = document.hidden; actualizar(); });
  window.__casa = () => ({ actual: puntos[actual].dataset.estancia, modo, corre: corre(), temporizador: temporizador !== null });
  mostrar(0); actualizar();

  /* ---------- ¿qué te pasa? ---------- */
  const PASA = {
    gas: { t: 'Si huele a gas', gas: true, pasos: ['No enciendas ni apagues luces ni aparatos eléctricos, no uses mecheros y no llames por teléfono ni toques el timbre dentro de casa.', 'Abre puertas y ventanas para ventilar.', 'Cierra la llave general del gas.', 'Sal de casa y llama desde fuera al 112 o al teléfono de urgencias de tu compañía de gas.'], pide: 'Primero, tu seguridad. Cuando ya no haya riesgo, revisamos la instalación: somos instaladores de gas autorizados (nº 1095).', wa: 'He tenido olor a gas en casa y quiero que revisen la instalación.' },
    fuga: { t: 'Si hay una fuga de agua', pasos: ['Cierra la llave de paso general de tu casa.', 'Si el agua llega a enchufes o aparatos, baja el interruptor general de la luz.', 'Seca lo que puedas y haz fotos de dónde sale el agua.'], pide: 'Mándanos las fotos y te decimos qué hace falta.', wa: 'Tengo una fuga de agua en casa. Os mando fotos.' },
    calor: { t: 'Si no tienes agua caliente', pasos: ['Mira el manómetro de la caldera: si marca menos de 1 bar, puede que le falte presión.', 'Comprueba que llega luz a la caldera y que la llave del gas está abierta.', 'Reiníciala una sola vez. Si no arranca, no insistas.'], pide: 'Haz una foto de la pantalla de la caldera y de su placa con la marca y el modelo.', wa: 'Me he quedado sin agua caliente. Os mando foto de la caldera.' },
    error: { t: 'Si la caldera da un código de error', pasos: ['Apunta el código que sale en la pantalla.', 'Haz una foto de la placa de la caldera: marca y modelo.', 'No la reinicies una y otra vez: algunos errores se bloquean si se insiste.'], pide: 'Con el código y el modelo sabemos qué pieza hace falta antes de ir.', wa: 'Mi caldera da un código de error. Os mando foto de la pantalla y de la placa.' },
    radiador: { t: 'Si un radiador no calienta', pasos: ['Si está frío por arriba y caliente por abajo, suele tener aire: púrgalo con la llave del purgador.', 'Después mira la presión de la caldera y, si ha bajado de 1 bar, rellénala.', 'Si siguen fríos varios radiadores, puede ser la bomba o la instalación.'], pide: 'Cuéntanos cuántos radiadores fallan y desde cuándo.', wa: 'Tengo radiadores que no calientan.' },
    aire: { t: 'Aire acondicionado', pasos: ['Dinos los metros de la habitación y la orientación.', 'Si ya tienes equipo, haz foto de la placa de la unidad exterior.', 'Te asesoramos para elegir el equipo antes de comprar.'], pide: 'Presupuesto sin compromiso para instalarlo o revisarlo.', wa: 'Quiero presupuesto de aire acondicionado.' },
    bano: { t: 'Reformar el baño', pasos: ['Haz fotos del baño desde la puerta y de cerca de la bañera o la ducha.', 'Apunta las medidas aproximadas.', 'Dinos qué quieres cambiar: bañera por plato de ducha, sanitarios o el baño completo.'], pide: 'Presupuesto sin compromiso; nos encargamos de dirigir y controlar todo.', wa: 'Quiero reformar el baño. Os mando fotos y medidas.' },
    revision: { t: 'Revisión de caldera', pasos: ['Busca la marca y el modelo en la placa de la caldera.', 'Elige el plan: Básico, Confianza o Exclusivo.', 'Te damos el precio para tu caldera y cita para la revisión.'], pide: '', wa: 'Quiero contratar la revisión de mi caldera. ¿Qué precio tiene?' },
  };
  const ficha = $('#pasa-ficha'), opciones = $$('#pasa-opciones .opcion'), texto = $('#pasa-texto'), wa = $('#pasa-wa'), aviso = $('#pasa-aviso'), rehacer = $('#pasa-rehacer');
  const planes = $$('.plan[data-plan]'), waTodos = $$('a[href^="https://wa.me/"]');
  const SALUDO = 'Hola, Agua y Gas. ';
  const INICIO = { t: 'Antes de llamarnos', pasos: ['Si huele a gas, sal de casa y llama al 112 desde fuera.', 'Si sale agua, cierra la llave de paso general.', 'Haz fotos de lo que pasa y de la placa del aparato: así llevamos la pieza que hace falta.'], pide: '' };
  let frase = '', pendiente = '';
  const crecer = () => { texto.style.height = 'auto'; texto.style.height = texto.scrollHeight + 'px'; };
  const vacio = () => !texto.value.replace(/hola,?\s*agua y gas\.?/i, '').trim();
  // todos los botones de WhatsApp llevan el mismo mensaje
  const enlazar = () => {
    crecer();
    // sin nada escrito sale un mensaje neutro válido: el botón nunca se bloquea
    const msg = vacio() ? 'Hola, Agua y Gas. Quería hacer una consulta.' : texto.value.trim();
    const href = 'https://wa.me/34619284444?text=' + encodeURIComponent(msg);
    waTodos.forEach(a => a.href = href);
  };
  // solo se cambia la frase de lo elegido; si el cliente la ha reescrito, no se toca
  const ponerFrase = nueva => {
    if (frase && texto.value.includes(frase)) texto.value = texto.value.replace(frase, nueva);
    else if (vacio()) texto.value = SALUDO + nueva;
    else { pendiente = nueva; rehacer.hidden = false; enlazar(); return; }
    frase = nueva; pendiente = ''; rehacer.hidden = true; enlazar();
  };
  rehacer.addEventListener('click', () => { texto.value = SALUDO + pendiente; frase = pendiente; pendiente = ''; rehacer.hidden = true; enlazar(); texto.focus(); });
  texto.addEventListener('input', enlazar);
  const pintar = p => {
    $('#pasa-titulo').textContent = p.t;
    $('#pasa-lista').innerHTML = p.pasos.map(x => `<li>${x}</li>`).join('');
    const pide = $('#pasa-pide'); pide.textContent = p.pide; pide.hidden = !p.pide;
    ficha.classList.toggle('es-gas', !!p.gas);
    $('#pasa-mensaje').hidden = wa.hidden = !!p.gas;
    $('#pasa-112').hidden = !p.gas;
  };
  const elegirPasa = (clave, { mover = false, plan } = {}) => {
    const p = PASA[clave], b = opciones.find(x => x.dataset.pasa === clave);
    opciones.forEach(x => x.setAttribute('aria-pressed', x === b ? 'true' : 'false'));
    planes.forEach(x => x.setAttribute('aria-pressed', String(x.dataset.plan === plan)));
    pintar(p);
    if (!p.gas) ponerFrase(plan ? `Quiero el plan ${plan} de mantenimiento para mi caldera. ¿Qué precio tiene?` : p.wa);
    if (mover) (p.gas ? $('#pasa-titulo') : $('#pasa-mensaje')).scrollIntoView({ behavior: reducido.matches ? 'auto' : 'smooth', block: 'center' });
  };
  opciones.forEach(b => b.addEventListener('click', () => elegirPasa(b.dataset.pasa, { mover: innerWidth < 860 })));
  $('#pasa-copiar').addEventListener('click', async e => {
    const btn = e.currentTarget, use = btn.querySelector('use');
    try { await navigator.clipboard.writeText(texto.value.trim()); } catch (_) { texto.select(); document.execCommand('copy'); }
    use.setAttribute('href', '#i-ok'); btn.classList.add('hecho'); aviso.textContent = 'Copiado';
    setTimeout(() => { use.setAttribute('href', '#i-copiar'); btn.classList.remove('hecho'); aviso.textContent = ''; }, 1800);
  });
  planes.forEach(b => b.addEventListener('click', () => {
    elegirPasa('revision', { plan: b.dataset.plan });
    $('#que-te-pasa').scrollIntoView({ behavior: reducido.matches ? 'auto' : 'smooth' });
  }));
  // de inicio no hay nada elegido: consejos generales y el saludo
  pintar(INICIO); texto.value = SALUDO; enlazar();
  addEventListener('resize', crecer); document.fonts && document.fonts.ready.then(crecer);

  /* ---------- abierto ahora (Madrid): L–V 9–14 y 16–19 ---------- */
  try {
    // festivos nacionales y de la Comunidad de Madrid (cerrado): revisar cada año
    const FESTIVOS = new Set(['2026-03-21', '2026-04-02', '2026-04-03', '2026-05-01', '2026-05-02', '2026-06-24', '2026-08-15', '2026-10-12', '2026-11-02', '2026-12-07', '2026-12-08', '2026-12-25', '2027-01-01', '2027-01-06', '2027-03-19', '2027-03-25', '2027-03-26', '2027-05-01', '2027-08-16', '2027-10-12', '2027-11-01', '2027-12-06', '2027-12-08', '2027-12-25']);
    const TRAMOS = [[], [[540, 840], [960, 1140]], [[540, 840], [960, 1140]], [[540, 840], [960, 1140]], [[540, 840], [960, 1140]], [[540, 840], [960, 1140]], []];   // por día de la semana (0 = domingo), en minutos
    const DIAS = ['domingo', 'lunes', 'martes', 'miércoles', 'jueves', 'viernes', 'sábado'];
    const hm = x => `${Math.floor(x / 60)}:${String(x % 60).padStart(2, '0')}`;
    const p = Object.fromEntries(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Madrid', year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }).formatToParts(new Date()).map(x => [x.type, x.value]));
    const f0 = Date.UTC(+p.year, +p.month - 1, +p.day), wd = new Date(f0).getUTCDay(), min = +p.hour * 60 + +p.minute;
    const tramos = k => FESTIVOS.has(new Date(f0 + k * 864e5).toISOString().slice(0, 10)) ? [] : TRAMOS[(wd + k) % 7];
    const hoy = tramos(0), ahora = hoy.find(([a, b]) => min >= a && min < b), luego = hoy.find(([a]) => min < a);
    const abierto = !!ahora;
    let txt;
    if (ahora) txt = `Abierto · hasta las ${hm(ahora[1])}`;
    else if (luego) txt = `Cerrado · abre hoy a las ${hm(luego[0])}`;
    else for (let k = 1; k < 15; k++) { const t = tramos(k); if (t.length) { txt = `Cerrado · abre ${k === 1 ? 'mañana' : 'el ' + DIAS[(wd + k) % 7]} a las ${hm(t[0][0])}`; break; } }
    $$('#estado, #estado-hero, #estado-pie').forEach(e => { e.classList.toggle('abierto', abierto); e.querySelector('span').textContent = txt; });
    // pie: el día de hoy destacado en la semana (si es festivo, lo dice)
    const fila = $(`#semana [data-dia="${wd}"]`);
    if (fila) { fila.classList.add('hoy'); fila.setAttribute('aria-current', 'date'); }
    // la semana que viene, empezando hoy: un día laborable que cae en festivo lo dice
    for (let k = 0; k < 7; k++) { const d = (wd + k) % 7, f = $(`#semana [data-dia="${d}"]`); if (f && TRAMOS[d].length && !tramos(k).length) f.lastElementChild.textContent = 'Festivo · cerrado'; }
  } catch (e) {}

  /* ---------- menú del móvil ---------- */
  const hoja = $('#hoja-menu'), abrir = $('#abrir-menu'), cerrar = $('#cerrar-menu');
  const menu = v => { hoja.hidden = !v; abrir.setAttribute('aria-expanded', v); document.body.style.overflow = v ? 'hidden' : ''; (v ? cerrar : abrir).focus(); };
  abrir.addEventListener('click', () => menu(true));
  cerrar.addEventListener('click', () => menu(false));
  $$('a', hoja).forEach(a => a.addEventListener('click', () => menu(false)));
  addEventListener('keydown', e => {
    if (hoja.hidden) return;
    if (e.key === 'Escape') return menu(false);
    if (e.key === 'Tab') { const f = $$('a,button', hoja), pri = f[0], ult = f[f.length - 1];
      if (e.shiftKey && document.activeElement === pri) { e.preventDefault(); ult.focus(); }
      else if (!e.shiftKey && document.activeElement === ult) { e.preventDefault(); pri.focus(); } }
  });

  /* ---------- cinta de marcas: tantas copias como pida el ancho; el bucle avanza exactamente una copia ---------- */
  const pista = $('.cinta__pista'), marco = pista && pista.parentElement, juego = pista && pista.querySelector('ul');
  if (pista && juego) {
    const medir = () => {
      // ancho natural del juego redondeado hacia arriba: cada copia empieza en un píxel entero y el reinicio no tiembla
      const w = Math.ceil([...juego.children].reduce((t, li) => t + li.getBoundingClientRect().width, 0)); if (!w) return;
      const hacen = Math.ceil(marco.clientWidth / w) + 1;   // con k copias se cubre el ancho en todo instante: k·w ≥ w + ancho
      for (let n = pista.children.length; n < hacen; n++) {
        const c = juego.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach(i => { i.alt = ''; }); pista.append(c);
      }
      pista.style.setProperty('--paso', `${w}px`);
      pista.style.setProperty('--dur', `${(w / 30).toFixed(2)}s`);   // velocidad fija: 30 px/s en cualquier ancho
    };
    if ('ResizeObserver' in window) new ResizeObserver(medir).observe(marco); else addEventListener('resize', medir);
    medir();
  }
})();

/* indicador de desplazamiento: se va en cuanto se baja un poco (y deja de ser enfocable) */
;(() => { const d = document.querySelector('.desliza'); if (!d) return; const ver = () => d.classList.toggle('fuera', scrollY > 40); addEventListener('scroll', ver, { passive: true }); ver(); })();
