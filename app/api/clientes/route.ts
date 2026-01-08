import { NextResponse } from "next/server";
import { pool } from "@/lib/db";
import "@/lib/eventosDB";
import { sistemaEventos } from "@/lib/sistemaEventos";

/* ======================================================
   GET — Listar clientes
   ====================================================== */
export async function GET() {
  try {
    sistemaEventos.emit("peticion:recibida", {
      method: "GET",
      ruta: "/api/clientes",
    });

    const result = await pool.query(
      "SELECT * FROM clientes ORDER BY cliente_id ASC"
    );

    sistemaEventos.emit("clientes:listado", result.rows.length);
    sistemaEventos.emit("busqueda:realizada", "listado general");
    sistemaEventos.emit("sistema:listo");

    return NextResponse.json(result.rows);
  } catch (error: any) {
    sistemaEventos.emit("db:error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/* ======================================================
   POST — Crear cliente
   ====================================================== */
export async function POST(req: Request) {
  try {
    sistemaEventos.emit("peticion:recibida", {
      method: "POST",
      ruta: "/api/clientes",
    });

    const { nombre, email, saldo } = await req.json();

    // Validación
    if (!nombre || !email) {
      sistemaEventos.emit("validacion:fallida", "Nombre o email vacío");
      return NextResponse.json({ error: "Datos inválidos" }, { status: 400 });
    }

    sistemaEventos.emit("validacion:exitosa", { nombre, email, saldo });

    // Límite de registros
    const total = await pool.query("SELECT COUNT(*) FROM clientes");
    if (Number(total.rows[0].count) >= 25) {
      sistemaEventos.emit("limite:alcanzado", 25);
      return NextResponse.json(
        { error: "Límite de clientes alcanzado" },
        { status: 403 }
      );
    }

    const result = await pool.query(
      "INSERT INTO clientes (nombre, email, saldo) VALUES ($1,$2,$3) RETURNING cliente_id",
      [nombre, email, saldo]
    );

    await pool.query(
      "INSERT INTO auditoria_cambios (tabla_afectada, operacion, id_registro_afectado, detalle_cambio) VALUES ('clientes','INSERT',$1,$2)",
      [result.rows[0].cliente_id, `Cliente creado: ${nombre}`]
    );

    sistemaEventos.emit("cliente:creado", { nombre, email, saldo });
    sistemaEventos.emit("auditoria:registrada", {
      tabla: "clientes",
      operacion: "INSERT",
    });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    if (error.code === "23505") {
      sistemaEventos.emit("error:email-duplicado", error.detail);
    } else {
      sistemaEventos.emit("db:error", error);
    }

    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/* ======================================================
   PUT — Actualizar cliente
   ====================================================== */
export async function PUT(req: Request) {
  try {
    sistemaEventos.emit("peticion:recibida", {
      method: "PUT",
      ruta: "/api/clientes",
    });

    const { cliente_id, nombre, email, saldo } = await req.json();

    const actual = await pool.query(
      "SELECT saldo FROM clientes WHERE cliente_id=$1",
      [cliente_id]
    );

    if (actual.rowCount === 0) {
      sistemaEventos.emit("error:cliente-no-encontrado", cliente_id);
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      );
    }

    const saldoAnterior = actual.rows[0].saldo;

    if (saldo < 0) {
      sistemaEventos.emit("saldo:insuficiente", {
        cliente_id,
        saldo,
      });
    }

    if (saldo > saldoAnterior) {
      sistemaEventos.emit("saldo:incrementado", {
        cliente_id,
        antes: saldoAnterior,
        despues: saldo,
      });
    }

    if (saldo < saldoAnterior) {
      sistemaEventos.emit("saldo:decrementado", {
        cliente_id,
        antes: saldoAnterior,
        despues: saldo,
      });
    }

    await pool.query(
      "UPDATE clientes SET nombre=$1, email=$2, saldo=$3 WHERE cliente_id=$4",
      [nombre, email, saldo, cliente_id]
    );

    await pool.query(
      "INSERT INTO auditoria_cambios (tabla_afectada, operacion, id_registro_afectado, detalle_cambio) VALUES ('clientes','UPDATE',$1,$2)",
      [cliente_id, `Cliente actualizado: ${nombre}`]
    );

    sistemaEventos.emit("cliente:actualizado", { cliente_id, nombre });
    sistemaEventos.emit("auditoria:registrada", {
      tabla: "clientes",
      operacion: "UPDATE",
    });

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    sistemaEventos.emit("db:error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}

/* ======================================================
   DELETE — Eliminar cliente
   ====================================================== */
export async function DELETE(req: Request) {
  try {
    sistemaEventos.emit("peticion:recibida", {
      method: "DELETE",
      ruta: "/api/clientes",
    });

    const { cliente_id } = await req.json();

    const result = await pool.query(
      "DELETE FROM clientes WHERE cliente_id=$1 RETURNING *",
      [cliente_id]
    );

    if (result.rowCount === 0) {
      sistemaEventos.emit("error:cliente-no-encontrado", cliente_id);
      return NextResponse.json(
        { error: "Cliente no encontrado" },
        { status: 404 }
      );
    }

    await pool.query(
      "INSERT INTO auditoria_cambios (tabla_afectada, operacion, id_registro_afectado, detalle_cambio) VALUES ('clientes','DELETE',$1,'Cliente eliminado')",
      [cliente_id]
    );

    sistemaEventos.emit("cliente:eliminado", cliente_id);
    sistemaEventos.emit("auditoria:registrada", {
      tabla: "clientes",
      operacion: "DELETE",
    });

    sistemaEventos.emit("backup:solicitado");

    return NextResponse.json({ ok: true });
  } catch (error: any) {
    sistemaEventos.emit("db:error", error);
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
}
