// Match each target to a data-tour attribute. Order here is the order in the tour.
export const projectTour = [
  {
    target: "project-switcher",
    screen: 1,
    title: "Projekte",
    text: "Beginnen Sie mit dem Seminarthema. Der Entwurf bleibt in diesem Browser. Unter „Projekte“ wechseln Sie den Entwurf oder legen einen neuen an.",
  },
  {
    target: "save-online",
    screen: 1,
    reveal: true,
    online: true,
    title: "Online speichern",
    text: "Nach dem ersten Online-Speichern werden auch neue Arbeitsblätter synchronisiert. Bei unterschiedlichen Ständen können Sie unter „Versionen vergleichen“ entscheiden, welchen Sie behalten.",
  },
  {
    target: "project-workshop",
    fallbackTarget: "project-archive",
    archive: true,
    online: true,
    title: "Projekt einem Workshop zuordnen",
    text: "Treten Sie über den Einladungslink einem Workshop bei. Unter „Projekte verwalten“ können Sie dann das aktuelle Projekt zuordnen.",
  },
  {
    target: "project-archive",
    archive: true,
    offline: true,
    title: "Projekte verwalten",
    text: "Hier finden Sie Ihre Entwürfe auf diesem Gerät. Sie können Projekte als JSON herunterladen oder wieder importieren.",
  },
  {
    target: "learning",
    screen: 2,
    title: "Lernerlebnisse",
    text: "Wählen Sie aus, was die Teilnehmenden im Spiel erleben und dabei lernen sollen.",
  },
  {
    target: "mechanics",
    screen: 3,
    title: "Mechaniken",
    text: "Wählen Sie Spielmechaniken, die zu Ihren Lernerlebnissen passen.",
  },
  {
    target: "priority",
    screen: 4,
    title: "Übersicht",
    text: "Bestimmen Sie die Reihenfolge der Lernerlebnisse und Mechaniken. Die angehakten Mechaniken kommen ins Arbeitsblatt.",
  },
  {
    target: "worksheet-paths",
    screen: 4,
    mode: "workshop",
    title: "Arbeitsblatt erstellen",
    text: "„Direkt zum Arbeitsblatt“ öffnet ein ausfüllbares Blatt ohne KI. Für Vorschläge zu Ihrem Seminarthema wählen Sie „Arbeitsblatt mit KI aufbereiten“.",
  },
  {
    target: "worksheet-paths",
    screen: 4,
    mode: "self-study",
    title: "Arbeitsblatt erstellen",
    text: "Mit „Weiter zum Arbeitsblatt“ gelangen Sie zur Auswahl. Dort können Sie eine Vorlage ohne KI verwenden oder Vorschläge mit KI ausarbeiten.",
  },
  {
    target: "sheet-library",
    sheet: "library",
    reveal: true,
    screen: 5,
    title: "Arbeitsblatt",
    text: "Jedes Blatt gehört zu diesem Projekt. Über seinen Namen wechseln Sie das Blatt. Unter „Arbeitsblätter verwalten“ können Sie Blätter umbenennen oder löschen.",
  },
  {
    target: "worksheet-entry",
    sheet: "introduction",
    screen: 5,
    title: "Karten drucken",
    text: "Im ausfüllbaren Blatt wählen Sie beim Kartentyp „Karte hinzufügen“. Ihre Karten drucken Sie über „Karten → Karten drucken“, das ganze Blatt über „Arbeitsblatt drucken“.",
  },
  {
    target: "add-card",
    sheet: "cards",
    fallbackTarget: "edit-worksheet",
    screen: 5,
    title: "Karte hinzufügen",
    text: "Gehen Sie im Arbeitsblatt zum passenden Kartentyp und wählen Sie „Karte hinzufügen“. Im Selbststudium öffnen Sie bei Bedarf zuerst „Arbeitsblatt bearbeiten“.",
  },
  {
    target: "print-cards",
    sheet: "cards",
    fallbackTarget: "card-menu",
    reveal: true,
    screen: 5,
    title: "Karten drucken",
    text: "Unter „Karten → Karten drucken“ sehen Sie Ihre Karten und können die Rückseiten mitdrucken. Für das gesamte Blatt wählen Sie „Arbeitsblatt drucken“.",
  },
];

// Point to the live navigation so starting a tour never closes an admin form.
export const adminTour = [
  {
    target: "admin-nav-projects",
    title: "Online-Projekte",
    text: "Öffnen Sie ein freigegebenes Projekt über seinen Titel. Unter „Workshops zuordnen“ können Sie Workshops suchen und mehrere auswählen.",
  },
  {
    target: "admin-nav-workshops",
    title: "Workshops",
    text: "Öffnen Sie einen Workshop. Unter „Einladung“ finden Sie Link und QR-Code, unter „Zugeordnete Projekte“ die Projektliste. Die Inhaltsfassung wählen Sie in den Workshop-Einstellungen.",
  },
  {
    target: "admin-nav-submissions",
    title: "Abgaben",
    text: "Hier sehen Sie eingereichte Arbeitsblätter. Mit „Gesichtet“ markieren Sie eine Abgabe. Erneutes Antippen nimmt die Markierung zurück.",
  },
  {
    target: "admin-nav-credentials",
    title: "KI-Zugänge",
    text: "Hinterlegen Sie einen API-Key für sich selbst oder für einen bestimmten Workshop. Für einen Workshop können Sie die KI anschließend in dessen Einstellungen aktivieren.",
  },
  {
    target: "admin-nav-members",
    title: "Mitglieder",
    text: "Wählen Sie einen Workshop, um die Moderation zu vergeben. Die Superadministration kann unter „Alle bestätigten Konten“ nach E-Mail suchen und Adminrollen vergeben.",
  },
  {
    target: "admin-nav-settings",
    title: "KI-Einstellungen",
    text: "Hier legen Sie die Modelle, die Anzahl der Kartenvorschläge und das Stundenlimit je Person für neue KI-Aufträge fest.",
  },
];
