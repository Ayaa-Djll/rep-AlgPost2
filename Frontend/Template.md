templates/
├── base/
│   └── base.html                    # Gabarit principal (header, menu, footer)
├── includes/                        # Morceaux réutilisables (inclus dans d'autres pages)
│   ├── navbar.html
│   ├── sidebar.html
│   ├── footer.html
│   ├── messages.html                # Affichage des messages (succès/erreur Django)
│   └── pagination.html
├── registration/
│   ├── login.html
│   └── logout.html
├── bureaux/
│   ├── liste.html                   # Tableau des 103 bureaux
│   ├── detail.html                  # Fiche d'un bureau
│   └── formulaire.html              # Ajout/modification
├── documents/
│   ├── liste.html
│   ├── detail.html
│   └── recherche.html               # Page de recherche/filtrage avancé
├── imports/
│   ├── liste.html                   # Historique des imports
│   ├── upload.html                  # Formulaire de dépôt de fichier
│   └── rapport.html                 # Rapport après import (anomalies détectées)
├── anomalies/
│   └── liste.html
├── dashboards/
│   ├── global.html                  # Dashboard 1 : vue globale
│   ├── comparaison_bureaux.html     # Dashboard 2 : comparaison des 103 bureaux
│   └── qualite_donnees.html         # Dashboard 3 : doublons/manquants
└── previsions/
    └── dashboard.html                # 🔶 Dashboard prévisions (expérimental)

static/
├── css/
│   ├── base.css                      # Styles généraux (polices, couleurs, layout)
│   ├── components.css                 # Boutons, cartes, badges personnalisés
│   └── dashboard.css                  # Styles spécifiques aux dashboards
├── js/
│   ├── main.js                        # JS général (navbar, confirmations...)
│   ├── dashboard.js                   # Logique commune des dashboards
│   └── charts/
│       ├── plotly_config.js           # Thème/couleurs Plotly réutilisés partout
│       ├── dashboard_global.js        # Graphiques du dashboard global
│       └── comparaison_bureaux.js     # Graphiques de comparaison
├── img/                                # Logo, icônes
└── vendor/                             # Bootstrap/Chart.js si téléchargés en local