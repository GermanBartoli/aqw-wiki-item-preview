<p align="center"><img src="assets/icon128.png" alt="AQW Wiki · Item Preview" width="104" /></p>

<h1 align="center">AQW Wiki · Item Preview</h1>

<p align="center"><strong>Mirá las imágenes de los objetos directamente en las tiendas y enlaces de AQW Wiki.</strong></p>

<p align="center">
  <a href="https://github.com/GermanBartoli/aqw-wiki-item-preview/releases"><img src="https://img.shields.io/github/v/release/GermanBartoli/aqw-wiki-item-preview?label=versi%C3%B3n&amp;style=flat-square&amp;color=814324" alt="Última versión publicada" /></a>
  <img src="https://img.shields.io/badge/Tecnolog%C3%ADa-JavaScript%20%2B%20Manifest%20V3-814324?style=flat-square" alt="Tecnología · JavaScript + Manifest V3" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-Miniaturas-814324?style=flat-square" alt="Función · Miniaturas" />
  <img src="https://img.shields.io/badge/Funci%C3%B3n-Vistas%20previas-814324?style=flat-square" alt="Función · Vistas previas" />
  <a href="https://github.com/GermanBartoli/aqw-wiki-item-preview"><img src="https://img.shields.io/badge/GitHub-GermanBartoli-181717?logo=github" alt="Repositorio" /></a>
  <a href="https://github.com/GermanBartoli/aqw-wiki-item-preview/actions/workflows/ci.yml"><img src="https://github.com/GermanBartoli/aqw-wiki-item-preview/actions/workflows/ci.yml/badge.svg" alt="Verificaciones" /></a>
</p>

<p align="center">
  <a href="https://github.com/GermanBartoli/aqw-wiki-item-preview/releases">Descargas</a> ·
  <a href="#primeros-pasos">Empezar</a> ·
  <a href="#mapa-del-repositorio">Mapa del repositorio</a> ·
  <a href="#autoría-de-esta-documentación">Autoría</a>
</p>

![Vista del proyecto: AQW Wiki · Item Preview](docs/media/wiki-shop-preview-200px.png)

## Primeros pasos

1. Descargá el ZIP indicado en Descarga y cargá la carpeta descomprimida en Chrome.
2. Abrí una tienda de AQW Wiki con columnas Name y Price: aparecerá la columna Foto.
3. Apuntá a un enlace de objeto para ver su imagen; la extensión reutiliza la información mientras la pestaña siga abierta.

## Referencia y detalles

<img src="docs/media/logo.svg" alt="AQW Wiki Item Preview" width="600">

Extensión de Chrome que muestra imágenes de objetos en las tablas de [AQW Wiki](https://aqwwiki.wikidot.com/) y al dejar el mouse sobre sus enlaces. Por ejemplo, en [Trissa's Shop](https://aqwwiki.wikidot.com/trissa-s-shop) aparece una columna **Foto** junto a [Adept of Awe](https://aqwwiki.wikidot.com/adept-of-awe).

## Ejemplo

| Enlace en la tienda |
| --- |
| <img src="docs/media/wiki-shop-preview-200px.png" alt="Trissa's Shop con la columna Foto y las armaduras en miniaturas de 200 × 200 píxeles" width="700"> |

La primera captura muestra la extensión en la pestaña **Classes / Armors** de Trissa's Shop. La columna **Foto** presenta las imágenes en un área de **200 × 200 px**.

## Qué hace

- Reconoce enlaces de artículos dentro del contenido de la wiki, incluso en pestañas de tiendas.
- Añade una columna **Foto** con imágenes de **200 × 200 px** a las tablas de objetos con **Name** y **Price**. Carga todas las miniaturas, incluso en pestañas ocultas, con hasta tres consultas simultáneas.
- Si falla la carga de una ficha o una imagen en la tabla, espera un segundo antes de reintentar. Si vuelve a fallar, espera tres segundos para el último intento. Solo muestra un guion si fallan los tres intentos.
- Consulta el artículo enlazado tras una pausa de 250 ms y muestra la primera imagen del objeto.
- Omite iconos de AC, rareza y categorías, además de páginas que no son fichas de objetos.
- Oculta la imagen al salir del enlace o desplazar la página. Conserva resultados en memoria durante la pestaña.

## Descarga

Descargá [aqw-wiki-item-preview-1.1.15.zip](https://github.com/GermanBartoli/aqw-wiki-item-preview/releases/download/v1.1.15/aqw-wiki-item-preview-1.1.15.zip) y descomprimilo para cargar la extensión en Chrome.

## Instalación

1. Descargá el ZIP del release y descomprimilo.
2. Abrí `chrome://extensions` y activá **Modo desarrollador**.
3. Pulsá **Cargar descomprimida** y elegí la carpeta extraída.
4. Abrí o recargá una página de AQW Wiki.

## Pruebas y cobertura

Usá [Bun 1.5.0](https://bun.com/docs/installation) para las pruebas y conservá pnpm para los paquetes.

- `pnpm test` ejecuta las pruebas con Bun, aisladas por archivo. `pnpm run test:node` ejecuta los mismos casos con Node.js.
- `pnpm run lint` exige cero errores y advertencias.
- `pnpm run fmt:check` revisa los archivos JavaScript y TypeScript nuevos o modificados desde `HEAD`. `pnpm run fmt` aplica el formato a esos archivos completos con finales CRLF.
- `pnpm run cobertura` exige un 100 % de líneas y funciones en los módulos medidos por Bun y genera `coverage/lcov.info`. Los archivos que no se cargan quedan fuera del cálculo.
- `pnpm run verificar` ejecuta en paralelo el análisis y las pruebas con cobertura. GitHub Actions también verifica el formato antes de publicar.

En una copia nueva sin hooks previos, ejecutá `git config --local core.hooksPath .githooks` una vez. El control previo al commit comprueba el código y el formato de los archivos preparados sin modificar el índice. Si ya usás otros hooks, integrá `.githooks/pre-commit` en tu flujo.

## Desarrollo

Requiere Node.js 24 o posterior y PowerShell para generar el ZIP. No hay paquetes que instalar.

```sh
pnpm test
pnpm run build
pnpm run package
```

`dist/` es la carpeta para **Cargar descomprimida**. `releases/` contiene el ZIP. Ver [arquitectura](docs/arquitectura.md) y [verificación](docs/verificacion.md).

```text
src/core/           Selección de enlaces e imágenes
src/content/        Vista flotante, columna de fotos y caché compartida
assets/             Iconos de la extensión
tests/              Pruebas del analizador
scripts/            Build, iconos y paquete ZIP
docs/               Arquitectura, verificación e imágenes
.github/workflows/  Verificación automática
```

## Privacidad y límites

No requiere cuenta, configuración ni permisos fuera de `aqwwiki.wikidot.com`. La extensión no guarda datos ni usa telemetría. Consulta los artículos enlazados en las tablas de objetos al abrir la página y los demás al apuntar a sus enlaces. Carga las imágenes desde los hosts que esos artículos utilizan.

La selección usa la estructura actual de las fichas de AQW Wiki. Una página sin imagen útil, una imagen caída o un cambio de formato en la wiki pueden dejar la vista previa vacía. No está publicada en Chrome Web Store ni es un producto oficial de AQW Wiki.

## Licencia y créditos

Código bajo licencia [MIT](LICENSE). Las capturas de AQW Wiki son material de referencia aportado para el proyecto; el contenido de la wiki indica [CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/) salvo indicación contraria. Las imágenes de los objetos permanecen en sus hosts originales.

## Mapa del repositorio

- [package.json](<package.json>)
- [LICENSE](<LICENSE>)
- [docs/arquitectura.md](<docs/arquitectura.md>)
- [docs/verificacion.md](<docs/verificacion.md>)

## Autoría de esta documentación

Repositorio mantenido por [Germán Bartoli](https://github.com/GermanBartoli). Guía revisada y actualizada con **Codex**, coautor de esta actualización documental. Los autores, colaboradores, licencias y recursos de terceros conservan sus créditos originales.

Los commits de esta revisión incluyen `Co-authored-by: Codex <noreply@openai.com>`; esta atribución no modifica la autoría del historial anterior.

<!-- firma-german-bartoli -->
<p align="center">
  <a href="https://germanbartoli.pages.dev/">
    <img src="docs/autor/german-bartoli.webp" alt="German Bartoli — Developer" width="96" height="96" /><br />
    Hecho por Germán Bartoli · Ver portfolio
  </a>
</p>

## Guías y comunidad

[Guía de uso](GUIA_DE_USO.md) · [Preguntas frecuentes](PREGUNTAS_FRECUENTES.md) · [Cómo colaborar](CONTRIBUTING.md) · [Código de conducta](CODE_OF_CONDUCT.md)
