// Conecta los botones y eventos del tablero con la API del backend

const gestorTareas = new TaskManager();
const usuarioActivo = "Jorge Perdomo";

const formulario = document.getElementById("formulario de tarea");
const campoNombre = document.getElementById("nombre de tarea");
const campoAsignado = document.getElementById("usuario asignado");
const campoFecha = document.getElementById("fecha de entrega");
const campoEstado = document.getElementById("estado de tarea");
const campoDescripcion = document.getElementById("descripcion de tarea");
const botonCancelar = document.getElementById("boton de cancelar tarea");
const cajonFormulario = document.getElementById("cajon-formulario");
const avisoGuardado = document.getElementById("aviso de guardado");
const listadoTareas = document.getElementById("listado de tareas");

// Trae las tareas desde la base de datos
async function cargarTareas() {
  try {
    gestorTareas.setTasks(await api.obtenerTareas());
  } catch (error) {
    mostrarToast(error.message, "danger");
  }
  gestorTareas.render();
}

// Cambia el estado de una tarea en el backend y luego actualiza la interfaz
async function cambiarEstado(id, estado) {
  const tarea = gestorTareas.getTaskById(id);
  if (!tarea || tarea.estado === estado) {
    return;
  }
  try {
    const actualizada = await api.actualizarTarea(tarea.id, Object.assign({}, tarea, { estado: estado }));
    gestorTareas.replaceTask(actualizada);
  } catch (error) {
    mostrarToast(error.message, "danger");
  }
  gestorTareas.render();
}

function moverTarea(id, direccion) {
  const tarea = gestorTareas.getTaskById(id);
  if (!tarea) {
    return;
  }
  const posicion = estadosTarea.indexOf(tarea.estado);
  const nueva = Math.min(estadosTarea.length - 1, Math.max(0, posicion + direccion));
  return cambiarEstado(id, estadosTarea[nueva]);
}

function renderizarTodo() {
  const tareas = gestorTareas.getAllTasks();
  renderizarTablero(tareas);
  renderizarTablaEntregas(tareas);
}

function cambiarVista(vista) {
  const titulos = { tablero: "Tablero de tareas", entregas: "Entregas por fecha" };
  document.getElementById("titulo vista").textContent = titulos[vista] || "Tablero de tareas";

  ["tablero", "entregas"].forEach(function (nombre) {
    document.getElementById("vista " + nombre).classList.toggle("d-none", nombre !== vista);
  });

  document.querySelectorAll("[data-vista]").forEach(function (btn) {
    btn.classList.toggle("active", btn.getAttribute("data-vista") === vista);
  });
}

let temporizadorAviso = null;
function mostrarAvisoGuardado() {
  avisoGuardado.hidden = false;
  clearTimeout(temporizadorAviso);
  temporizadorAviso = setTimeout(function () {
    avisoGuardado.hidden = true;
  }, 2600);
}

formulario.addEventListener("submit", async function (evento) {
  evento.preventDefault();
  if (!validateTaskForm()) {
    return;
  }

  try {
    const creada = await api.crearTarea({
      nombre: campoNombre.value.trim(),
      descripcion: campoDescripcion.value.trim(),
      asignadoA: campoAsignado.value.trim(),
      fechaDeEntrega: campoFecha.value.trim(),
      estado: campoEstado.value.trim()
    });
    gestorTareas.addTask(creada);
    gestorTareas.render();
    formulario.reset();
    renderizarSelectorAsignado(campoAsignado, usuarioActivo);
    limpiarErroresDeTarea();
    mostrarAvisoGuardado();
  } catch (error) {
    mostrarToast(error.message, "danger");
  }
});

[campoNombre, campoDescripcion, campoAsignado, campoFecha, campoEstado].forEach(function (campo) {
  campo.addEventListener("input", function () {
    marcarError(campo, "");
  });
});

botonCancelar.addEventListener("click", function () {
  formulario.reset();
  renderizarSelectorAsignado(campoAsignado, usuarioActivo);
  limpiarErroresDeTarea();
  if (window.bootstrap && bootstrap.Collapse) {
    bootstrap.Collapse.getOrCreateInstance(cajonFormulario, { toggle: false }).hide();
  }
});

// Escucha los clics en las tarjetas para completar, mover o borrar
listadoTareas.addEventListener("click", async function (evento) {
  const boton = evento.target.closest("button");
  if (!boton) {
    return;
  }
  const tarjeta = boton.closest(".t-card");
  if (!tarjeta) {
    return;
  }
  const id = tarjeta.getAttribute("data-id");

  if (boton.classList.contains("marcar-hecha")) {
    await cambiarEstado(id, "HECHO");
  } else if (boton.getAttribute("data-accion") === "eliminar") {
    try {
      await api.eliminarTarea(id);
      gestorTareas.deleteTask(id);
    } catch (error) {
      mostrarToast(error.message, "danger");
    }
    gestorTareas.render();
  } else {
    await moverTarea(id, boton.getAttribute("data-accion") === "adelante" ? 1 : -1);
  }
});

document.getElementById("tabla entregas").addEventListener("click", function (evento) {
  const boton = evento.target.closest(".marcar-hecha");
  if (!boton) {
    return;
  }
  const fila = boton.closest("tr");
  if (!fila) {
    return;
  }
  cambiarEstado(fila.getAttribute("data-id"), "HECHO");
});

// Arrastrar y soltar entre columnas
let idArrastrado = null;

listadoTareas.addEventListener("dragstart", function (evento) {
  const tarjeta = evento.target.closest(".t-card");
  if (!tarjeta) {
    return;
  }
  idArrastrado = tarjeta.getAttribute("data-id");
  tarjeta.classList.add("is-dragging");
  evento.dataTransfer.effectAllowed = "move";
  evento.dataTransfer.setData("text/plain", idArrastrado);
});

listadoTareas.addEventListener("dragend", function (evento) {
  const tarjeta = evento.target.closest(".t-card");
  if (tarjeta) {
    tarjeta.classList.remove("is-dragging");
  }
  listadoTareas.querySelectorAll(".k-col-box.is-over").forEach(function (caja) {
    caja.classList.remove("is-over");
  });
});

listadoTareas.querySelectorAll("[data-estado]").forEach(function (columna) {
  const caja = columna.querySelector(".k-col-box");
  columna.addEventListener("dragover", function (evento) {
    evento.preventDefault();
    caja.classList.add("is-over");
  });
  columna.addEventListener("dragleave", function (evento) {
    if (!columna.contains(evento.relatedTarget)) {
      caja.classList.remove("is-over");
    }
  });
  columna.addEventListener("drop", function (evento) {
    evento.preventDefault();
    caja.classList.remove("is-over");
    if (idArrastrado === null) {
      return;
    }
    const id = idArrastrado;
    idArrastrado = null;
    cambiarEstado(id, columna.getAttribute("data-estado"));
  });
});

["menu lateral", "menu lateral movil"].forEach(function (idContenedor) {
  document.getElementById(idContenedor).addEventListener("click", function (evento) {
    const boton = evento.target.closest("[data-vista]");
    if (boton) {
      cambiarVista(boton.getAttribute("data-vista"));
    }
  });
});

// Cerrar sesion recargando la vista de bienvenida
["boton cerrar sesion", "boton cerrar sesion lateral", "boton cerrar sesion movil"].forEach(function (idBtn) {
  document.getElementById(idBtn).addEventListener("click", function () {
    window.location.reload();
  });
});

inicio.alIniciarSesion(function () {
  renderizarSelectorAsignado(campoAsignado, usuarioActivo);
  gestorTareas.render();
});

document.addEventListener("DOMContentLoaded", function () {
  renderizarSelectorAsignado(campoAsignado, usuarioActivo);
  cargarTareas();
});
