//////////////// PR: LÓGICA DE TALLER.WIKI //////////////////
/////////////////// BIEL AICART GUERRERO  /////////////////////


/*
  Creamos la lógica de la aplicación y se utilizará tanto en index.html, ficha.html como en categoria.html.
  Cargaremos las fichas desde un archivo JSON que creará el contenido de la pagina de forma dinámica.
    - Mediante la función buscar() localizamos términos por título, sinónimos o resumen.
    - Mediante la función enlazar() convertimos en hiperenlaces las palabras que coinciden con otras fichas.
    - Utilizamos bucles for para recorrer los datos y construimos el HTML como texto.
*/

// Constantes y variables globales
const NOMBRES_CAT = {fijaciones: "Fijaciones", fontaneria: "Fontanería", electricidad: "Electricidad básica"};   // Los nombres de las categorías, para mostrarlos en la página.
let terminos = [];                                                                                               // Array de objetos con todas las fichas, que cargaremos desde el JSON.

// Función para quitar tildes y convertir a minúsculas, para poder comparar palabras sin importar acentos ni mayúsculas.
function quitarTildes(texto) {
    texto = texto.toLowerCase();
    texto = texto.replace(/á/g, "a");
    texto = texto.replace(/é/g, "e");
    texto = texto.replace(/í/g, "i");
    texto = texto.replace(/ó/g, "o");
    texto = texto.replace(/ú/g, "u");
    return texto.trim();
}

// Función para cargar el JSON con las fichas y construir la página correspondiente según si estamos en index.html, ficha.html o categoria.html.
async function cargar() {
    try {
        const respuesta = await fetch("data/terminos.json");        // Cargamos el JSON con las fichas desde el archivo data/terminos.json.
        terminos = await respuesta.json();                          // Guardamos el array de fichas en la variable global terminos.
    } catch (error) {
        // Si hay un error al cargar el JSON, mostramos un mensaje de error en la página y salimos de la función.
        document.body.insertAdjacentHTML("afterbegin", '<p style="background:#fdd;padding:10px">No se pudo cargar terminos.json. Abre el proyecto con un servidor local (por ejemplo Live Server de VS Code).</p>');
        return;                                                     
    }

    // Iniciamos la barra de búsqueda, que funciona tanto en index.html como en ficha.html.
    iniciarsearchbar();                                             

    // Si estamos en index.html, pintamos la página de inicio con todas las categorías y sus fichas.
    if (document.getElementById("categorias")) {                    
        pintarInicio();
    }
    // Si estamos en ficha.html, pintamos la ficha correspondiente.
    if (document.getElementById("ficha")) {                         
        pintarFicha();
    }
    // Si estamos en categoria.html, pintamos la categoría correspondiente con sus fichas.
    if (document.getElementById("categoria")) {
        pintarCategoria();
    }
}

// Función para buscar términos por título, sinónimos o resumen, y devolver un array de fichas encontradas ordenadas por relevancia.
function buscar(texto) {
    const q = quitarTildes(texto);
    const encontrados = [];

    // Si el campo de búsqueda está vacío, devolvemos un array vacío para no mostrar resultados.
    if (q === "") {                                                 
        return [];
    }

    // Recorremos todas las fichas y comprobamos si el título, algún sinónimo o el resumen contienen lo escrito en el campo de búsqueda.
    for (let i = 0; i < terminos.length; i++) {
        const ficha = terminos[i];
        const nombres = [ficha.titulo].concat(ficha.sinonimos);     // Creamos un array con el título y los sinónimos de la ficha para poder compararlos con lo escrito en el campo de búsqueda.
        let puntos = 0;                                             // Puntuación de coincidencia: 3 = exacta, 2 = empieza por, 1 = contiene, 0 = no coincide.

        // Revisamos cada nombre (título y sinónimos) y calculamos la puntuación según el tipo de coincidencia.
        for (let j = 0; j < nombres.length; j++) {
            const nombre = quitarTildes(nombres[j]);

            // Si hay coincidencia exacta, empezando por o contiene, asignamos la puntuación correspondiente.
            if (nombre === q) {
                puntos = 3;                                         // Coincidencia exacta con el título o sinónimo.
            } else if (nombre.startsWith(q) && puntos < 2) {
                puntos = 2;                                         // El nombre empieza por lo escrito.
            } else if (nombre.includes(q) && puntos < 1) {
                puntos = 1;                                         // El nombre contiene lo escrito en cualquier parte.
            }
        }

        // Si no hay coincidencia en el título ni sinónimos, pero sí en el resumen, asignamos 1 punto.
        if (puntos === 0 && quitarTildes(ficha.resumen).includes(q)) {
            puntos = 1;
        }

        // Si la ficha tiene algún punto de coincidencia, la añadimos al array de encontrados con su puntuación.
        if (puntos > 0) {
            encontrados.push({ficha: ficha, puntos: puntos});
        }
    }

    // Ordenamos los resultados encontrados por puntuación de mayor a menor, para mostrar primero los más relevantes.
    encontrados.sort(function (a, b) {
        return b.puntos - a.puntos;
    }
  );

    // Creamos un array resultado que contendrá solo las fichas encontradas, hasta un máximo de 8 resultados.
    const resultado = [];
    
    // Recorremos los resultados encontrados y añadimos sus fichas al array resultado, hasta un máximo de 8.
    for (let i = 0; i < encontrados.length && i < 8; i++) {
        resultado.push(encontrados[i].ficha);
    }

    return resultado;
}

// Iniciamos la barra de búsqueda, que funciona tanto en index.html como en ficha.html, mostrando resultados en tiempo real y permitiendo ir a la ficha del primer resultado al pulsar Enter.
function iniciarsearchbar() {
    const campo = document.getElementById("buscar");
    const lista = document.getElementById("resultados");

    // Al escribir en el campo de búsqueda, buscamos los términos y mostramos los resultados en la lista desplegable.
    campo.addEventListener("input", function () {
        const resultados = buscar(campo.value);
        let html = "";

        // Si no hay resultados y el campo no está vacío, mostramos un mensaje de "Sin resultados".
        if (resultados.length === 0 && campo.value.trim() !== "") {
            html = "<li><a>Sin resultados</a></li>";
        }

        // Si hay resultados, construimos la lista de resultados con enlaces a las fichas correspondientes.
        for (let i = 0; i < resultados.length; i++) {
            html += '<li><a href="ficha.html?id=' + resultados[i].id + '">' + resultados[i].titulo +
                    ' <small>· ' + NOMBRES_CAT[resultados[i].categoria] + '</small></a></li>';
        }

        lista.innerHTML = html;
    }
  );

    // Al pulsar Enter en el campo de búsqueda, si hay resultados, redirigimos a la ficha del primer resultado.
    campo.addEventListener("keydown", function (evento) {
        // Si la tecla pulsada es Enter, buscamos los resultados y redirigimos a la ficha del primer resultado si existe.
        if (evento.key === "Enter") {
            const resultados = buscar(campo.value);
            // Si hay resultados, redirigimos a la ficha del primer resultado.
            if (resultados.length > 0) {
                location.href = "ficha.html?id=" + resultados[0].id;
            }
        }
    }
  );

    // Si se hace clic fuera de la barra de búsqueda o la lista de resultados, vaciamos la lista para ocultarla.
    document.addEventListener("click", function (evento) {
        // Si el clic no es dentro de la barra de búsqueda ni de la lista de resultados, vaciamos la lista para ocultarla.
        if (!evento.target.closest(".searchbar")) {
            lista.innerHTML = "";
        }
    }
  );
}

// Pintamos la página de inicio con todas las categorías y sus fichas, construyendo el HTML dinámicamente según los datos del JSON.
function pintarInicio() {
    const contenedor = document.getElementById("categorias");
    const codigos = Object.keys(NOMBRES_CAT);                       // Obtenemos los códigos de las categorías desde el objeto NOMBRES_CAT, que son las claves del objeto.
    let html = "";

    // Recorremos todas las categorías y construimos una tarjeta para cada una, con su título y la lista de fichas que pertenecen a esa categoría.
    for (let i = 0; i < codigos.length; i++) {
        // Creamos una tarjeta con el título de la categoría y un enlace a la página de categoría correspondiente, y abrimos una lista para las fichas.
        html += '<div class="tarjeta"><h3><a href="categoria.html?cat=' + codigos[i] + '">' + NOMBRES_CAT[codigos[i]] + '</a></h3><ul>';

        // Revisamos todas las fichas y añadimos a la lista solo las que pertenecen a esta categoría, creando un enlace a su ficha.
        for (let j = 0; j < terminos.length; j++) {
            // Si la ficha pertenece a la categoría, añadimos un enlace a su ficha en la lista.
            if (terminos[j].categoria === codigos[i]) {
                html += '<li><a href="ficha.html?id=' + terminos[j].id + '">' + terminos[j].titulo + '</a></li>';
            }
        }

        html += '</ul></div>';
    }
    contenedor.innerHTML = html;
}

// Enlazamos palabras del texto con otras fichas si coinciden con su título o algún sinónimo, evitando enlazar la ficha actual y repeticiones de enlaces.
function enlazar(texto, actualId) {                                 // actualId es el id de la ficha actual, para no enlazarla a sí misma.
    const palabras = texto.split(" ");                              // Separamos el texto en palabras usando el espacio como separador.
    const yaEnlazadas = [];                                         // Array para guardar los ids de las fichas que ya hemos enlazado, para no repetir enlaces a la misma ficha.

    // Recorremos todas las palabras del texto y buscamos si coinciden con el título o algún sinónimo de otra ficha, para enlazarlas.
    for (let i = 0; i < palabras.length; i++) {
        const sinSignos = palabras[i].replace(/[.,;:()]/g, "");     // Quitamos signos de puntuación de la palabra para poder compararla con los títulos y sinónimos de las fichas.
        const limpia = quitarTildes(sinSignos);
        let fichaEncontrada = null;

        // Revisamos todas las fichas y comprobamos si alguna coincide con la palabra actual, evitando enlazar la ficha actual y repeticiones de enlaces.
        for (let j = 0; j < terminos.length; j++) {
            const ficha = terminos[j];
            // Si la ficha es la misma que la actual, la saltamos para no enlazarla a sí misma.
            if (ficha.id === actualId) {
                continue;                                           
            }
            const nombres = [ficha.titulo].concat(ficha.sinonimos);
            // Revisamos cada nombre (título y sinónimos) y comprobamos si coincide exactamente (sin tildes) con la palabra actual, solo si tiene más de 2 letras.
            for (let k = 0; k < nombres.length; k++) {
                // Si la palabra tiene más de 2 letras y coincide exactamente (sin tildes) con el título o sinónimo, guardamos la ficha encontrada.
                if (nombres[k].length > 2 && quitarTildes(nombres[k]) === limpia) {
                    fichaEncontrada = ficha;
                }
            }
        }

        // Si encontramos una ficha que coincide con la palabra actual y no hemos enlazado esa ficha antes, añadimos un enlace a su ficha en el texto.
        if (fichaEncontrada !== null && !yaEnlazadas.includes(fichaEncontrada.id)) {
            yaEnlazadas.push(fichaEncontrada.id);
            palabras[i] = palabras[i].replace(sinSignos, '<a href="ficha.html?id=' + fichaEncontrada.id + '">' + sinSignos + '</a>');
        }
    }
    return palabras.join(" ");                                      // Devolvemos el texto con las palabras enlazadas, uniendo las palabras con espacios.
}

// Página de categoría: construye la lista de fichas que pertenecen a la categoría correspondiente, mostrando un mensaje de error si la categoría no existe.
function pintarCategoria() {
    const codigo = new URLSearchParams(location.search).get("cat");   // Obtenemos el código de la categoría desde la URL (categoria.html?cat=xxx).
    const contenedor = document.getElementById("categoria");

    // Si la categoría no existe en el objeto NOMBRES_CAT, mostramos un mensaje de error y un enlace para volver al inicio.
    if (NOMBRES_CAT[codigo] === undefined) {
        contenedor.innerHTML = '<p>Categoría no encontrada. <a href="index.html">Volver al inicio</a></p>';
        return;
    }

    document.title = NOMBRES_CAT[codigo] + " · Taller.Wiki";          // Cambiamos el título de la página para que sea el nombre de la categoría + Taller.Wiki.

    let html = '<h1>' + NOMBRES_CAT[codigo] + '</h1><div class="tarjeta"><ul>';

    // Recorremos todas las fichas y añadimos a la lista solo las que pertenecen a esta categoría, creando un enlace a su ficha.
    for (let i = 0; i < terminos.length; i++) {
        // Si la ficha pertenece a la categoría, añadimos un enlace a su ficha en la lista.
        if (terminos[i].categoria === codigo) {
            html += '<li><a href="ficha.html?id=' + terminos[i].id + '">' + terminos[i].titulo + '</a></li>';
        }
    }

    html += '</ul></div>';
    contenedor.innerHTML = html;                                      // Insertamos el HTML completo de la categoría en el contenedor correspondiente de la página.
}

// Página de ficha: construye la ficha completa con título, sinónimos, resumen, tabla de datos técnicos, procedimiento, consejos y relacionados, mostrando un mensaje de error si la ficha no existe.
function pintarFicha() {
    const id = new URLSearchParams(location.search).get("id");     // Obtenemos el id de la ficha desde la URL (ficha.html?id=xxx).
    const contenedor = document.getElementById("ficha");
    let t = null;

    // Buscamos la ficha correspondiente al id en el array de fichas terminos, recorriendo todas las fichas y comparando su id con el id de la URL.
    for (let i = 0; i < terminos.length; i++) {
        // Si encontramos la ficha con el id correspondiente, la guardamos en la variable t y salimos del bucle.
        if (terminos[i].id === id) {
            t = terminos[i];
        }
    }

    // Si no encontramos la ficha con el id correspondiente, mostramos un mensaje de error y un enlace para volver al inicio.
    if (t === null) {
        contenedor.innerHTML = '<p>Término no encontrado. <a href="index.html">Volver al inicio</a></p>';
        return;
    }

    document.title = t.titulo + " · Taller.Wiki";                   // Cambiamos el título de la página para que sea el título de la ficha + Taller.Wiki.

    // Si la ficha tiene sinónimos, los mostramos en un pequeño párrafo debajo del título.
    // Si la ficha tiene datos técnicos, los mostramos en una tabla con dos columnas: medida y valor/uso.
    // Si la ficha tiene procedimiento, lo mostramos en una lista ordenada con los pasos.
    // Si la ficha tiene consejos, los mostramos en pequeños párrafos debajo del procedimiento.
    // Si la ficha tiene relacionados, los mostramos en una lista de enlaces a otras fichas relacionadas.
    let html = '<article class="ficha"><a class="etiqueta" href="categoria.html?cat=' + t.categoria + '">' + NOMBRES_CAT[t.categoria] + '</a><h1>' + t.titulo + '</h1>';

    // Si la ficha tiene sinónimos, los mostramos en un pequeño párrafo debajo del título.
    if (t.sinonimos.length > 0) {
        html += '<p><small>También llamado: ' + t.sinonimos.join(", ") + '</small></p>';
    }

    // Si la ficha tiene resumen, lo mostramos en un pequeño párrafo debajo del título y los sinónimos, enlazando palabras si es posible.
    html += '<h2>Resumen</h2><p>' + enlazar(t.resumen, t.id) + '</p>';

    // Si la ficha tiene datos técnicos, los mostramos en una tabla con dos columnas: medida y valor/uso.
    if (t.tabla.length > 0) {
        html += '<h2>Datos técnicos</h2><table><tr><th>Medida</th><th>Valor / uso</th></tr>';
        // Recorremos cada fila de la tabla y añadimos una fila HTML con las celdas correspondientes a medida y valor/uso.
        for (let i = 0; i < t.tabla.length; i++) {
            html += '<tr><td>' + t.tabla[i].medida + '</td><td>' + t.tabla[i].paso + '</td></tr>';
        }
        html += '</table>';
    }

    // Si la ficha tiene procedimiento, lo mostramos en una lista ordenada con los pasos, enlazando palabras si es posible.
    if (t.procedimiento.length > 0) {
        html += '<h2>Procedimiento</h2><ol>';
        // Recorremos cada paso del procedimiento y añadimos un elemento de lista HTML con el paso correspondiente, enlazando palabras si es posible.
        for (let i = 0; i < t.procedimiento.length; i++) {
            html += '<li>' + enlazar(t.procedimiento[i], t.id) + '</li>';
        }
        html += '</ol>';
    }

    // Si la ficha tiene consejos, los mostramos en pequeños párrafos debajo del procedimiento.
    if (t.consejos.length > 0) {
        html += '<h2>Consejos y advertencias</h2>';
        // Recorremos cada consejo y añadimos un párrafo HTML con el consejo correspondiente.
        for (let i = 0; i < t.consejos.length; i++) {
            html += '<div class="consejo">' + t.consejos[i] + '</div>';
        }
    }

    // Si la ficha tiene relacionados, los mostramos en una lista de enlaces a otras fichas relacionadas.
    if (t.relacionados.length > 0) {
        html += '<h2>Relacionados</h2><div class="relacionados">';
        // Revisamos todos los ids de relacionados y buscamos la ficha correspondiente en el array de fichas terminos, para añadir un enlace a su ficha con su título.
        for (let i = 0; i < t.relacionados.length; i++) {
            // Revisamos todas las fichas y buscamos la ficha correspondiente al id de relacionado, para añadir un enlace a su ficha con su título.
            for (let j = 0; j < terminos.length; j++) {
                // Si encontramos la ficha correspondiente al id de relacionado, añadimos un enlace a su ficha con su título.
                if (terminos[j].id === t.relacionados[i]) {
                    html += '<a href="ficha.html?id=' + terminos[j].id + '">' + terminos[j].titulo + '</a>';
                }
            }
        }
        html += '</div>';
    }

    html += '</article>';                                           // Cerramos el artículo de la ficha.
    contenedor.innerHTML = html;                                    // Insertamos el HTML completo de la ficha en el contenedor correspondiente de la página.
}

// Iniciamos la carga del JSON y la construcción de la página correspondiente según si estamos en index.html, ficha.html o categoria.html.
cargar();