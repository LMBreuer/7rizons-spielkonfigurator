import React, { useEffect, useState } from "react";
import { cloud, unwrap } from "./cloud.js";
import { t, getLanguage } from "./i18n.js";

function appUrl(query) {
  const url = new URL(window.location.pathname, window.location.origin);
  url.search = new URLSearchParams(query).toString();
  return url.href;
}

function timestamp(date) {
  return new Date(date).toLocaleString(
    getLanguage() === "en" ? "en-GB" : "de-AT",
  );
}

const accessLabels = {
  pending: "Freigabe angefragt",
  approved: "Stand freigegeben",
  declined: "Anfrage abgelehnt",
  revoked: "Freigabe widerrufen",
};

function WorkshopAssignment({ project, workshops, act, busy, onChange }) {
  const [query, setQuery] = useState("");
  const matches = workshops.filter(
    (w) =>
      (w.active || project.workshop_ids.includes(w.id)) &&
      w.title.toLocaleLowerCase().includes(query.trim().toLocaleLowerCase()),
  );
  const change = (id, link) =>
    act(async () => {
      unwrap(
        await cloud.rpc("admin_set_workshop_project", {
          p_project: project.id,
          p_workshop: id,
          p_link: link,
        }),
      );
      onChange(
        link
          ? [...project.workshop_ids, id]
          : project.workshop_ids.filter((workshopId) => workshopId !== id),
      );
    });
  return (
    <details
      className="switch-menu assignment-menu"
      onToggle={(e) => {
        if (e.currentTarget.open)
          e.currentTarget.querySelector("input")?.focus();
        else setQuery("");
      }}
    >
      <summary
        className="button secondary"
        aria-label={t("Workshops für „{0}“ zuordnen", { 0: project.title })}
      >
        {t("Workshops zuordnen")}
      </summary>
      <div className="menu-body">
        <label>
          {t("Workshops suchen")}
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
          />
        </label>
        {matches.map((w) => (
          <label className="assignment-option" key={w.id}>
            <input
              type="checkbox"
              disabled={busy}
              checked={project.workshop_ids.includes(w.id)}
              onChange={(e) => change(w.id, e.target.checked)}
            />
            {w.title}
          </label>
        ))}
        {!matches.length && (
          <p className="muted">{t("Keine passenden Workshops.")}</p>
        )}
      </div>
    </details>
  );
}

export function AdminProjectList({
  act,
  busy,
  openProject,
  superadmin,
  workshops,
}) {
  const [projects, setProjects] = useState(null);
  const [mail, setMail] = useState(null);
  const [more, setMore] = useState(false);
  const load = async (offset = 0) => {
    const rows = unwrap(
      await cloud.rpc("admin_projects").range(offset, offset + 49),
    );
    setProjects((previous) => (offset ? [...previous, ...rows] : rows));
    setMore(rows.length === 50);
  };
  useEffect(() => {
    act(() => load());
  }, []);
  return (
    <>
      <h2 data-tour="admin-projects">{t("Online-Projekte")}</h2>
      <p className="muted">
        {t(
          "Hier können Sie online freigegebene Projekte öffnen und Workshops zuordnen.",
        )}
      </p>
      {projects?.length === 0 && <p>{t("Noch keine Online-Projekte.")}</p>}
      {projects?.map((project) => (
        <section className="admin-project-row" key={project.id}>
          <div className="archive-row">
            <span>
              {project.admin_access ||
              project.is_owner ||
              project.status === "approved" ? (
                <button
                  className="text-button project-open"
                  disabled={busy}
                  onClick={() =>
                    act(async () => {
                      const current = project.admin_access || project.is_owner;
                      const snapshot = unwrap(
                        await (current
                          ? cloud.rpc("read_admin_project", {
                              p_project: project.id,
                            })
                          : cloud.rpc("read_approved_project", {
                              p_request: project.request_id,
                            })),
                      );
                      openProject(project, snapshot);
                    })
                  }
                >
                  <strong>{project.title}</strong>
                </button>
              ) : (
                <strong>{project.title}</strong>
              )}
              {project.admin_access && (
                <small>
                  {workshops
                    .filter((w) => project.workshop_ids.includes(w.id))
                    .map((w) => w.title)
                    .join(" · ") || t("Keinem Workshop zugewiesen")}
                </small>
              )}
              <small>
                {timestamp(project.updated_at)}
                {!project.admin_access &&
                  project.status &&
                  " · " + t(accessLabels[project.status])}
                {!project.admin_access &&
                  project.shared_revision != null &&
                  ` (${t("Stand {0}", { 0: project.shared_revision })})`}
                {!project.admin_access &&
                  !project.is_owner &&
                  !project.status &&
                  " · " + t("Bisheriger privater Entwurf")}
                {project.is_owner && " · " + t("Ihr Projekt")}
              </small>
            </span>
            {!project.admin_access &&
              !project.is_owner &&
              project.status !== "approved" &&
              superadmin && (
                <button
                  className="button secondary"
                  disabled={busy}
                  onClick={() =>
                    act(async () => {
                      const address = unwrap(
                        await cloud.rpc("request_project_access", {
                          p_project: project.id,
                        }),
                      );
                      const subject = t("Projektfreigabe für 7’rizons");
                      const body =
                        t(
                          "Können Sie den gespeicherten Stand von „{0}“ in 7’rizons für mich freigeben?",
                          { 0: project.title },
                        ) +
                        "\n\n" +
                        t(
                          "Öffnen Sie in Ihrem Konto die Freigabeanfragen. Dort können Sie zustimmen oder ablehnen.",
                        ) +
                        "\n" +
                        appUrl({ view: "account" });
                      setMail({
                        id: project.id,
                        href: `mailto:${encodeURIComponent(address)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`,
                      });
                      await load();
                    })
                  }
                >
                  {t(
                    project.status === "pending"
                      ? "Mail erneut vorbereiten"
                      : "Freigabe anfragen",
                  )}
                </button>
              )}
            {!project.admin_access && mail?.id === project.id && (
              <a className="button secondary" href={mail.href}>
                {t("Mailentwurf öffnen")}
              </a>
            )}
            {project.admin_access && (
              <WorkshopAssignment
                project={project}
                workshops={workshops}
                act={act}
                busy={busy}
                onChange={(ids) =>
                  setProjects((items) =>
                    items.map((item) =>
                      item.id === project.id
                        ? { ...item, workshop_ids: ids }
                        : item,
                    ),
                  )
                }
              />
            )}
          </div>
        </section>
      ))}
      {more && (
        <button
          className="button secondary"
          disabled={busy}
          onClick={() => act(() => load(projects.length))}
        >
          {t("Weitere Projekte laden")}
        </button>
      )}
    </>
  );
}

export function ProjectRequests({ act, busy, message }) {
  const [requests, setRequests] = useState([]);
  const refresh = async () => {
    setRequests(unwrap(await cloud.rpc("my_project_access_requests")));
  };
  useEffect(() => {
    act(refresh);
  }, []);
  if (!requests.length) return null;
  const answer = (request, status) =>
    act(async () => {
      unwrap(
        await cloud.rpc("answer_project_access", {
          p_request: request.id,
          p_decision: status,
          p_revision: request.revision,
        }),
      );
      await refresh();
      message(t(accessLabels[status]));
    });
  return (
    <section className="account-section">
      <h2>{t("Freigabeanfragen")}</h2>
      <p className="muted">
        {t(
          "Wenn Sie zustimmen, erhält die Superadministration eine Kopie des aktuell online gespeicherten Projektstands samt Arbeitsblättern.",
        )}
      </p>
      {requests.map((request) => (
        <div className="archive-row" key={request.id}>
          <span>
            <strong>{request.title}</strong>
            <small>
              {t("Stand {0}", {
                0: request.shared_revision ?? request.revision,
              })}{" "}
              · {t(accessLabels[request.status])}
            </small>
          </span>
          {request.status === "pending" ? (
            <>
              <button
                className="button secondary"
                disabled={busy}
                onClick={() => answer(request, "declined")}
              >
                {t("Ablehnen")}
              </button>
              <button
                className="button"
                disabled={busy}
                onClick={() => answer(request, "approved")}
              >
                {t("Stand freigeben")}
              </button>
            </>
          ) : (
            <button
              className="button secondary"
              disabled={busy}
              onClick={() => answer(request, "revoked")}
            >
              {t("Freigabe widerrufen")}
            </button>
          )}
        </div>
      ))}
    </section>
  );
}

export function WorkshopInvite({ workshop, act, message }) {
  const [qrUrl, setQrUrl] = useState("");
  const url = appUrl({ workshop: workshop.join_code });
  const toggleQr = () =>
    act(async () => {
      if (qrUrl) {
        setQrUrl("");
        return;
      }
      const { default: qrcode } = await import("qrcode-generator");
      const qr = qrcode(0, "M");
      qr.addData(url);
      qr.make();
      setQrUrl(qr.createDataURL(5, 20));
    });
  return (
    <div className="workshop-invite">
      <div className="actions">
        <button
          className="button secondary"
          onClick={() =>
            act(async () => {
              await navigator.clipboard.writeText(url);
              message(t("Einladungslink kopiert."));
            })
          }
        >
          {t("Einladungslink kopieren")}
        </button>
        <button
          className="button secondary"
          aria-expanded={Boolean(qrUrl)}
          onClick={toggleQr}
        >
          {t("QR-Code")}
        </button>
      </div>
      {qrUrl && (
        <div className="workshop-qr">
          <img src={qrUrl} alt={t("QR-Code zur Workshop-Einladung")} />
          <a href={qrUrl} download="7rizons-workshop.gif">
            {t("QR-Code herunterladen")}
          </a>
        </div>
      )}
      <div className="workshop-code">
        <label>
          {t("Zugangscode")}
          <input
            readOnly
            value={workshop.join_code}
            onFocus={(e) => e.currentTarget.select()}
          />
        </label>
        <button
          className="button secondary"
          onClick={() =>
            act(async () => {
              await navigator.clipboard.writeText(workshop.join_code);
              message(t("Workshop-Code kopiert."));
            })
          }
        >
          {t("Workshop-Code kopieren")}
        </button>
      </div>
    </div>
  );
}

export function WorkshopProjectList({ projects }) {
  return projects.length ? (
    <ul className="workshop-projects">
      {projects.map((project) => (
        <li key={project.id}>
          {project.title} · <small>{timestamp(project.updated_at)}</small>
        </li>
      ))}
    </ul>
  ) : (
    <p className="muted">{t("Noch keine Projekte zugeordnet.")}</p>
  );
}

export function WorkshopManagement({ workshop, act }) {
  const [projects, setProjects] = useState(null);
  useEffect(() => {
    let active = true;
    act(async () => {
      const rows = unwrap(
        await cloud.rpc("list_workshop_projects", { p_workshop: workshop.id }),
      );
      if (active) setProjects(rows);
    });
    return () => {
      active = false;
    };
  }, [workshop.id]);
  return projects ? (
    <WorkshopProjectList projects={projects} />
  ) : (
    <p role="status">{t("Projekte werden geladen …")}</p>
  );
}
