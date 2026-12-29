import test from 'node:test';
import assert from 'node:assert/strict';

const origen = 'https://aqwwiki.wikidot.com';
const turno = () => new Promise((resolve) => setImmediate(resolve));

class Elemento {
  constructor(texto = '') {
    this.textContent = texto;
    this.children = [];
    this.style = {};
    this.dataset = {};
    this.offsetHeight = 140;
    this.offsetWidth = 160;
    this.isConnected = true;
    this.eventos = {};
  }
  append(...elementos) {
    this.children.push(...elementos);
  }
  replaceChildren(...elementos) {
    this.children = elementos;
  }
  setAttribute(k, v) {
    this[k] = v;
  }
  removeAttribute(k) {
    if (k === 'data-visible') delete this.dataset.visible;
    else delete this[k];
  }
  addEventListener(tipo, fn) {
    this.eventos[tipo] = fn;
  }
  querySelector() {
    return this.enlace;
  }
  after(el) {
    this.fila.cells.splice(this.fila.cells.indexOf(this) + 1, 0, el);
  }
}
function fila(nombre, precio, enlace) {
  const celdas = [new Elemento(nombre), new Elemento(precio)];
  const fila = { cells: celdas };
  for (const c of celdas) c.fila = fila;
  celdas[0].enlace = enlace;
  return fila;
}

test('El lector, la tabla y la vista flotante cooperan con el orden de carga del manifiesto', async (t) => {
  const articulo = new Elemento(),
    body = new Elemento(),
    eventos = {},
    pendientes = [];
  const enlace = {
    href: origen + '/espada',
    closest() {
      return this;
    },
    contains() {
      return false;
    },
  };
  const tabla = {
    rows: [
      fila('Name', 'Price'),
      fila('Espada', '15', enlace),
      fila('Objeto', '12', { href: origen + '/ausente' }),
    ],
  };
  articulo.querySelectorAll = () => [tabla];
  const temporizador = globalThis.setTimeout;
  const programar = (fn, ms, ...args) => {
    if (![250, 1000, 3000].includes(ms)) return temporizador(fn, ms, ...args);
    const tarea = { fn, ms };
    pendientes.push(tarea);
    return tarea;
  };
  const ejecutar = async (ms) => {
    const i = pendientes.findIndex((p) => p.ms === ms);
    assert.notEqual(i, -1);
    await pendientes.splice(i, 1)[0].fn();
    await turno();
  };
  class Analizador {
    parseFromString(texto) {
      const contenido = {
        textContent: 'Price: 15',
        querySelectorAll: () => [{ getAttribute: () => '/imagen.png', closest: () => null }],
      };
      return {
        querySelector: (selector) =>
          texto === 'sin ficha'
            ? null
            : selector === '#page-content'
              ? contenido
              : { textContent: 'Espada' },
      };
    }
  }
  const entorno = {
    document: { body, createElement: () => new Elemento(), querySelector: () => articulo },
    location: { origin: origen },
    addEventListener: (tipo, fn) => {
      eventos[tipo] = fn;
    },
    innerWidth: 640,
    innerHeight: 480,
    DOMParser: Analizador,
    setTimeout: programar,
  };
  for (const k of [...Object.keys(entorno), 'AqwWikiItem', 'AqwWikiLoader']) {
    const anterior = Object.getOwnPropertyDescriptor(globalThis, k);
    t.after(() => {
      if (anterior) Object.defineProperty(globalThis, k, anterior);
      else Reflect.deleteProperty(globalThis, k);
    });
    if (k in entorno)
      Object.defineProperty(globalThis, k, {
        value: entorno[k],
        configurable: true,
        writable: true,
      });
  }
  const red = t.mock.method(globalThis, 'fetch', async (url) => {
    if (url.endsWith('/fallo')) throw Error('sin red');
    return new Response(url.endsWith('/ausente') ? 'sin ficha' : 'objeto', {
      headers: { 'content-type': 'text/html' },
    });
  });
  await import('../src/core/item-page.js');
  await import('../src/content/item-loader.js');
  await import('../src/content/preview.js');
  await import('../src/content/table-preview.js');
  const { AqwWikiItem, AqwWikiLoader } = globalThis;
  await turno();
  assert.equal(tabla.rows[0].cells[1].textContent, 'Foto');
  const miniatura = tabla.rows[1].cells[1].children[0].children[0];
  assert.equal(miniatura.src, origen + '/imagen.png');
  await ejecutar(1000);
  await ejecutar(3000);
  assert.equal(tabla.rows[2].cells[1].textContent, '—');
  miniatura.onerror();
  await ejecutar(1000);
  assert.equal(tabla.rows[1].cells[1].children[0].title, 'Espada');
  const flotante = body.children[0],
    [imagen, titulo] = flotante.children;
  const raton = { target: enlace, clientX: 30, clientY: 40 };
  const antes = red.mock.callCount();
  articulo.eventos.pointerover(raton);
  await ejecutar(250);
  assert.equal(red.mock.callCount(), antes);
  imagen.onload();
  assert.equal(flotante.dataset.visible, 'true');
  assert.equal(titulo.textContent, 'Espada');
  assert.equal(flotante.style.left, '44px');
  articulo.eventos.pointermove({ ...raton, clientX: 630, clientY: 470 });
  assert.equal(flotante.style.left, '472px');
  assert.equal(flotante.style.top, '316px');
  articulo.eventos.pointerout(raton);
  assert.equal(flotante.dataset.visible, undefined);
  articulo.eventos.pointerover(raton);
  await ejecutar(250);
  imagen.onerror();
  assert.equal(imagen.src, undefined);
  eventos.blur();
  eventos.scroll();
  assert.equal(await AqwWikiLoader.load(origen + '/fallo'), null);
  assert.equal(AqwWikiItem.articleUrl('https://[', origen), null);
  assert.equal(AqwWikiItem.articleUrl('/espada?x=1#foto', origen), enlace.href);
  assert.equal(AqwWikiItem.parseItem('sin ficha', origen), null);
});

test('Las imágenes vacías o de recurso no sustituyen la foto y una URL dañada no corta la búsqueda', async () => {
  await import('../src/core/item-page.js?imagenes');
  const { AqwWikiItem } = globalThis;
  const imagenes = [
    '',
    'javascript:alert(1)',
    '/local--files/icons/uno.png',
    '/armor_table.png',
    '/oculta.png',
    'https://[',
    '/ultima.png',
  ];
  class Analizador {
    parseFromString() {
      const nodo = {
        textContent: 'Rarity: 1',
        querySelectorAll: () =>
          imagenes.map((src) => ({
            getAttribute: () => src,
            closest: (selector) =>
              src === '/oculta.png' && selector === '.collapsible-block' ? {} : null,
          })),
      };
      return { querySelector: (s) => (s === '#page-content' ? nodo : null) };
    }
  }
  try {
    const leer = () => AqwWikiItem.parseItem('', origen + '/objeto-azul', Analizador);
    assert.deepEqual(leer(), { title: 'objeto azul', source: origen + '/ultima.png' });
    imagenes.pop();
    assert.equal(leer(), null);
  } finally {
    delete globalThis.AqwWikiItem;
  }
});
