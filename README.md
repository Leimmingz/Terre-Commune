<div align="center">

# Terre Commune

**Portail communautaire & hub technique — Better MC [BMC6] (NeoForge 26.1.2)**

[![Version](https://img.shields.io/badge/version-B%C3%AAta%20v0.9-d9a441?style=for-the-badge)](#notes-de-version)
[![Loader](https://img.shields.io/badge/NeoForge-26.1.2-5fa36a?style=for-the-badge)](#architecture-du-site)
[![Host](https://img.shields.io/badge/MintServers-terrecommune.mintservers.fr-1e2a23?style=for-the-badge)](#connexion-rapide)
[![Discord](https://img.shields.io/badge/Discord-Rejoindre-5865F2?style=for-the-badge&logo=discord&logoColor=white)](https://discord.gg/aHd763hR8h)

[Portail GitHub Pages](https://leimmingz.github.io/Terre-Commune/) · [Statut Live MCStatus.io](https://mcstatus.io/status/java/terrecommune.mintservers.fr) · [Launcher (préparation)](./launcher/README.md)

</div>

---

## Aperçu

**Terre Commune** est le portail statique (HTML / CSS / JS vanilla, zéro dépendance externe lourde) conçu pour centraliser l'accès au serveur **Better MC [BMC6]** hébergé sur **MintServers**. Il est pensé pour être déployé **à la racine** d'un dépôt GitHub Pages (`main` / `/(root)`), avec :

* **Statut serveur temps réel** (`api.mcstatus.io/v2/status/java/terrecommune.mintservers.fr`) avec rafraîchissement auto (60 s), bouton manuel, compteur joueurs, MOTD, version détectée et **codes d'erreur explicites** (`ERR_HTTP`, `ERR_NETWORK`, `ERR_OFFLINE`, `ERR_TIMEOUT`, `ERR_CLIPBOARD`).
* **Navigation multi-pages complète** (aucune page mise de côté) : Accueil, Connexion & Launcher, Mods & Sync, Règles & Erreurs, Versions.
* **Animations soignées & accessibles** : transitions fluides, micro-interactions, respect de `prefers-reduced-motion`, et optimisation des requêtes.
* **Préparation Launcher (Claude)** : dossier `./launcher/` prêt à accueillir le launcher adapté à **BMC6** (manifeste JSON, checklist de vérification, guide d'intégration).

---

## Architecture du dépôt

```text
.
├── index.html                  # Portail principal + statut live + aperçu modules
├── pages/
│   ├── connexion.html          # Guide Launcher, AutoModpack, Certificate Verification & SVC
│   ├── mods.html               # État des mods clés (AutoModpack, SVC, EMI, Bridge, ServerCore)
│   ├── regles-erreurs.html     # Règles communautaires + catalogue complet des codes d'erreur
│   └── changelog.html          # Historique des versions (Bêta v0.9 -> v1.0)
├── styles/
│   └── main.css                # Design system, animations, responsive, reduced-motion
├── scripts/
│   ├── config.js               # Configuration centralisée (version, IP, Discord, launcher)
│   ├── status.js               # Client MCStatus.io + gestion codes d'erreur + copie IP
│   └── ui.js                   # Animations d'apparition, menu mobile, toasts, raccourcis
├── launcher/
│   ├── README.md               # Consignes pour brancher le launcher BMC6 généré
│   └── terre-commune-launcher.example.json
├── assets/                     # À placer : logo.png, banner.png
└── README.md
```

---

## Connexion rapide

1. **IP du serveur :** `terrecommune.mintservers.fr`
2. **Modpack :** Better MC [BMC6] — NeoForge 26.1.2
3. **Synchronisation :** **AutoModpack** actif et validé. Lors de la première connexion, vérifie l'écran *Certificate Verification* si demandé.
4. **Vocal :** **Simple Voice Chat** (vérifie le port UDP côté MintServers et tes réglages audio).
5. **Discord :** [Rejoindre Terre Commune](https://discord.gg/aHd763hR8h)

---

## État technique (Bêta v0.9)

| Composant | Statut | Notes |
| :--- | :---: | :--- |
| GitHub Pages (racine) | Prêt | Déploiement statique, OpenGraph/Discord inclus |
| AutoModpack | Opérationnel | Certificat vérifié, commandes `/automodpack` en jeu |
| Simple Voice Chat | À surveiller | Vérifier icône barrée / port UDP si déconnexion |
| EMI (recettes) | Normal | Affichage des tags (`#minecraft:...`) via onglets/flèches |
| Discord Bridge | En attente | Finalisation prévue pour la **v1.0** |
| ServerCore | En attente | Optimisation / réglages finaux prévus pour la **v1.0** |

---

## Déploiement GitHub Pages

1. Dépose **tous** les fichiers de l'archive à la **racine** du dépôt (pas dans un sous-dossier `terre-commune-site/`).
2. Ajoute `assets/logo.png` et `assets/banner.png`.
3. Dans **Settings → Pages**, sélectionne la branche `main` et le dossier `/(root)`.
4. Dans **About** du dépôt, renseigne l'URL `https://leimmingz.github.io/Terre-Commune/`.

---

## Notes de version

* **Bêta v0.9** — Refonte multi-pages complète, animations optimisées, catalogue des codes d'erreur, préparation Launcher BMC6, OpenGraph Discord.
* **v1.0 (à venir)** — Finalisation du **Bridge** Discord et de **ServerCore**, publication du manifeste/binaire Launcher définitif.
