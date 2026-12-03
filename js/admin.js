/* Clase para guardar y manejar las tareas */

class TaskManager {
  constructor() {
    this.tasks = [];
    this.currentId = 1;
  }

  getAllTasks() {
    return this.tasks;
  }

  getTasksWithStatus(status) {
    return this.tasks.filter(function(tarea) {
      return tarea.estado === status;
    });
  }

  // Busca una tarea por id convirtiendo a numero para comparar bien
  getTaskById(taskId) {
    const idNumero = parseInt(taskId, 10);
    let tareaEncontrada = null;
    for (const tarea of this.tasks) {
      if (tarea.id === idNumero) {
        tareaEncontrada = tarea;
      }
    }
    return tareaEncontrada;
  }

  addTask(task) {
    if (!task.id) {
      task.id = this.currentId;
    }
    if (task.id >= this.currentId) {
      this.currentId = task.id + 1;
    }
    this.tasks.push(task);
    return task;
  }

  deleteTask(taskId) {
    const idNumero = parseInt(taskId, 10);
    this.tasks = this.tasks.filter(function(tarea) {
      return tarea.id !== idNumero;
    });
  }

  updateTask(taskId, status) {
    const idNumero = parseInt(taskId, 10);
    for (const tarea of this.tasks) {
      if (tarea.id === idNumero) {
        tarea.estado = status;
        break;
      }
    }
  }

  assignTask(taskId, assignee) {
    const idNumero = parseInt(taskId, 10);
    for (const tarea of this.tasks) {
      if (tarea.id === idNumero) {
        tarea.asignadoA = assignee;
        break;
      }
    }
  }

  // Reemplaza todas las tareas (datos que vienen del backend)
  setTasks(tareas) {
    this.tasks = tareas;
  }

  // Reemplaza una tarea existente por la version del backend
  replaceTask(tarea) {
    this.tasks = this.tasks.map(function(t) { return t.id === tarea.id ? tarea : t; });
  }

  // Vuelve a dibujar todas las tarjetas en pantalla
  render() {
    if (typeof renderizarTodo === "function") {
      renderizarTodo();
    }
  }
}
