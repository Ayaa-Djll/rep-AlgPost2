window.ALGPOST_MOCK = {
  dashboard: {
    "7j": {
      activeBureaux: 104, receivedToday: 98, totalToday: 104, receivedPct: 94,
      pavedTransfers: 68420, totalAmountLabel: "3240000000 DA", lateFiles: 6,
      alerts: { late: 6, silentBureaux: 3, duplicates: 6 },
      lineLabels: ["07/11", "08/11", "09/11", "10/11", "11/11", "12/11", "13/11"],
      lineValues: [62, 64, 60, 66, 63, 70, 68],
      ranking: [
        { name: "Blida RP", value: 18200, low: false },
        { name: "Boufarik RP", value: 16540, low: false },
        { name: "Meftah", value: 15930, low: false },
        { name: "Bougara", value: 16200, low: false },
        { name: "Mouzaia", value: 15400, low: false },
        { name: "Chiffa", value: 3100, low: true },
        { name: "Hammam Melouane", value: 2700, low: true }
      ]
    },
    "30j": {
      activeBureaux: 104, receivedToday: 101, totalToday: 104, receivedPct: 97,
      pavedTransfers: 289100, totalAmountLabel: "13850000000 DA", lateFiles: 4,
      alerts: { late: 4, silentBureaux: 2, duplicates: 5 },
      lineLabels: ["S1", "S2", "S3", "S4"],
      lineValues: [61, 65, 67, 69],
      ranking: [
        { name: "Blida RP", value: 74100, low: false },
        { name: "Boufarik RP", value: 68900, low: false },
        { name: "Meftah", value: 64200, low: false },
        { name: "Bougara", value: 63800, low: false },
        { name: "Mouzaia", value: 59200, low: false },
        { name: "Chiffa", value: 14200, low: true },
        { name: "Hammam Melouane", value: 12100, low: true }
      ]
    },
    "mois": {
      activeBureaux: 104, receivedToday: 102, totalToday: 104, receivedPct: 98,
      pavedTransfers: 312450, totalAmountLabel: "14920000000 DA", lateFiles: 2,
      alerts: { late: 2, silentBureaux: 1, duplicates: 3 },
      lineLabels: ["01", "05", "10", "15", "20", "25", "30"],
      lineValues: [58, 63, 66, 68, 67, 71, 70],
      ranking: [
        { name: "Blida RP", value: 81200, low: false },
        { name: "Boufarik RP", value: 75400, low: false },
        { name: "Meftah", value: 71000, low: false },
        { name: "Bougara", value: 69500, low: false },
        { name: "Mouzaia", value: 64000, low: false },
        { name: "Chiffa", value: 16500, low: true },
        { name: "Hammam Melouane", value: 13800, low: true }
      ]
    }
  },
  prestations: [
    "Toutes les prestations",
    "Opérations chèques postaux",
    "Encaissements conventionnés",
    "Opérations monétiques",
    "Mandats",
    "Opérations CNEP",
    "Divers",
    "Hawalatic"
  ],
  operationsByPrestation: {
  "Opérations chèques postaux": [
    "Toutes les opérations de cette prestation",
    "Paiement à vue",
    "Retrait à vue",
    "Virement compte à compte",
    "Bordereaux",
    "Retrait espèces",
    "Versement Épargne",
    "Régularisation",
    "Certification Chèque",
    "Chèque Secours",
    "Versement Accéléré",
    "Versement Accéléré EMS",
    "Versement Accéléré OOREDOO",
    "Versement Accéléré TLS",
    "Versement Accéléré Djezzy",
    "Imputation des Salaires",
    "Apurement Fonds (1120)",
    "Versement accéléré (VAC Tierce)",
    "Attribution Filet Social",
    "Réimputation Mandats",
    "LISTE V",
    "Virement de compte à compte bancaire",
    "Dématérialisation des chèques certifiés"
  ],
  "Encaissements conventionnés": [
    "Toutes les opérations de cette prestation",
    "Encaissements SONELGAZ",
    "Encaissements SEAAL",
    "Encaissements ADE",
    "Encaissements BNP",
    "Encaissements BARAKA",
    "Encaissement ONEFD",
    "Encaissements UNIVERSITE",
    "Paiement Facture Algérie Telecom",
    "Paiement ANAE",
    "AMANTEC",
    "Encaissement SEACO"
  ],
  "Opérations monétiques": [
    "Toutes les opérations de cette prestation",
    "Opérations Monétiques DAB GAB",
    "Opérations TPE Cash",
    "Opérations Interbancaire",
    "Opérations Sans Carte Paiement",
    "Régularisation monétique Bpx"
  ],
  "Mandats": [
    "Toutes les opérations de cette prestation",
    "Émission mandats 1421",
    "Payement Mandats 1427"
  ],
  "Opérations CNEP": [
    "Toutes les opérations de cette prestation",
    "Premiers Versements",
    "Premiers Versements Hors BCL",
    "Versements Ultérieurs",
    "Versements Ultérieurs Hors BCL",
    "Remboursements Partiels",
    "Remboursements Partiels Hors BCL",
    "Remboursement Intégral Ordinaire",
    "Remboursements Intégrals Partiels"
  ],
  "Divers": [
    "Toutes les opérations de cette prestation",
    "Code internet",
    "Changement Téléphone",
    "Commande Carnets",
    "Changement Adresse"
  ],
  "Hawalatic": [
    "Toutes les opérations de cette prestation",
    "Mandats émis HAWALATIC",
    "Mandats payés HAWALATIC",
    "Mandats Remboursés HAWALATIC"
  ]
},
  // Les 25 communes de la wilaya de Blida
  communesBlida: ["AIN ROMANA", "BENI MERED", "BENI TAMOU", "BEN KHELLIL", "BLIDA", "BOUARFA", "BOUFARIK", "BOUGARA", "BOUINAN", "CHEBLI", "CHIFFA", "CHREA", "DJEBABRA", "EL AFFROUN", "GUEROUAOU", "HAMMAM MELOUANE", "LARBAA", "MEFTAH", "MOUZAIA", "OUED DJER", "OUED EL ALLEUG", "OULED SLAMA", "OULED YAICH", "SOUHANE", "SOUMAA"],
  bureauxCatalog: ["CHIFFA", "OUED EL ALLEUG", "BLIDA-RP", "BOUFARIK-RP", "MEFTAH", "BOUGARA"],
  statsDatasets: {
    "Toutes les prestations": {
      labels: ["07/11", "08/11", "09/11", "10/11", "11/11", "12/11", "13/11"],
      seriesA: [30.0, 28.4, 26.8, 25.9, 26.0, 27.1, 28.5],
      seriesB: [22.0, 21.1, 19.9, 18.6, 17.2, 16.5, 16.5],
      maxVal: 30, unit: "M",
      totals: { A: 192.6, B: 129.1 },
      details: [
        { bureau: "CHIFFA", classe: "R1", montant: 192559000, operations: 4097, moyenne: 585, meilleur: 638, ecart: "+20%" },
        { bureau: "OUED EL ALLEUG", classe: "R1", montant: 129109000, operations: 2747, moyenne: 392, meilleur: 446, ecart: "-20%" }
      ]
    },
    "Opérations CNEP": {
      labels: ["J1", "J2", "J3", "J4", "J5", "J6", "J7"],
      seriesA: [2.1, 1.95, 1.85, 1.8, 1.8, 1.86, 2.02],
      seriesB: [1.45, 1.4, 1.35, 1.25, 1.2, 1.15, 1.15],
      maxVal: 2.2, unit: "M",
      totals: { A: 13.28, B: 8.95 },
      details: [
        { bureau: "CHIFFA", classe: "R1", montant: 13280000, operations: 612, moyenne: 87, meilleur: 102, ecart: "+19%" },
        { bureau: "OUED EL ALLEUG", classe: "R1", montant: 8950000, operations: 418, moyenne: 60, meilleur: 74, ecart: "-19%" }
      ]
    }
  },
  importsQueue: [
    { id: 1, file: "09000_2026-11-13.xlsx", bureau: "BLIDA-RP", date: "13/11/2026", status: "Prêt", statusType: "success", canConfirmDate: false },
    { id: 2, file: "09002_2026-11-10.xlsx", bureau: "MEFTAH", date: "10/11/2026", status: "Date différente d'aujourd'hui", statusType: "warning", canConfirmDate: true },
    { id: 3, file: "09998_2026-11-13.xlsx", bureau: "Inconnu", date: "13/11/2026", status: "Bureau inconnu", statusType: "danger", canConfirmDate: false }
  ],
  lastImportSummary: {
    imported: 58, toVerify: 5, rejected: 2,
    anomalies: [
      { file: "09012_2026-11-12.xlsx", problem: "Doublon", type: "info", detail: "Journée déjà importée" },
      { file: "09077_2026-11-12.xlsx", problem: "Bureau inconnu", type: "danger", detail: "Code absent de la liste" }
    ]
  },
  files: [
    { name: "09000_2026-11-13.xlsx", bureau: "BLIDA-RP", date: "13/11/2026", importedAt: "13/11/2026", rowsCount: 1420, totalDa: "42 850 000,00" },
    { name: "09000_2026-11-12.xlsx", bureau: "BLIDA-RP", date: "12/11/2026", importedAt: "12/11/2026", rowsCount: 1385, totalDa: "41 120 000,00" },
    { name: "09000_2026-11-11.xlsx", bureau: "BLIDA-RP", date: "11/11/2026", importedAt: "11/11/2026", rowsCount: 1310, totalDa: "39 540 000,00" },
    { name: "09000_2026-11-10.xlsx", bureau: "BLIDA-RP", date: "10/11/2026", importedAt: "10/11/2026", rowsCount: 1298, totalDa: "38 910 000,00" }
  ],
  operationsSearch: {
    totalOps: 11240, totalAmount: "412,6 M DA", bureauxCount: 104,
    rows: [
      { bureau: "BLIDA-RP", days: 22, ops: 988, amount: "38 400 000,00", avg: 44 },
      { bureau: "BOUFARIK-RP", days: 22, ops: 871, amount: "31 250 000,00", avg: 40 },
      { bureau: "MEFTAH", days: 21, ops: 790, amount: "28 900 000,00", avg: 38 },
      { bureau: "BOUGARA", days: 22, ops: 755, amount: "27 100 000,00", avg: 34 },
      { bureau: "MOUZAIA", days: 20, ops: 680, amount: "24 500 000,00", avg: 34 },
      { bureau: "EL AFFROUN", days: 21, ops: 620, amount: "22 100 000,00", avg: 30 },
      { bureau: "LARBAA", days: 22, ops: 590, amount: "21 000 000,00", avg: 27 }
    ]
  },
  bureaux: [
    { name: "BLIDA-RP", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.205.7.10", ccp: "318017", classe: "R4", status: "Actif" },
    { name: "BOUFARIK-RP", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.163.1.11", ccp: "318018", classe: "R2", status: "Actif" },
    { name: "MEFTAH", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.11.248.12", ccp: "-", classe: "R2", status: "Désactivé" },
    { name: "BOUGARA", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.188.97.13", ccp: "318020", classe: "R3", status: "Actif" },
    { name: "MOUZAIA", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.69.169.14", ccp: "318021", classe: "R4", status: "Actif" },
    { name: "CHIFFA", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.14.147.15", ccp: "318022", classe: "R1", status: "Actif" },
    { name: "HAMMAM MELOUANE", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.93.74.16", ccp: "-", classe: "R4", status: "Actif" },
    { name: "OUED EL ALLEUG", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.202.246.17", ccp: "318024", classe: "R1", status: "Actif" },
    { name: "BEN KHELLIL", code: "12345", cp: "12345", wilaya: "Blida", ip: "10.159.91.18", ccp: "-", classe: "R2", status: "Actif" }
  ],
  quality: {
    kpis: { late: 6, silent: 3, duplicates: 6 },
    anomalies: [
      { id: "a1", tag: "RETARD", tagType: "warning", title: "Bureau CHIFFA (12345) - 3 jours sans fichier", desc: "Dernière transmission le 10/11/2026. 3 journées comptables manquantes.", date: "13/11/2026" },
      { id: "a2", tag: "RETARD", tagType: "warning", title: "Bureau HAMMAM MELOUANE (12345) - 3 jours sans fichier", desc: "Dernière transmission le 10/11/2026. Aucune confirmation reçue.", date: "13/11/2026" },
      { id: "a3", tag: "DOUBLON", tagType: "info", title: "Doublon détecté - 09012_2026-11-12.xlsx", desc: "Le fichier comptable a déjà été validé par un autre agent.", date: "12/11/2026" },
      { id: "a4", tag: "INCONNU", tagType: "danger", title: "Bureau inconnu - 09077_2026-11-12.xlsx", desc: "Le code postal 12345 ne figure pas dans le répertoire de la wilaya de Blida.", date: "12/11/2026" }
    ]
  },
  users: [
    { id: 1, name: "Moha B.", email: "moha@algerieposte.dz", role: "Super Administrateur", roleType: "info", bureau: "Tous", locked: true },
    { id: 2, name: "Amina K.", email: "amina@exemple.dz", role: "Visiteur", roleType: "neutral", bureau: "Tous" },
    { id: 3, name: "M. le Directeur", email: "directeur@exemple.dz", role: "Visiteur", roleType: "neutral", bureau: "Tous" },
    { id: 4, name: "Yacine M.", email: "yacine@exemple.dz", role: "Visiteur", roleType: "neutral", bureau: "Tous" },
    { id: 5, name: "Karim B.", email: "karim@exemple.dz", role: "Visiteur", roleType: "neutral", bureau: "MEFTAH" }
  ]
};
