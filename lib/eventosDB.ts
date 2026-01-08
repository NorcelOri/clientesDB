import { sistemaEventos } from "./sistemaEventos";

// Ev1 listo 
sistemaEventos.on("cliente:creado", (cliente) => {
  console.log("Ev1 - Cliente creado:", cliente.nombre);
});

// Ev2 listo
sistemaEventos.on("cliente:actualizado", (cliente) => {
  console.log("Ev2 - Cliente actualizado:", cliente.nombre);
});

// Ev3 listo
sistemaEventos.on("cliente:eliminado", (id) => {
  console.log("Ev3 - Cliente eliminado, ID:", id);
});

// Ev4 listo cuando se quiere actualizar un cliente con saldo suficiente
sistemaEventos.on("saldo:insuficiente", (datos) => {
  console.log("Ev4 - Saldo insuficiente:", datos);
});

// Ev5 listo cuando se actualiza el saldo a un valor mayor
sistemaEventos.on("saldo:incrementado", (datos) => {
  console.log("Ev5 - Saldo incrementado:", datos);
});

// Ev6 listo cuando se actualiza el saldo a un valor menor
sistemaEventos.on("saldo:decrementado", (datos) => {
  console.log("Ev6 - Saldo decrementado:", datos);
});

// Ev7 listo es cuando se crea un cliente con un email ya existente
sistemaEventos.on("error:email-duplicado", (email) => {
  console.log("Ev7 - Email duplicado:", email);
});

// Ev8 listo cuando el cliente no se encuentra para actualizar o eliminar 
sistemaEventos.on("error:cliente-no-encontrado", (id) => {
  console.log("Ev8 - Cliente no encontrado:", id);
});

// Ev9 listo cuando se obtuvo la lista de clientes desde la base de datos.
sistemaEventos.on("clientes:listado", (cantidad) => {
  console.log("Ev9 - Clientes listados:", cantidad);
});

// Ev10 listo es cuando se realizo una operacion de busqueda/listado.
sistemaEventos.on("busqueda:realizada", (termino) => {
  console.log("Ev10 - Búsqueda:", termino);
});

// Ev11 listo cuando se registro una operacion en la tabla de auditoría.
sistemaEventos.on("auditoria:registrada", (datos) => {
  console.log("Ev11 - Auditoría registrada:", datos);
});

// Ev12 listo cuando el sistema logro conectarse a PostgreSQL.
sistemaEventos.on("db:conectada", () => {
  console.log("Ev12 - Base de datos conectada");
});

// Ev13 por si la contraseña es incorrecta 
sistemaEventos.on("db:error", (error) => {
  console.error("Ev13 - Error BD:", error.message);
});

// Ev14 listo cuando se recibe una petición por http
sistemaEventos.on("peticion:recibida", (datos) => {
  console.log("Ev14 - Petición recibida:", datos);
});

// Ev15 listo cuando se registran datos correctamente
sistemaEventos.on("validacion:exitosa", (datos) => {
  console.log("Ev15 - Validación exitosa:", datos);
});

// Ev16 listo advertencia cuando falta llenar un dato obligatorio
sistemaEventos.on("validacion:fallida", (errores) => {
  console.log("Ev16 - Validación fallida:", errores);
});

// Ev17 listo cuando se alcanza el límite de registros permitidos
sistemaEventos.on("limite:alcanzado", (limite) => {
  console.log("Ev17 - Límite alcanzado:", limite);
});

// Ev18 listo Se solicitó una copia de seguridad de la base de datos
sistemaEventos.on("backup:solicitado", () => {
  console.log("Ev18 - Backup solicitado");
});

// Ev19 listo es cuadno el servidor esta operativo
sistemaEventos.on("servidor:iniciado", (puerto) => {
  console.log("Ev19 - Servidor iniciado:", puerto);
});

// Ev20 listo cuando el sistema esta operando y funcionando
sistemaEventos.on("sistema:listo", () => {
  console.log("Ev20 - Sistema listo");
});
