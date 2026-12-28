# Architecture du projet — Gestion PFE (Thème 1)

> Ce document décrit le projet dans son ensemble : contexte, objectifs, acteurs,
> architecture technique, modèle de données, modules et répartition du travail.
> Il est destiné à être lu par un agent (humain ou IA) qui doit comprendre le
> projet sans autre contexte.

---

## 1. Contexte et objectif général

L'organisme partenaire gère **103 bureaux**. Chaque bureau produit un grand nombre
de documents (estimation à vérifier : ≈ 720 documents/bureau). Ces documents sont
aujourd'hui dispersés (papier, scans, fichiers Excel), rendant difficile toute
analyse transversale ou comparaison entre bureaux.

**Objectif du projet** : construire un système d'information qui centralise ces
documents, fournit des statistiques et des tableaux de bord comparant l'activité
des 103 bureaux, et — uniquement si les données financières sont disponibles et
autorisées (🔶) — prévoit les montants mensuels à déposer, avec une évaluation
honnête (le modèle doit battre une méthode simple pour être retenu).

Le projet est développé par un **trinôme d'étudiantes** dans le cadre d'un projet
de fin d'études (PFE), sur une durée de 12 semaines.

---

## 2. Acteurs (utilisateurs du système)

| Acteur | Droits |
|---|---|
| **Administrateur** | Accès total : utilisateurs, bureaux, imports, paramètres |
| **Responsable / analyste** | Lecture globale des 103 bureaux, statistiques, export, prévisions |
| **Agent de bureau** | Accès limité à son propre bureau : ajout/consultation de documents |
| **Auditeur** (optionnel) | Lecture seule + journal d'audit |

---

## 3. Périmètre fonctionnel

### Indispensable (cœur du projet)
- Gestion des 103 bureaux
- Import de documents et de fichiers Excel (avec journal d'anomalies)
- Classement, recherche et filtrage des documents
- Détection des doublons et des données manquantes
- Statistiques (jour/mois/année/bureau) et tableaux de bord
- Comparaison de l'activité entre bureaux
- Export des résultats (CSV/Excel)
- Gestion des utilisateurs et des droits d'accès

### Facultatif
- Export PDF des rapports
- Journal d'audit détaillé
- Détection d'anomalies statistiques avancée (valeurs aberrantes)

### Conditionnel aux données (🔶)
- Prévision des montants financiers mensuels par bureau (baselines + ML simple),
  présentée comme fonctionnalité **expérimentale**, jamais comme une promesse de
  précision. Nécessite : définition claire de la cible (montant déposé vs besoin
  réel), au moins 12 mois de données par bureau, et autorisation écrite d'usage.

---

## 4. Architecture technique

```
 Sources                 Traitement                  Stockage            Présentation
┌──────────────┐   ┌───────────────────────┐   ┌──────────────┐   ┌─────────────────┐
│ Documents    │   │ Module d'import       │   │ Base de      │   │ Application web │
│ (PDF, Excel) │──▶│ - lecture (pandas)    │──▶│ données      │◀─▶│ Django templates│
│ Fichiers     │   │ - nettoyage           │   │ PostgreSQL   │   │ + Bootstrap     │
│ Excel mensuel│   │ - validation          │   └──────┬───────┘   │ + Plotly        │
└──────────────┘   │ - journal d'anomalies │          │           └─────────────────┘
                   └───────────────────────┘   ┌──────▼───────┐
                                               │ Stats +      │
                   Fichiers stockés            │ prévision 🔶 │
                   (disque, pas en BD)         │ (scikit-learn)│
                                               └──────────────┘
```

**Principe clé** : les fichiers (PDF, Excel) sont stockés sur disque
(`media/documents_uploads/`, `media/imports_bruts/`) ; la base de données ne
contient que leurs métadonnées (chemin, bureau, date, catégorie...).

### Stack technique

| Couche | Technologie | Rôle |
|---|---|---|
| Langage | Python | Backend, traitement de données, IA |
| Framework web | Django | Authentification, ORM, routing, admin |
| Base de données | PostgreSQL | Stockage relationnel |
| Traitement de données | Pandas | Nettoyage, statistiques, construction du dataset |
| Machine learning (🔶) | Scikit-learn | Baselines, régression, évaluation |
| Visualisation | Plotly | Graphiques interactifs dans les dashboards |
| Interface | HTML, CSS, Bootstrap | Pages et mise en forme |
| Versioning | Git / GitHub | Suivi du code, collaboration du trinôme |

---

## 5. Modèle de données (résumé)

Tables principales (voir le cahier des charges pour le détail complet des champs) :

- `BUREAU` — les 103 bureaux (code, nom, wilaya, région)
- `ROLE`, `UTILISATEUR` — authentification et droits
- `CATEGORIE_DOCUMENT` — types de documents
- `FICHIER_IMPORT` — journal de chaque opération d'import
- `DOCUMENT` — document individuel, lié à un bureau et une catégorie
- `ATTRIBUT_DOCUMENT` — champs variables selon le type de document (structure flexible)
- `ANOMALIE` — doublons, champs manquants, incohérences détectées
- `MOUVEMENT_FINANCIER_MENSUEL` 🔶 — montants déposés par bureau et par mois
- `PREVISION`, `MODELE_ML` 🔶 — résultats et métriques des modèles de prévision
- `JOURNAL_AUDIT` — traçabilité des actions sensibles

**Relations clés** : un bureau a plusieurs documents et plusieurs mouvements
financiers ; un document appartient à une catégorie et peut avoir plusieurs
attributs variables ; un import génère plusieurs documents et peut générer des
anomalies.

---

## 6. Organisation du code (apps Django)

Chaque module fonctionnel correspond à une app Django indépendante :

| App | Contenu |
|---|---|
| `utilisateurs/` | Authentification, rôles, gestion des comptes |
| `bureaux/` | CRUD des 103 bureaux |
| `documents/` | Gestion documentaire, recherche, filtrage |
| `imports/` | Upload et traitement des fichiers |
| `anomalies/` | Doublons, données manquantes |
| `statistiques/` | Calculs et endpoints des dashboards |
| `previsions/` 🔶 | Prévision financière (conditionnelle) |
| `core/` | Utilitaires transverses (permissions, middlewares) |
| `data_science/` | Notebooks et scripts Python indépendants de Django (exploration, construction du dataset, modèles) |

Voir `README.md` à la racine pour l'arborescence complète des fichiers et les
instructions d'installation.

---

## 7. Répartition du travail (trinôme)

| Axe | Responsable principale | Contenu |
|---|---|---|
| Backend & Base de données | Étudiante 1 | `utilisateurs/`, `core/`, sécurité, ORM, import/validation |
| Frontend & UX | Étudiante 2 | `templates/`, `static/`, interfaces, UML, dashboards (mise en forme) |
| Data & IA | Étudiante 3 | `data_science/`, `previsions/`, nettoyage pandas, évaluation des modèles |

Tâches communes aux trois : étude des documents réels, cahier des charges, modèle
de données, revue de code croisée, tests, rédaction du mémoire, préparation de la
soutenance. Chaque étudiante doit être capable d'expliquer l'intégralité du projet.

---

## 8. Méthodologie pour la partie IA (🔶 conditionnelle)

1. Vérifier la disponibilité, la qualité et l'autorisation d'usage des données
   financières avant toute chose (voir section "Risques").
2. Définir précisément la variable cible avec l'organisme (montant déposé vs
   besoin réel).
3. Construire le dataset au format panel (une ligne = un couple bureau/mois).
4. Séparer entraînement et test **chronologiquement**, jamais aléatoirement
   (pas de fuite de données).
5. Tester d'abord les méthodes simples (dernière valeur connue, moyenne mobile)
   avant tout modèle de machine learning.
6. Évaluer avec MAE, RMSE et WAPE, et comparer systématiquement à la méthode de
   référence simple.
7. Présenter les résultats avec leurs limites dans le mémoire ; ne jamais annoncer
   une précision sans preuve chiffrée.

---

## 9. Risques et points à vérifier avant développement

- Disponibilité réelle des données financières historiques (12 à 24 mois minimum).
- Autorisation écrite d'utiliser ces données dans un PFE.
- Possibilité d'anonymiser les données sensibles pour la démonstration et le mémoire.
- Qualité et format réel des documents (texte, scanné, Excel).
- Nombre réel de documents par bureau (l'estimation de 720/bureau doit être vérifiée).

Aucune de ces hypothèses ne doit être considérée comme acquise tant qu'elle n'a
pas été confirmée par l'organisme partenaire.

---

## 10. Documents complémentaires

- `README.md` (racine) — installation, structure des fichiers, configuration VS Code
- `docs/endpoints.md` — liste complète des endpoints de l'API
