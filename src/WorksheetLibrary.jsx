import React, { useState } from "react";
import { t, getLanguage } from "./i18n.js";

export function sheetLabel(sheet, index) {
  return sheet.name || t("Arbeitsblatt {0}", { 0: index + 1 });
}

export default function WorksheetLibrary({
  sheets,
  project,
  onOpen,
  onRename,
  onDelete,
  onBack,
}) {
  const [editId, setEditId] = useState(null);
  const [name, setName] = useState("");
  const [query, setQuery] = useState("");
  const rows = sheets
    .map((sheet, index) => ({ sheet, label: sheetLabel(sheet, index) }))
    .filter(({ sheet, label }) =>
      (label + " " + sheet.result.title)
        .toLocaleLowerCase()
        .includes(query.trim().toLocaleLowerCase()),
    );
  return (
    <section className="panel">
      <header className="editor-heading">
        <div>
          <h1>{t("Arbeitsblätter verwalten")}</h1>
          <p className="muted">{project}</p>
        </div>
        <button className="button secondary" onClick={onBack}>
          {t("Zum Konfigurator")}
        </button>
      </header>
      <label>
        {t("Arbeitsblätter suchen")}
        <input
          type="search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </label>
      {rows.map(({ sheet, label }) => (
        <div className="archive-row" key={sheet.id}>
          {editId === sheet.id ? (
            <form
              className="workshop-form"
              onSubmit={(e) => {
                e.preventDefault();
                onRename(sheet.id, name.trim());
                setEditId(null);
              }}
            >
              <label>
                {t("Name des Arbeitsblatts")}
                <input
                  autoFocus
                  required
                  maxLength={120}
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                />
              </label>
              <button className="button" disabled={!name.trim()}>
                {t("Speichern")}
              </button>
              <button
                type="button"
                className="button secondary"
                onClick={() => setEditId(null)}
              >
                {t("Abbrechen")}
              </button>
            </form>
          ) : (
            <>
              <button
                className="text-button project-open"
                onClick={() => onOpen(sheet.id)}
              >
                <strong>{label}</strong>
                <small>
                  {sheet.result.title} ·{" "}
                  {new Date(sheet.createdAt).toLocaleDateString(getLanguage())}
                </small>
              </button>
              <div className="actions">
                <button
                  className="button secondary"
                  onClick={() => {
                    setName(label);
                    setEditId(sheet.id);
                  }}
                >
                  {t("Umbenennen")}
                </button>
                <button
                  className="button secondary"
                  onClick={() => onDelete(sheet.id)}
                >
                  {t("Löschen")}
                </button>
              </div>
            </>
          )}
        </div>
      ))}
      {!rows.length && (
        <p className="muted">{t("Keine Arbeitsblätter gefunden.")}</p>
      )}
    </section>
  );
}
