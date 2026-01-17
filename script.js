/** * 🛡️ SURVIVAL VAULT - VERSIÓN FINAL REFACTOREADA
 * @author Alfred Vásquez (TaN@j3)
 * @description Aplicación organizada por capas: Referencias, Estado, Cerebros y UI.
 */

// --- 1. REFERENCIAS AL DOM ---
const formularioRegistro = document.querySelector("#form-inventario");
const inputNombreProducto = document.querySelector("#nombre");
const inputCantidadActual = document.querySelector("#cantidad");
const inputStockMinimo = document.querySelector("#punto-critico");
const inputFechaVencimiento = document.querySelector("#vencimiento");
const selectUnidad = document.querySelector("#unidad");
const selectCategoria = document.querySelector("#categoria");
const selectSubCategoria = document.querySelector("#subcategoria");
const guardarBovedaBTN = document.querySelector("#btn-guardar");
const tarjetasContenedorDIV = document.querySelector("#contenedor-cards");
const notificaciones = document.querySelector("#notificacion-container");

// --- 2. ESTADO GLOBAL ---
let inventario = JSON.parse(localStorage.getItem("sv_inventario")) || [];

// --- 3. CEREBROS (LÓGICA DE CÁLCULO) ---

/**
 * Determina si un producto está vigente, por vencer o caducado.
 */
function obtenerEstadoVencimiento(fechaVencimiento) {
    if (!fechaVencimiento) return "seguro";

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0);

    const fechaExp = new Date(fechaVencimiento);
    fechaExp.setHours(0, 0, 0, 0);

    const diferenciaMS = fechaExp - hoy;
    const diferenciaDias = Math.ceil(diferenciaMS / (1000 * 60 * 60 * 24));

    if (diferenciaDias < 0) return "vencido";
    if (diferenciaDias <= 3) return "critico"; 
    return "seguro";
}

/**
 * Decide qué clases de CSS aplicar según el stock y el tiempo.
 */
function determinarEstilosVisuales(item) {
    let listadoClases = ["card"];

    if (item.cantidad === 0) {
        listadoClases.push("status-agotado");
    } else if (item.cantidad <= item.stockMinimo) {
        listadoClases.push("status-critico");
    }

    const estadoFecha = obtenerEstadoVencimiento(item.vencimiento);
    if (estadoFecha === "vencido") {
        listadoClases.push("status-vencido");
    } else if (estadoFecha === "critico") {
        listadoClases.push("status-alerta-vencimiento");
    }

    return listadoClases.join(" ");
}

// --- 4. PERSISTENCIA ---
function sincronizarStorage() {
    localStorage.setItem("sv_inventario", JSON.stringify(inventario));
}

// --- 5. INTERFAZ Y RENDERIZADO (LAS MANOS) ---

function dibujarCardEnElHTML(listaParaDibujar = inventario) {
    tarjetasContenedorDIV.innerHTML = "";

    listaParaDibujar.forEach((item) => {
        const clasesAplicadasFinal = determinarEstilosVisuales(item);

        const cardDIV = document.createElement("DIV");
        cardDIV.className = clasesAplicadasFinal;

        cardDIV.innerHTML = `
            <div class="card-header">
                <div class="header-info">
                    <h4>${item.nombre}</h4>
                    <small>${item.categoria}</small>
                </div>
                <button class="btn-eliminar" onclick="eliminarSuministro(${item.id})">🗑️</button>
            </div>
            <div class="card-body">
                <span class="qty-display">${item.cantidad}</span>
                <span class="unit-label">${item.unidad}</span>
                ${item.vencimiento ? `<small class="vencimiento-alerta">Vence: ${item.vencimiento}</small>` : ""}
            </div>
            <div class="card-footer">
                <button class="btn-qty" onclick="disminuirCantidad(${item.id})">-</button>
                <button class="btn-qty" onclick="aumentarCantidad(${item.id})">+</button>
            </div>
        `;
        tarjetasContenedorDIV.appendChild(cardDIV);
    });
}

function notificacionUX(mensaje, esError) {
    const emoji = esError ? "❌" : "✅";
    const colorClase = esError ? "alerta-error" : "alerta-exito";

    notificaciones.classList.remove("alerta-error", "alerta-exito");
    notificaciones.innerHTML = `<p>${mensaje}<span>${emoji}</span></p>`;
    notificaciones.classList.add("mostrar", colorClase);

    setTimeout(() => {
        notificaciones.classList.remove("mostrar");
    }, 2500);
}

// --- 6. FUNCIONES DE ACCIÓN ---

function registrarNuevoSuministro(e) {
    e.preventDefault();

    const nombre = inputNombreProducto.value;
    if (nombre.trim() === "") return notificacionUX("Ingrese un nombre válido ✍️", true);

    const nuevoSuministro = {
        id: Date.now(),
        nombre,
        cantidad: Number(inputCantidadActual.value),
        stockMinimo: Number(inputStockMinimo.value),
        vencimiento: inputFechaVencimiento.value,
        unidad: selectUnidad.value,
        categoria: selectCategoria.value,
        subCategoria: selectSubCategoria.value,
    };

    inventario.push(nuevoSuministro);
    sincronizarStorage();
    dibujarCardEnElHTML();
    notificacionUX("Suministro guardado con éxito", false);
    formularioRegistro.reset();
}

function aumentarCantidad(id) {
    inventario = inventario.map(item => 
        item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item
    );
    const item = inventario.find(i => i.id === id);
    if (item && item.cantidad === item.stockMinimo + 1) {
        notificacionUX(`¡ Suministro ${item.nombre} fuera de peligro ! 👍`, false);
    }
    sincronizarStorage();
    dibujarCardEnElHTML();
}

function disminuirCantidad(id) {
    inventario = inventario.map(item => 
        item.cantidad > 0 && item.id === id ? { ...item, cantidad: item.cantidad - 1 } : item
    );
    const item = inventario.find(i => i.id === id);
    if (item && item.cantidad === item.stockMinimo) {
        notificacionUX(`¡Cuidado! Solo quedan ${item.cantidad} ${item.unidad} de ${item.nombre}`, true);
    }
    sincronizarStorage();
    dibujarCardEnElHTML();
}

function eliminarSuministro(id) {
    if (confirm("¿Deseas eliminar este suministro?")) {
        inventario = inventario.filter(item => item.id !== id);
        sincronizarStorage();
        dibujarCardEnElHTML();
        notificacionUX("Suministro eliminado", false);
    }
}

// --- 7. EVENT LISTENERS (CONEXIÓN DE LA UI CON LA LÓGICA) ---
// Esta es la parte que faltaba en la v2
guardarBovedaBTN.addEventListener("click", registrarNuevoSuministro);

// --- 8. FILTROS ---
function filtrarTodos() { dibujarCardEnElHTML(inventario); }
function filtrarCriticos() {
    const criticos = inventario.filter(item => item.cantidad <= item.stockMinimo);
    dibujarCardEnElHTML(criticos);
}
function filtrarAlimentos() {
    const alimentos = inventario.filter(item => item.categoria === "alimentos");
    dibujarCardEnElHTML(alimentos);
}

// --- 9. INICIO ---
dibujarCardEnElHTML();