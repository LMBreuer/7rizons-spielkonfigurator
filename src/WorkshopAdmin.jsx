import React, { useState } from "react";
import { cloud, unwrap } from "./cloud.js";
import { t } from "./i18n.js";
import { WorkshopInvite, WorkshopManagement } from "./ProjectModeration.jsx";

export default function WorkshopAdmin({
  workshops,
  setWorkshops,
  editions,
  refreshMemberships,
  act,
  busy,
  message,
}) {
  const [selected, setSelected] = useState(null);
  const [creating, setCreating] = useState(false);
  const [section, setSection] = useState("invite");
  const workshop = workshops.find((w) => w.id === selected);
  function open(w) {
    setSelected(w.id);
    setCreating(false);
    setSection(w.active ? "invite" : "settings");
  }
  async function save(values) {
    const updated = unwrap(
      await cloud
        .from("workshops")
        .update(values)
        .eq("id", workshop.id)
        .select("*")
        .single(),
    );
    setWorkshops((rows) =>
      rows.map((row) => (row.id === updated.id ? updated : row)),
    );
    await refreshMemberships();
  }
  if (!workshop)
    return (
      <section className="panel" data-tour="admin-workshops">
        <div className="editor-heading">
          <h2>{t("Workshops")}</h2>
          {!creating && (
            <button className="button" onClick={() => setCreating(true)}>
              {t("Workshop anlegen")}
            </button>
          )}
        </div>
        {creating && (
          <form
            className="workshop-form"
            onSubmit={(e) => {
              e.preventDefault();
              const title = new FormData(e.currentTarget).get("title").trim();
              if (!title) return;
              act(async () => {
                const created = unwrap(
                  await cloud
                    .from("workshops")
                    .insert({
                      title,
                      join_code: crypto.randomUUID().replaceAll("-", ""),
                    })
                    .select("*")
                    .single(),
                );
                setWorkshops((rows) => [created, ...rows]);
                open(created);
                await refreshMemberships();
              });
            }}
          >
            <label>
              {t("Neuer Workshop")}
              <input
                autoFocus
                name="title"
                required
                maxLength={200}
                pattern=".*\S.*"
              />
            </label>
            <button className="button" disabled={busy}>
              {t("Anlegen")}
            </button>
            <button
              type="button"
              className="button secondary"
              onClick={() => setCreating(false)}
            >
              {t("Abbrechen")}
            </button>
          </form>
        )}
        {workshops.map((w) => (
          <div key={w.id} className="archive-row">
            <button
              className="text-button project-open"
              onClick={() => open(w)}
            >
              <strong>{w.title}</strong>
              <small>
                {t(w.active ? "Offen" : "Geschlossen")} ·{" "}
                {t(w.central_ai ? "Workshop-KI aktiv" : "Workshop-KI aus")}
              </small>
            </button>
          </div>
        ))}
        {!workshops.length && !creating && (
          <p>{t("Legen Sie zuerst einen Workshop an.")}</p>
        )}
      </section>
    );
  return (
    <section className="panel" data-tour="admin-workshops">
      <button className="button secondary" onClick={() => setSelected(null)}>
        ← {t("Workshops")}
      </button>
      <h2>{workshop.title}</h2>
      <nav
        className="admin-tabs workshop-tabs"
        aria-label={t("Workshopbereiche")}
      >
        {[
          ["invite", "Einladung"],
          ["projects", "Zugeordnete Projekte"],
          ["settings", "Workshop-Einstellungen"],
        ].map(([id, label]) => (
          <button
            key={id}
            type="button"
            aria-current={section === id ? "page" : undefined}
            onClick={() => setSection(id)}
          >
            {t(label)}
          </button>
        ))}
      </nav>
      {section === "invite" &&
        (workshop.active ? (
          <>
            <WorkshopInvite
              key={workshop.id}
              workshop={workshop}
              act={act}
              message={message}
            />
            <button
              className="button secondary"
              disabled={busy}
              onClick={() =>
                act(async () => {
                  unwrap(
                    await cloud.rpc("join_workshop", {
                      p_code: workshop.join_code,
                    }),
                  );
                  await refreshMemberships();
                  message(t("Sie sind dem Workshop beigetreten."));
                })
              }
            >
              {t("Selbst beitreten")}
            </button>
          </>
        ) : (
          <p>{t("Dieser Workshop ist geschlossen.")}</p>
        ))}
      {section === "projects" && (
        <WorkshopManagement workshop={workshop} act={act} />
      )}
      {section === "settings" && (
        <form
          className="workshop-settings"
          key={workshop.id}
          onSubmit={(e) => {
            e.preventDefault();
            const data = new FormData(e.currentTarget);
            act(async () => {
              const values = {
                active: data.has("active"),
                central_ai: data.has("ai"),
                edition_id: data.get("edition") || null,
                generation_limit: Number(data.get("limit")),
              };
              const changed = Object.fromEntries(
                Object.entries(values).filter(
                  ([key, value]) => value !== workshop[key],
                ),
              );
              if (Object.keys(changed).length) await save(changed);
              message(t("Einstellungen gespeichert."));
            });
          }}
        >
          <label className="assignment-option">
            <input
              name="active"
              type="checkbox"
              defaultChecked={workshop.active}
            />
            {t("Workshop geöffnet")}
          </label>
          <label>
            {t("Inhaltsfassung für neue Projekte")}
            <select name="edition" defaultValue={workshop.edition_id || ""}>
              <option value="">{t("Aktuellen Standard verwenden")}</option>
              {editions.map((ed) => (
                <option key={ed.id} value={ed.id}>
                  {ed.title}
                </option>
              ))}
            </select>
          </label>
          <label className="assignment-option">
            <input
              name="ai"
              type="checkbox"
              defaultChecked={workshop.central_ai}
            />
            {t("Workshop-KI aktiv")}
          </label>
          <label>
            {t("Maximale KI-Aufrufe insgesamt")}
            <input
              type="number"
              name="limit"
              min="1"
              max="10000"
              required
              defaultValue={workshop.generation_limit}
            />
          </label>
          <button className="button" disabled={busy}>
            {t("Speichern")}
          </button>
        </form>
      )}
    </section>
  );
}
