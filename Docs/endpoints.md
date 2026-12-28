# Endpoints de l'API — Gestion PFE (Thème 1)

> Base URL : `/api/v1/`
> Stack supposée : Django + Django REST Framework (DRF).
> Si le projet utilise des vues Django classiques (sans API REST), remplacer
> "Méthode" par de simples routes `urls.py` et adapter en conséquence.

---

##  Authentification & Utilisateurs

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/auth/login/` | Connexion (retourne un token/session) |
| POST | `/api/v1/auth/logout/` | Déconnexion |
| POST | `/api/v1/auth/refresh/` | Rafraîchissement du token |
| GET | `/api/v1/users/me/` | Informations de l'utilisateur connecté (rôle, bureau...) |
| GET | `/api/v1/users/` | Liste des utilisateurs (admin uniquement) |
| POST | `/api/v1/users/` | Créer un nouvel utilisateur (admin uniquement) |
| PUT/PATCH | `/api/v1/users/{id}/` | Modifier un utilisateur |
| DELETE | `/api/v1/users/{id}/` | Supprimer/désactiver un utilisateur |

---

##  Bureaux

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/bureaux/` | Liste des 103 bureaux (filtres : `?wilaya=`, `?actif=true`) |
| GET | `/api/v1/bureaux/{id}/` | Détail d'un bureau |
| POST | `/api/v1/bureaux/` | Ajouter un bureau (admin) |
| PUT/PATCH | `/api/v1/bureaux/{id}/` | Modifier un bureau |
| GET | `/api/v1/bureaux/{id}/documents/` | Documents d'un bureau donné |
| GET | `/api/v1/bureaux/{id}/statistiques/` | Statistiques d'un bureau donné |

---

## Documents

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/documents/` | Liste des documents (filtres : `?bureau=`, `?categorie=`, `?date_debut=`, `?date_fin=`) |
| GET | `/api/v1/documents/{id}/` | Détail d'un document |
| GET | `/api/v1/documents/{id}/fichier/` | Télécharger/prévisualiser le fichier source |
| POST | `/api/v1/documents/` | Ajouter un document manuellement |
| DELETE | `/api/v1/documents/{id}/` | Supprimer un document |
| GET | `/api/v1/documents/search/?q=` | Recherche textuelle |
| GET | `/api/v1/categories/` | Liste des catégories de documents |

---

##  Imports

| Méthode | Endpoint | Description |
|---|---|---|
| POST | `/api/v1/imports/` | Déposer un nouveau fichier/dossier à importer |
| GET | `/api/v1/imports/` | Historique de tous les imports |
| GET | `/api/v1/imports/{id}/` | Détail d'un import (succès/échec, nombre de lignes) |
| GET | `/api/v1/imports/{id}/rapport/` | Rapport détaillé (anomalies, lignes rejetées) |

---

##  Anomalies

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/anomalies/` | Liste des anomalies (filtres : `?statut=`, `?type=`) |
| GET | `/api/v1/anomalies/{id}/` | Détail d'une anomalie |
| PATCH | `/api/v1/anomalies/{id}/` | Mettre à jour le statut (traitée/rejetée) |

---

## Statistiques & Dashboards

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/stats/global/` | Statistiques globales (nombre de documents, % de complétude...) |
| GET | `/api/v1/stats/par-bureau/` | Comparaison entre les 103 bureaux |
| GET | `/api/v1/stats/par-periode/?periode=mois\|annee` | Statistiques par période |
| GET | `/api/v1/stats/qualite/` | Qualité des données (doublons, manquants) |
| GET | `/api/v1/stats/categories/` | Répartition par catégorie |

---

## Prévision (IA — conditionnelle aux données)

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/mouvements/?bureau=&mois=` | Montants financiers mensuels (si disponibles) |
| POST | `/api/v1/mouvements/import/` | Importer le fichier des montants financiers |
| GET | `/api/v1/previsions/?bureau=` | Prévisions enregistrées pour un bureau donné |
| POST | `/api/v1/previsions/calculer/` | Lancer un nouveau calcul de prévision (exécute le modèle) |
| GET | `/api/v1/modeles/` | Liste des modèles entraînés + leurs métriques (MAE/RMSE/WAPE) |

---

##  Export

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/export/documents/?format=csv\|xlsx` | Exporter les documents |
| GET | `/api/v1/export/stats/?format=csv\|xlsx\|pdf` | Exporter les statistiques |

---

##  Audit (optionnel)

| Méthode | Endpoint | Description |
|---|---|---|
| GET | `/api/v1/audit/` | Journal des actions (qui a fait quoi, et quand) |

---

## Notes d'implémentation

- Toutes les routes (sauf `/auth/login/`) nécessitent une authentification.
- Les routes de type liste (`GET /api/v1/.../`) doivent supporter la pagination.
- Les droits d'accès sont vérifiés par rôle : un agent de bureau ne doit recevoir
  que les documents/statistiques de son propre bureau, jamais ceux des 102 autres.
- Les endpoints marqués ne doivent être implémentés que si les données
  financières sont confirmées disponibles et autorisées (voir `architecture.md`,
  section 9).
