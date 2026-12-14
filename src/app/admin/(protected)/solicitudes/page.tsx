import { updateSupportStatus } from "@/app/admin/(protected)/actions";
import { getAdminSupportRequests } from "@/data/admin";

const deviceLabels: Record<string, string> = {
  desktop: "PC de escritorio",
  laptop: "Laptop",
  phone: "Celular",
  tablet: "Tablet",
  other: "Otro dispositivo",
};

const statusLabels: Record<string, string> = {
  new: "Nueva",
  in_progress: "En revisión",
  resolved: "Resuelta",
  cancelled: "Cancelada",
};

const dateFormatter = new Intl.DateTimeFormat("es-PE", {
  dateStyle: "medium",
  timeStyle: "short",
});

export default async function AdminSupportRequestsPage() {
  const requests = await getAdminSupportRequests();

  return (
    <>
      <div className="admin-page-heading"><div><div className="eyebrow"><span className="eyebrow-line" /> SERVICIO TÉCNICO</div><h1>Solicitudes de soporte</h1><p>Revisa el problema y actualiza el estado de cada solicitud.</p></div></div>

      <section className="admin-list-section">
        <h2>Solicitudes recibidas <span>{requests.length}</span></h2>
        {requests.length === 0 ? <p className="admin-empty">Todavía no hay solicitudes de soporte.</p> : (
          <div className="admin-edit-list">
            {requests.map((request) => (
              <details className="admin-edit-item request-item" key={request.id}>
                <summary>
                  <strong>{request.customerName}</strong>
                  <span>{deviceLabels[request.deviceType] ?? request.deviceType}</span>
                  <span className={`admin-status request-${request.status}`}>{statusLabels[request.status] ?? request.status}</span>
                  <time dateTime={request.createdAt.toISOString()}>{dateFormatter.format(request.createdAt)}</time>
                </summary>
                <div className="request-details">
                  <p><strong>Equipo:</strong> {[request.deviceBrand, request.deviceModel].filter(Boolean).join(" ") || "Sin marca/modelo indicados"}</p>
                  <p className="request-problem">{request.problemDescription}</p>
                  <p><strong>Contacto:</strong> {request.contactMethod === "email" ? "Correo" : "WhatsApp o teléfono"} · {request.contactValue}</p>
                  <form action={updateSupportStatus} className="request-status-form">
                    <input type="hidden" name="id" value={request.id} />
                    <label htmlFor={`status-${request.id}`}>Estado</label>
                    <select id={`status-${request.id}`} name="status" defaultValue={request.status}>
                      <option value="new">Nueva</option>
                      <option value="in_progress">En revisión</option>
                      <option value="resolved">Resuelta</option>
                      <option value="cancelled">Cancelada</option>
                    </select>
                    <button className="button button-dark" type="submit">Actualizar estado</button>
                  </form>
                </div>
              </details>
            ))}
          </div>
        )}
      </section>
    </>
  );
}
