# taller-wiki
Taller.Wiki - Enciclopedia interactiva de mantenimiento (Proyecto 3).
Autor: Biel Aicart Guerrero

VERSIÓN ONLINE:
https://bielaicartguerrero.github.io/taller-wiki/

CÓMO ABRIRLO EN LOCAL:
El proyecto carga las fichas desde data/terminos.json con fetch, por lo que
no funciona abriendo index.html con doble clic. Hay que usar un servidor local.

Opción 1 (VS Code):
  1. Abrir la carpeta del proyecto en Visual Studio Code.
  2. Instalar la extensión "Live Server".
  3. Clic derecho en index.html > "Open with Live Server".

Opción 2 (Python):
  1. Abrir una terminal en la carpeta del proyecto.
  2. Ejecutar: python -m http.server
  3. Abrir en el navegador: http://localhost:8000

ESTRUCTURA:
  index.html              Página principal con buscador y categorías
  ficha.html              Plantilla de cada término
  categoria.html          Listado de fichas por categoría
  css/estilos.css         Estilos
  js/app.js               Lógica de la aplicación
  data/terminos.json      Contenido de las fichas
