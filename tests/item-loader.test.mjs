import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { runInNewContext } from 'node:vm';

test('el hover y la columna comparten una sola consulta por artículo', async () => {
  let requests = 0;
  const sandbox = {
    AbortSignal,
    fetch: async () => {
      requests++;
      return { ok: true, headers: { get: () => 'text/html' }, text: async () => '<article></article>' };
    },
    AqwWikiItem: { parseItem: () => ({ source: 'https://i.imgur.com/item.png', title: 'Objeto' }) }
  };
  sandbox.globalThis = sandbox;
  runInNewContext(readFileSync('src/content/item-loader.js', 'utf8'), sandbox);

  const url = 'https://aqwwiki.wikidot.com/adept-of-awe';
  const [column, hover] = await Promise.all([sandbox.AqwWikiLoader.load(url), sandbox.AqwWikiLoader.load(url)]);
  assert.equal(requests, 1);
  assert.equal(column.source, hover.source);
});

test('descarta fallos de red y fichas incompletas, pero conserva el resultado válido', async () => {
  let consultas = 0;
  const sandbox = {
    AbortSignal,
    fetch: async () => {
      consultas++;
      if (consultas === 1) throw new Error('Sin conexión');
      return new Response(consultas === 2 ? 'incompleta' : 'válida', { headers: { 'content-type': 'text/html' } });
    },
    AqwWikiItem: { parseItem: html => html === 'válida' ? { title: 'Blue' } : null }
  };
  runInNewContext(readFileSync('src/content/item-loader.js', 'utf8'), sandbox);
  const cargar = () => sandbox.AqwWikiLoader.load('https://aqwwiki.wikidot.com/blue-dragonborn-naval-commander-0-ac');
  assert.equal(await cargar(), null);
  assert.equal(await cargar(), null);
  assert.equal((await cargar()).title, 'Blue');
  assert.equal((await cargar()).title, 'Blue');
  assert.equal(consultas, 3);
});
