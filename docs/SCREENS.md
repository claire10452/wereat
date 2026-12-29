# Arborescence des écrans — Wereat

## Pile Auth (non connecté)

| Écran | Route | Contenu |
|---|---|---|
| Splash | `Auth/Splash` | Logo wereat., boutons **Connexion** / **Inscription**, micro-animation d'entrée |
| Connexion | `Auth/Login` | E-mail **ou** téléphone + mot de passe, lien « Mot de passe oublié ? » |
| Inscription | `Auth/Register` | Nom, Prénoms, Date de naissance, E-mail, Téléphone, Mot de passe ×2 → OTP |
| OTP | `Auth/Otp` | Code 6 chiffres (SMS/e-mail), renvoi avec compte à rebours |
| Mot de passe oublié | `Auth/ForgotPassword` | Contact → code → nouveau mot de passe |

## Onboarding (1er lancement, modal non dismissable)

| Écran | Route | Contenu |
|---|---|---|
| Choix de position | `App/LocationChoice` | « Utiliser ma position actuelle » (GPS) ou « Entrer une adresse précise » |
| Adresse précise | `App/SearchAddress` | Autocomplétion + sélection → recentre la carte |

## Bottom tabs (connecté)

| Onglet | Route | Contenu |
|---|---|---|
| 🗺️ Carte | `Main/Carte` | Carte plein écran, épingles par type de lieu, SearchBar (position/adresse), toggle **Solo/Groupe**, chips filtres (Halal, Casher, Végétarien, Sans Gluten, Vegan + types), bottom sheet du lieu sélectionné (affluence, distance, « Voir la fiche », « Y aller ») |
| 📋 Liste | `Main/Liste` | Cards : photo, nom, prix €/€€/€€€, badge affluence coloré + jauge + attente, distance, note |
| 🎁 Récompenses | `Main/Rewards` | Cagnotte Wereat Points, catalogue récompenses partenaires, échange → code à présenter |
| 👤 Profil | `Main/Profile` | Cagnotte, stats (visites, points gagnés), historique visites + ledger, mode sombre, notifications, déconnexion |

## Écrans empilés (modaux / plein écran)

| Écran | Route | Contenu |
|---|---|---|
| Fiche lieu | `App/PlaceDetail` | Carrousel photos, bannière promo partenaire, menu par catégorie, **affluence live** (realtime), boutons « Réserver une table » / « Commander à emporter », **« Y aller »** → choix À pied / Voiture / Bus avec temps & distance |
| Mode navigation | `App/NavigationMode` | Plein écran style Waze : itinéraire tracé, bannière d'instruction turn-by-turn + voix (fr-FR), ETA, recalcul si détour > 35 m, détection d'arrivée (geofencing 60 m) |
| Pop-up d'arrivée | (global `ArrivalModal`) | « Ouff, enfin arrivé ! Alors c'est comment sur place ? » → Peu fréquenté / Modéré / Très fréquenté → +15 ⭐ et signalement affluence |
| Mode groupe | `App/GroupSession` | Création de session, partage de position en temps réel, vote collectif sur le lieu, résultat gagnant |

## États transverses

- Filtres (diet + types) partagés Carte/Liste via `appStore`
- `ArrivalModal` monté au-dessus de toute la navigation (RootNavigator)
- Mode sombre : `system | light | dark` dans `appStore.themeMode`
