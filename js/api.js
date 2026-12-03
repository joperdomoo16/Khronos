/* Servicio de API: centraliza las llamadas fetch al backend Spring Boot */

const API_URL = "http://localhost:8080/api/tasks";

// Convierte una tarea del backend al formato que usa la interfaz
function deApi(t) {
  return {
    id: t.id,
    nombre: t.name,
    descripcion: t.description,
    asignadoA: t.assignedTo,
    fechaDeEntrega: t.dueDate,
    estado: t.status
  };
}

// Convierte una tarea de la interfaz al formato del backend
function haciaApi(t) {
  return {
    name: t.nombre,
    description: t.descripcion,
    assignedTo: t.asignadoA,
    dueDate: t.fechaDeEntrega,
    status: t.estado
  };
}

// Muestra un mensaje tipo toast visible para el usuario
function mostrarToast(mensaje, tipo) {
  let contenedor = document.getElementById("contenedor-toasts");
  if (!contenedor) {
    contenedor = document.createElement("div");
    contenedor.id = "contenedor-toasts";
    contenedor.style.cssText = "position:fixed;top:1rem;right:1rem;z-index:2000;display:flex;flex-direction:column;gap:.5rem;max-width:360px;";
    document.body.appendChild(contenedor);
  }
  const aviso = document.createElement("div");
  aviso.className = "alert alert-" + (tipo || "danger") + " shadow mb-0";
  aviso.setAttribute("role", "alert");
  aviso.textContent = mensaje;
  contenedor.appendChild(aviso);
  setTimeout(function () { aviso.remove(); }, 5000);
}

// Hace la peticion y traduce los errores a mensajes claros
async function peticion(url, opciones) {
  let respuesta;
  try {
    respuesta = await fetch(url, opciones);
  } catch (e) {
    throw new Error("No se pudo conectar con el servidor. Verifica que el backend este encendido.");
  }
  if (!respuesta.ok) {
    let detalle = "";
    try {
      const cuerpo = await respuesta.json();
      detalle = cuerpo.message || "";
    } catch (e) { /* sin cuerpo JSON */ }
    if (respuesta.status === 404) {
      throw new Error(detalle || "La tarea no existe.");
    }
    if (respuesta.status === 400) {
      throw new Error(detalle || "Datos invalidos.");
    }
    throw new Error(detalle || "Error del servidor (" + respuesta.status + ").");
  }
  return respuesta.status === 204 ? null : respuesta.json();
}

const api = {
  async obtenerTareas() {
    const datos = await peticion(API_URL);
    return datos.map(deApi);
  },
  async crearTarea(tarea) {
    const dato = await peticion(API_URL, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(haciaApi(tarea))
    });
    return deApi(dato);
  },
  async actualizarTarea(id, tarea) {
    const dato = await peticion(API_URL + "/" + id, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(haciaApi(tarea))
    });
    return deApi(dato);
  },
  async eliminarTarea(id) {
    await peticion(API_URL + "/" + id, { method: "DELETE" });
  }
};
