"use client";
import { useEffect, useState } from "react";

type Cliente = {
  cliente_id: number;
  nombre: string;
  email: string;
  saldo: number;
};

export default function ClientesPage() {
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [nombre, setNombre] = useState("");
  const [email, setEmail] = useState("");
  const [saldo, setSaldo] = useState("");
  const [editandoId, setEditandoId] = useState<number | null>(null);

  // READ (al cargar la página)
  const cargarClientes = async () => {
    const res = await fetch("/api/clientes");
    const data = await res.json();
    setClientes(data);
  };

  useEffect(() => {
    cargarClientes();
  }, []);

  const limpiarFormulario = () => {
    setNombre("");
    setEmail("");
    setSaldo("");
    setEditandoId(null);
  };

  // CREATE / UPDATE
  const manejarSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!nombre || !email || !saldo) {
      alert("Completa todos los campos");
      return;
    }

    if (editandoId === null) {
      // CREATE
      await fetch("/api/clientes", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ nombre, email, saldo: Number(saldo) }),
      });
    } else {
      // UPDATE
      await fetch("/api/clientes", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          cliente_id: editandoId,
          nombre,
          email,
          saldo: Number(saldo),
        }),
      });
    }

    limpiarFormulario();
    cargarClientes();
  };

  const editarCliente = (c: Cliente) => {
    setNombre(c.nombre);
    setEmail(c.email);
    setSaldo(c.saldo.toString());
    setEditandoId(c.cliente_id);
  };

  // DELETE
  const eliminarCliente = async (id: number) => {
    if (!confirm("¿Eliminar cliente?")) return;

    await fetch("/api/clientes", {
      method: "DELETE",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ cliente_id: id }),
    });

    cargarClientes();
  };

  return (
    <main style={{ padding: "30px" }}>
      <h1>Lista de Clientes</h1>

      {/* FORMULARIO */}
      <form onSubmit={manejarSubmit} style={{ marginBottom: "20px" }}>
        <input
          type="text"
          placeholder="Nombre"
          value={nombre}
          onChange={(e) => setNombre(e.target.value)}
        />
        <br /><br />

        <input
          type="email"
          placeholder="Email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          type="number"
          placeholder="Saldo"
          value={saldo}
          onChange={(e) => setSaldo(e.target.value)}
        />
        <br /><br />

        <button type="submit">
          {editandoId === null ? "Crear" : "Actualizar"}
        </button>

        <button type="button" onClick={limpiarFormulario} style={{ marginLeft: "10px" }}>
          Limpiar
        </button>
      </form>

      {/* TABLA */}
      <table border={1} cellPadding={8}>
        <thead>
          <tr>
            <th>ID</th>
            <th>Nombre</th>
            <th>Email</th>
            <th>Saldo</th>
            <th>Acciones</th>
          </tr>
        </thead>
        <tbody>
          {clientes.map((c) => (
            <tr key={c.cliente_id}>
              <td>{c.cliente_id}</td>
              <td>{c.nombre}</td>
              <td>{c.email}</td>
              <td>{c.saldo}</td>
              <td>
                <button onClick={() => editarCliente(c)}>Editar</button>
                <button onClick={() => eliminarCliente(c.cliente_id)} style={{ marginLeft: "5px" }}>
                  Eliminar
                </button>
              </td>
            </tr>
          ))}
          {clientes.length === 0 && (
            <tr>
              <td colSpan={5}>No hay clientes</td>
            </tr>
          )}
        </tbody>
      </table>
    </main>
  );
}
