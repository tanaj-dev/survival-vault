# 🛡️ Survival Vault - Sistema de Gestión de Suministros Críticos

**Survival Vault** es una aplicación web diseñada para el control inteligente de inventarios en situaciones de alta prioridad. No solo registra datos, sino que implementa un "motor de reglas" para alertar sobre estados críticos de stock y fechas de vencimiento en tiempo real.

---

## 🚀 Características Principales

* **Persistencia Total:** Los datos se mantienen seguros en el navegador mediante `localStorage`.
* **Cálculo de Vencimiento en Tiempo Real:** Algoritmo dinámico que mide la distancia temporal entre el presente y la caducidad.
* **Arquitectura Modular:** Separación clara entre la lógica de negocio (cerebros) y la interfaz de usuario (manos).
* **UX Predictiva:** Sistema de notificaciones con feedback visual según el tipo de acción.
* **Filtros Dinámicos:** Segmentación de suministros por categoría y estado crítico.

---

## 🧠 Arquitectura de Software (Raíz Lógica)

La aplicación está construida bajo el principio de **Responsabilidad Única (SRP)**, dividiendo el código en capas:

### 1. Capa de Datos (Estado Global)
El "alma" del sistema es un Array de objetos (`inventario`). Cada cambio en este array se sincroniza automáticamente con el almacenamiento local para evitar pérdida de información.

### 2. Capa de Lógica (Cerebros Especializados)
* **`obtenerEstadoVencimiento()`**: Convierte fechas (strings) en milisegundos para realizar operaciones matemáticas y determinar el nivel de urgencia.
* **`determinarEstilosVisuales()`**: Centraliza la toma de decisiones estética. Evalúa tanto el stock como el tiempo para decidir qué "traje" (clases CSS) debe vestir cada tarjeta.

### 3. Capa de Interfaz (Renderizado)
* **`dibujarCardEnElHTML()`**: Una función puramente ejecutora. Recibe los materiales listos y se encarga únicamente de la manipulación del DOM, garantizando un rendimiento óptimo y un código fácil de mantener.

---

## 🛠️ Tecnologías Utilizadas

* **HTML5 & CSS3:** Estructura y diseño basado en variables dinámicas (Dark Mode).
* **JavaScript (ES6+):** Lógica funcional, manipulación del DOM y manejo de objetos.
* **Markdown:** Para la documentación técnica del proyecto.

---

## 👨‍💻 Autor
**Alfred Vásquez (TaN@j3)**
*Desarrollador enfocado en lógica estructural y arquitectura de software.*

---

> "En la boveda de la supervivencia, el orden no es una opción, es una necesidad."