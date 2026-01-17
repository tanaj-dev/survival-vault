/** * SURVIVAL VAULT - SISTEMA DE GESTIÓN DE SUMINISTROS CRÍTICOS
 * @author Alfred Vásquez (TaN@j3)
 * @description Lógica para el registro, persistencia y visualización de inventario.
 * @version 1.0
 */

// --- 1. REFERENCIAS AL DOM (UI SELECTORS) ---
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

// --- 2. ESTADO GLOBAL (APP STATE) ---
/** * Recupera datos serializados de LocalStorage o inicializa estructura vacía.
 * Implementa el operador 'nullish coalescing' lógico para resiliencia del estado.
 */
let inventario = JSON.parse(localStorage.getItem("sv_inventario")) || [];

// --- 3. MANEJADORES DE EVENTOS (EVENT LISTENERS) ---
guardarBovedaBTN.addEventListener("click", registrarNuevoSuministro);

// --- 4. FUNCIONES PRINCIPALES (BUSINESS LOGIC) ---

/**
 * Gestiona el flujo de registro de un nuevo suministro.
 * @param {Event} e - Objeto de evento del click.
 */
function registrarNuevoSuministro(e) {
  e.preventDefault();

  // Captura de valores actuales de la interfaz
  const nombre = inputNombreProducto.value;
  const cantidad = inputCantidadActual.value;
  const stock = inputStockMinimo.value;
  const vencimiento = inputFechaVencimiento.value;
  const unidad = selectUnidad.value;
  const categoria = selectCategoria.value;
  const subCategoria = selectSubCategoria.value;

  // Validación de integridad de datos (Guard clause)
  if (nombre.trim() === "")
    return notificacionUX("Ingrese un nuevo suministro ✍️", true);

  // Modelado del nuevo registro (Data Model)
  const nuevoSuministro = {
    id: Date.now(), // ID único basado en tiempo
    nombre,
    cantidad: Number(cantidad),
    stockMinimo: Number(stock),
    vencimiento,
    unidad,
    categoria,
    subCategoria,
    esPerecedero: subCategoria === "perecedero",
  };

  // Actualización del estado global y persistencia
  inventario.push(nuevoSuministro);
  sincronizarStorage();
  dibujarCardEnElHTML();
  //   Noticacon
  notificacionUX("Suministro guardado con éxito", false);

  // Reinicio selectivo de la UI (Mejora de UX)
  formularioRegistro.reset();
}

/**
 * Sincroniza el array de inventario con el almacenamiento local del navegador.
 */
function sincronizarStorage() {
  localStorage.setItem("sv_inventario", JSON.stringify(inventario));
}

/**
 * Renderiza dinámicamente las tarjetas de suministros en el DOM.
 * Implementa lógica condicional para alertar estados críticos de stock y fechas.
 */
function dibujarCardEnElHTML(listaParaDibujar = inventario) {
  // Purga de contenedor para renderizado limpio
  tarjetasContenedorDIV.innerHTML = "";

  

  listaParaDibujar.forEach((item) => {
    // 1. Le preguntamos al cerebro el estado de este item
    const estadoTiempo = obtenerEstadoVencimiento(item.vencimiento);


    // 2. Creamos la tarjeta
    const cardDIV = document.createElement("DIV");
    cardDIV.classList.add("card");

    // 3. Reaccionamos según el estado que nos devolvió el cerebro
    if (estadoTiempo === "vencido") {
        cardDIV.classList.add("status-vencido"); // Tu CSS pondrá fondo rojo
    } else if (estadoTiempo === "critico") {
        cardDIV.classList.add("status-alerta-vencimiento"); // Fondo naranja/amarillo
    }

    // Construcción de la estructura interna (Template String)
    cardDIV.innerHTML = `
    <div class="card-header">
        <div class="header-info">
        <h4>${item.nombre}</h4>
        <small>${item.categoria}</small>
    </div>
    <button class="btn-eliminar" onclick="eliminarSuministro(${
      item.id
    })">🗑️</button>
    </div>
            <div class="card-body">
                <span class="qty-display">${item.cantidad}</span>
                <span class="unit-label">${item.unidad}</span>
                ${
                  item.vencimiento
                    ? `<small class="vencimiento-alerta">Vence: ${item.vencimiento}</small>`
                    : ""
                }
            </div>
            <div class="card-footer">
                <button class="btn-qty" onclick="disminuirCantidad(${
                  item.id
                })">-</button>
                <button class="btn-qty" onclick="aumentarCantidad(${
                  item.id
                })">+</button>
            </div>
        `;

    // Evaluación de estado crítico (Jerarquía de condiciones)
    if (item.cantidad === 0) {
      cardDIV.classList.add("status-agotado");
    } else if (item.cantidad <= item.stockMinimo) {
      cardDIV.classList.add("status-critico");
    }

    tarjetasContenedorDIV.appendChild(cardDIV);
  });
}


/**
 * Incrementa la magnitud de un suministro específico por ID.
 * @param {number} id - Identificador único del suministro.
 */
function aumentarCantidad(id) {
  inventario = inventario.map((item) => {
    return item.id === id ? { ...item, cantidad: item.cantidad + 1 } : item;
  });
  // 1. Buscamos el item que acaba de subir
  const itemModificado = inventario.find((item) => item.id === id);

  // 2. LA DECISIÓN:
  // Queremos avisar solo cuando pase de 'Crítico' a 'Normal'.
  // Si el mínimo es 2, y ahora tenemos 3... ¡éxito!
  if (
    itemModificado &&
    itemModificado.cantidad === itemModificado.stockMinimo + 1
  ) {
    const { nombre } = itemModificado;
    // ¿Cómo llamarías a la notificación aquí?
    // Mensaje sugerido: "Suministro [Nombre] fuera de peligro"
    // Recuerda usar: false (porque no es un error, es un éxito)
    notificacionUX(`¡ Suministro ${nombre} fuera de peligro ! 👍`, false);
  }

  sincronizarStorage();
  dibujarCardEnElHTML();
}

/**
 * Decrementa la magnitud de un suministro específico con piso lógico en cero.
 * @param {number} id - Identificador único del suministro.
 */
function disminuirCantidad(id) {
  inventario = inventario.map((item) => {
    return item.cantidad > 0 && item.id === id
      ? { ...item, cantidad: item.cantidad - 1 }
      : item;
  });

  // 2. LA INSPECCIÓN
  // Buscamos el producto específico que acabamos de disminuir
  const itemModificado = inventario.find((item) => item.id === id);

  // 3. LA DECISIÓN (Aquí entra tu lógica)
  // Si el item existe Y su cantidad es igual al stockMinimo...
  if (
    itemModificado &&
    itemModificado.cantidad === itemModificado.stockMinimo
  ) {
    const { cantidad, unidad, nombre } = itemModificado;
    // ¿Qué línea de notificación escribirías aquí?
    // Recuerda: mensaje y un booleano (true para advertencia/error)
    // notificacionUX("¡Atención! Stock bajo", true);
    notificacionUX(
      `¡Cuidado! Solo quedan ${cantidad} ${unidad} de ${nombre}`,
      true
    );
  }

  sincronizarStorage();
  dibujarCardEnElHTML();
}

// Borrar un suministro de la interface
function eliminarSuministro(id) {
  if (confirm("¿Deseas eliminar este suministro?")) {
    inventario = inventario.filter((item) => item.id !== id);
    sincronizarStorage();
    dibujarCardEnElHTML();
    notificacionUX("Suministro eliminado con éxito", false);
  }
}

// Funcion para mostrar una Notificacion
function notificacionUX(mensaje, esError) {
  // 'esError' será true o false

  // 1. Ternarios corregidos (usando el booleano directamente)
  const emoji = esError ? "❌" : "✅";
  const colorClase = esError ? "alerta-error" : "alerta-exito";

  // 2. Limpieza de clases previas (Para que no se acumulen colores)
  notificaciones.classList.remove("alerta-error", "alerta-exito");

  // 3. Inyección de contenido y clases
  notificaciones.innerHTML = ` 
  
    <p>${mensaje}<span>${emoji}</span></p>
    `;
  notificaciones.classList.add("mostrar", colorClase);

  // 4. RETO: El Desvanecedor
  // Aquí es donde debes escribir el setTimeout para quitar la clase "mostrar"
  // Pista: setTimeout( () => { ...código para remover clase... }, 3000);
  setTimeout(() => {
    notificaciones.classList.remove("mostrar");
  }, 2500);
}

// Crear los "motores" de filtrado
// Ahora que la función principal es flexible, escribe las tres funciones de filtrado en tu archivo (puedes ponerlas al final). Aquí es donde aplicas lo que razonamos hace un momento:
function filtrarTodos() {
  // Solo debe llamar a
  dibujarCardEnElHTML(inventario);
}

function filtrarCriticos() {
  // 1. Creamos la lista filtrada (La "caja" pequeña)
  const criticos = inventario.filter(
    (item) => item.cantidad <= item.stockMinimo
  );

  // 2. Le pedimos a la función que la dibuje
  dibujarCardEnElHTML(criticos);
}

function filtrarAlimentos() {
  const alimentos = inventario.filter((item) => item.categoria === "alimentos");

  dibujarCardEnElHTML(alimentos);
}

// 

function obtenerEstadoVencimiento(fechaVencimiento) {
    if (!fechaVencimiento) return "normal"; // Si no tiene fecha, no hay alerta

    const hoy = new Date();
    hoy.setHours(0, 0, 0, 0); // Limpiamos horas para comparar solo días

    const fechaExp = new Date(fechaVencimiento);
    fechaExp.setHours(0, 0, 0, 0);

    // Calculamos la diferencia en milisegundos y la pasamos a días
    const diferenciaDias = Math.ceil((fechaExp - hoy) / (1000 * 60 * 60 * 24));

    // Devolvemos una "etiqueta" según el resultado
    if (diferenciaDias < 0) return "vencido";
    if (diferenciaDias <= 3) return "critico"; 
    return "seguro";
}

// Inicialización de la vista al cargar el documento
dibujarCardEnElHTML();
