import { json, badRequest, requireRole } from "../../_lib/helpers.js";
import { ROLES_CLIENTES } from "../../_lib/clientes.js";
import { nivelOficinas, nivelOlts, nivelClientes, oltsDeOficina, canonOlt, mapaEquivalencias } from "../../_lib/informe2.js";
import { asegurarColumnaTicket } from "../../_lib/schema-ticket.js";

// GET /api/clientes/informe2?nivel=oficinas|olts|clientes&ticket=...
export async function onRequestGet({ request, env }) {
  const no = await requireRole(env.DB, request, ROLES_CLIENTES);
  if (no) return no;
  await asegurarColumnaTicket(env.DB);
  const q = new URL(request.url).searchParams;
  const nivel = q.get("nivel") || "oficinas";
  const tickets = [...new Set((q.get("ticket") || "").split(",").map((v) => v.trim()).filter(Boolean))].slice(0, 300);

  if (nivel === "oficinas") return json(await nivelOficinas(env.DB, tickets));
  if (nivel === "olts") {
    const id = q.get("oficina_id") || "";
    if (!/^(\d+|sin)$/.test(id)) return badRequest("Indica la oficina.");
    return json(await nivelOlts(env.DB, id, tickets));
  }
  if (nivel === "clientes") {
    const olt = (q.get("olt") || "").trim().toUpperCase(), of = q.get("oficina_id") || "";
    if (olt) {
      const eq = await mapaEquivalencias(env.DB);
      return json(await nivelClientes(env.DB, [canonOlt(olt, eq) || olt], tickets));
    }
    if (/^(\d+|sin)$/.test(of)) return json(await nivelClientes(env.DB, await oltsDeOficina(env.DB, of, tickets), tickets));
    return badRequest("Indica la OLT o la oficina.");
  }
  return badRequest("Nivel no válido.");
}
