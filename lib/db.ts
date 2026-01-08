import { Pool } from "pg";
import { sistemaEventos } from "./sistemaEventos";
export const pool = new Pool({
  user: "postgres",
  host: "localhost",
  database: "clase_eventos",
  password: "yimmy200507",
  port: 5432,
});

sistemaEventos.emit("db:conectada");