# Maquettes (mockups) → écrans de l'app

Les 21 visuels fournis (commit `1fd95ea`, « Screenshots ») sont stockés dans
`assets/mockups/` et inspirent les écrans suivants. **Toute l'interface reste en
français** — les textes anglais éventuellement présents *dans les images* sont des
contenus graphiques, pas des libellés d'UI.

| Maquette (`assets/mockups/`) | Écran Wereat | Ce qui a été appliqué |
|---|---|---|
| `splash-screen.png` | `SplashScreen` | Logo image officiel + tagline FR + boutons « Créer un compte » / « J'ai déjà un compte » |
| `splash-screen-2.png` | `LoginScreen` | Illustration hero en haut, titre « Content de te revoir 👋 » |
| `login.png` | `LoginScreen` | Champs e-mail/téléphone + mot de passe (œil 👁️), « Mot de passe oublié ? », « OU CONTINUER AVEC » + boutons Google/Apple (démo), marque WEREAT en bas |
| `interactive-map.png` / `carte-interactive.png` | `MapScreen` | Titre « Quel vibe aujourd'hui ? 🔥 », recherche localisation, toggle Solo/Groupe, filtres, pins colorés |
| `restaurant-list.png` / `restaurant-list-group.png` | `ListScreen` | Barre de recherche + filtres + cartes (photo, badges, affluence, distance, prix) |
| `restaurant-details.png` | `PlaceDetailScreen` | Carrousel, badges diététiques, carte « Affluence live ⚡ » avec **attente estimée**, menu par catégorie, bannière promo, boutons **Réserver / Commander / Partager / Y aller** |
| `arrival-gamification.png` | `ArrivalModal` | Pop-up « Ouff, enfin arrivé ! Alors, c'est comment sur place ? » : 3 options (Peu fréquenté — Calme & rapide / Modéré — Ambiance idéale / Très fréquenté — Beaucoup de monde), « +50 ⛁ Wereat Points », boutons « Confirmer et gagner mes points » / « Pas maintenant » |
| `abonnement-premium.png` / `abonnement.png` | `PremiumScreen` (nouveau) | « Wereat Premium » : 3 avantages (⚡ affluence prioritaire, 💰 points doublés, 🚫 zéro pub), offre de lancement **4,99 €/mois sans engagement** encadrée orange, bouton « Je m'abonne » |
| `paiement-abonnement.png` | `PremiumPaymentScreen` (nouveau) | Google Pay / Apple Pay (mock), formulaire CB encadré orange, « 🔒 Paiement 100 % sécurisé », bouton « S'abonner maintenant · 4,99 € » |
| `profil-groupes.png` | `ProfileScreen` | Avatar + nom, cagnotte **Wereat Points** cliquable (→ onglet Récompenses), sections « Mes groupes » (+ Créer) et « Mon abonnement » (badge PREMIUM vert si actif) |
| `loyalty-profile.png` | `RewardsScreen` | Cagnotte globale, récompenses partenaires en points, activité récente (+X ⛁) |
| `group-configuration.png` / `invite-to-group.png` | `GroupSessionScreen` | Nom du groupe, membres, profil alimentaire commun, invitation par lien |
| `dietary-profile.png` / `preferences-access.png` | Filtres (Carte/Liste) + Profil | Chips Halal / Casher / Végétarien / Sans Gluten / Vegan |
| `registration.png` | `RegisterScreen` | Formulaire d'inscription + OTP |
| `paiement-commande.png` | `PlaceDetailScreen` (bouton Commander) | Flux de commande/à emporter depuis la fiche lieu |
| `profils-fusion-s.png` | Groupes (profils fusionnés) | Profil alimentaire commun du groupe |

## Notes

- Les images vivent dans `assets/mockups/` (et non plus dans `src/`) et sont
  importées via `require`/import de fichiers `.png` (voir `expo-env.d.ts`).
- Le signalement d'affluence rapporte désormais **+50 ⛁** au total
  (`POINTS_PER_VALIDATED_VISIT` 10 + `POINTS_PER_CROWD_REPORT` 40), comme sur la
  maquette « Arrival Gamification ».
