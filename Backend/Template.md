gestion_pfe/
├── manage.py                      # Point d'entrée Django (commandes : runserver, migrate...)
├── requirements.txt                # Dépendances Python à installer
├── .env.example                    # Modèle des variables d'environnement (à copier en .env)
├── .gitignore
│
├── config/                         # Configuration globale du projet Django
│   ├── settings.py                 # Paramètres (BD, apps installées, sécurité...)
│   ├── urls.py                     # Routeur principal (relie les urls.py de chaque app)
│   ├── wsgi.py / asgi.py           # Points d'entrée pour le déploiement
│
├── core/                           # App transverse : utilitaires, middlewares, permissions communes
│
├── utilisateurs/                   # App : authentification, rôles (admin/agent/responsable)
│   ├── models.py                   # Modèle Utilisateur, Role
│   ├── views.py                    # Login, logout, gestion des comptes
│   ├── urls.py
│   ├── admin.py                    # Déclaration pour l'interface d'administration Django
│   └── serializers.py              # Conversion modèle <-> JSON (si API REST)
│
├── bureaux/                        # App : gestion des 103 bureaux
│   ├── models.py                   # Modèle Bureau (code, nom, wilaya, région...)
│   └── ...                         # views.py, urls.py, admin.py, serializers.py (même logique)
│
├── documents/                      # App : documents, catégories, recherche/filtrage
│   ├── models.py                   # Modèle Document, CategorieDocument, AttributDocument
│   └── ...
│
├── imports/                        # App : upload et traitement des fichiers (Excel, dossiers)
│   ├── models.py                   # Modèle FichierImport (suivi de chaque import)
│   └── ...
│
├── anomalies/                      # App : doublons, données manquantes, incohérences
│   ├── models.py                   # Modèle Anomalie
│   └── ...
│
├── statistiques/                   # App : calculs statistiques et endpoints des dashboards
│   └── ...
│
├── previsions/                     # App 🔶 (conditionnelle) : prévision financière par IA
│   ├── models.py                   # Modèle MouvementFinancierMensuel, Prevision, ModeleML
│   └── ...
│
├── data_science/                   # Travail d'analyse et de machine learning (hors Django)
│   ├── notebooks/                  # Jupyter notebooks pour explorer et prototyper
│   │   ├── 01_exploration_documents.ipynb     # Analyse de la structure des documents
│   │   ├── 02_construction_dataset.ipynb      # Construction du dataset panel (bureau x mois)
│   │   └── 03_modeles_previsions.ipynb        # Baselines + ML + évaluation (MAE/RMSE/WAPE)
│   └── scripts/                    # Scripts réutilisables, appelés depuis Django ou les notebooks
│       ├── nettoyage.py            # Fonctions pandas de nettoyage/validation
│       ├── baseline_previsions.py  # Dernière valeur, moyenne mobile, régression
│       └── evaluation.py           # Calcul MAE, RMSE, WAPE + comparaison des méthodes
│
├── templates/                      # Pages HTML (Django templates)
│   ├── base/base.html              # Gabarit commun (navbar, footer...)
│   └── dashboards/global.html      # Exemple de page dashboard
│
├── static/                         # Fichiers CSS/JS servis tels quels
│   ├── css/dashboard.css
│   └── js/dashboard.js
│
├── media/                          # Fichiers uploadés par les utilisateurs (jamais sur Git)
│   ├── documents_uploads/          # Documents importés
│   └── imports_bruts/              # Fichiers Excel bruts avant traitement
│
└── tests/                          # Tests globaux (en plus des tests.py de chaque app)