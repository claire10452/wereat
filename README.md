# 🍔 Wereat

Plateforme de découverte de lieux de restauration avec **affluence en temps réel**, **navigation intégrée** et **fidélité universelle (Wereat Points)**.

Stack : **React Native (Expo) + TypeScript**, cartes **react-native-maps** (Google Maps SDK / Apple Maps), back-end **Supabase** (auth, realtime, géofencing) + **notifications push** (Expo / FCM). L'app fonctionne aussi en **mode démo hors-ligne** (données mock) si aucune clé Supabase n'est configurée.

## Identité visuelle

- Rouge `#E8332A` = actions clés · Orange `#FF7A1A` = accents & alertes live · Blanc = fonds
- Coins arrondis généreux, typographie bold, ombres douces, micro-animations, **mode sombre** (Profil > Réglages)
- Bottom tab bar : **Carte 🗺️ · Liste 📋 · Récompenses 🎁 · Profil 👤**

## Démarrage

```bash
npm install
npx expo start        # puis scanner le QR code (Expo Go)
```

Configuration (`.env` à la racine, voir `.env.example`) :

```bash
EXPO_PUBLIC_SUPABASE_URL=https://xxx.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=sb_publishable_...
EXPO_PUBLIC_GOOGLE_MAPS_API_KEY=...      # Android
EXPO_PUBLIC_OSRM_URL=https://router.project-osrm.org  # optionnel (itinéraires réels)
# Carte OpenStreetMap (tuiles) + Overpass pour les données lieux — sans clé, repli auto
EXPO_PUBLIC_OVERPASS_URL=https://overpass-api.de/api/interpreter
# API RapidAPI « Worldwide Restaurants » (optionnel, données restaurants mondiales)
# ⚠️ ne JAMAIS committer la vraie clé (elle reste dans le .env local)
EXPO_PUBLIC_RAPIDAPI_KEY=
EXPO_PUBLIC_RAPIDAPI_HOST=worldwide-restaurants.p.rapidapi.com
```

Sans ces variables, l'app tourne avec le **backend mock** intégré (OTP démo : `123456`, compte `lea.martin@example.com` / `wereat-demo`).

## Carte & données restaurants (OpenStreetMap + RapidAPI)

- **Carte interactive OpenStreetMap** : la `MapScreen` superpose les tuiles OSM
  (`https://tile.openstreetmap.org/{z}/{x}/{y}.png`, attribution © OpenStreetMap contributors).
- **Données restaurants** — chaîne de repli automatique dans `src/services/places.ts` :
  1. **Supabase** (`places` table) si configuré ;
  2. **RapidAPI Worldwide Restaurants** (`src/services/restaurantsApi.ts`) si `EXPO_PUBLIC_RAPIDAPI_KEY` est renseignée :
     ```bash
     curl --request GET \
       --url 'https://worldwide-restaurants.p.rapidapi.com/search?latitude=48.8566&longitude=2.3522&radius=2000&limit=30&language=fr&currency=EUR' \
       --header 'x-rapidapi-host: worldwide-restaurants.p.rapidapi.com' \
       --header 'x-rapidapi-key: $EXPO_PUBLIC_RAPIDAPI_KEY'
     ```
     (endpoints aussi disponibles : `/detail`, `/photos`, `/reviews`, `/typeahead`, `/currencies`, `/languages`) ;
  3. **OpenStreetMap / Overpass** (`src/services/osm.ts`) — restaurants, cafés, fast-food, boulangeries
     autour de la position (gratuit, sans clé) ;
  4. **Mock** intégré en dernier recours (démo hors-ligne).

  Les lieux OSM/RapidAPI ont des ids préfixés (`osm-…`, `rapid-…`) et leur fiche détail est
  rechargée en live via `fetchPlaceById`.

## Composition des produits & filtres enrichis (Open Food Facts)

L'app interroge **Open Food Facts** (`world.openfoodfacts.org`, API JSON publique, sans clé —
note : `/data` renvoie du HTML, la vraie API est `/api/v2/...`) :

```bash
# fiche produit par code-barres
curl -X GET "https://world.openfoodfacts.org/api/v2/product/3017620422003.json"
# recherche par nom
curl -X GET "https://world.openfoodfacts.org/cgi/search.pl?search_terms=nutella&search_simple=1&action=process&json=1&page_size=6"
# recherche par label (ex. halal)
curl -X GET "https://world.openfoodfacts.org/cgi/search.pl?tagtype_0=labels&tag_contains_0=contains&tag_0=halal&action=process&json=1&page_size=10"
```

- `src/services/openFoodFacts.ts` : `searchProducts()`, `getProductByBarcode()`,
  `searchProductsByLabel()` et `productToDietTags()` (labels OFF → tags Wereat :
  `en:halal`→Halal, `en:kosher`→Casher, `en:vegan`→Vegan, `en:vegetarian`→Végétarien,
  `en:gluten-free`/`en:no-gluten`→Sans gluten, `en:lactose-free`→Sans lactose,
  `en:peanut-free`→Sans arachides, `en:palm-oil-free`→Sans huile de palme).
- **Filtres enrichis** : 3 nouveaux chips dans Carte/Liste — 🥛 Sans lactose, 🥜 Sans arachides,
  🌴 Sans huile de palme (tags OSM `diet:lactose_free` / `diet:peanut_free` aussi lus).
- **Fiche lieu** : chaque plat a un bouton « ℹ️ infos produit » qui ouvre une modale Open Food
  Facts (résultats par nom, puis fiche : photo, marque, Nutri-Score, Eco-Score, allergènes,
  ingrédients, badges diététiques).

Vérification : `npm run typecheck`.

## Arborescence

```
wereat/
├── App.tsx                     # point d'entrée (NavigationContainer + providers)
├── index.js
├── app.json                    # config Expo (permissions, plugins maps/notifications)
├── database/
│   ├── schema.sql              # users(profiles), partners, places, visits,
│   │                           #   crowd_reports, points_ledger, rewards,
│   │                           #   redemptions, group_*, push_tokens + RPC
│   └── rls.sql                 # Row Level Security + policies + trigger profil
├── docs/
│   └── SCREENS.md              # arborescence complète des écrans
└── src/
    ├── theme/                  # couleurs (rouge/orange/blanc + sombre), radius, ombres, typo
    ├── types/                  # modèle de domaine (Place, Affluence, Visit, Reward…)
    ├── data/mock.ts            # données de démo (Paris) + récompenses + adresses
    ├── services/               # auth, places, routing, location, points, visits,
    │                           #   notifications, group, supabaseClient, mockBackend
    ├── store/                  # zustand : authStore, appStore (filtres, mode groupe…)
    ├── hooks/                  # useAffluence (realtime), useNearbyPlaces
    ├── components/             # Button, Chip, CrowdBadge, PlaceCard, BottomSheet…
    ├── navigation/             # RootNavigator, AuthNavigator, MainTabs, AppNavigator
    └── features/               # code organisé PAR FEATURE
        ├── auth/               # Splash, Login, Register, Otp, ForgotPassword
        ├── onboarding/         # LocationChoice (1er lancement), SearchAddress
        ├── map/                # Carte interactive (pins, filtres, solo/groupe)
        ├── list/               # Vue Liste (cards affluence/prix/distance)
        ├── place/              # Fiche lieu (carrousel, menu, promo, "Y aller")
        ├── navigation/         # Mode navigation plein écran style Waze
        ├── arrival/            # Pop-up d'arrivée + signalement d'affluence
        ├── group/              # Mode groupe (partage position + vote collectif)
        ├── rewards/            # Catalogue récompenses Wereat Points
        └── profile/            # Cagnotte, visites, historique, réglages
```

## Flux principaux

1. **Auth** : Splash → Connexion / Inscription (nom, prénoms, date de naissance, e-mail, téléphone, mot de passe) → OTP SMS/e-mail → session.
2. **1er lancement** : « Utiliser ma position actuelle » ou « Entrer une adresse précise » (autocomplétion).
3. **Carte** : épingles colorées par type, chips de filtres (Halal, Casher, Végétarien, Sans gluten, Vegan + types), toggle **Mode Solo / Mode Groupe**.
4. **Fiche lieu** : carrousel photos, menu, **affluence live** (badge vert/orange/rouge + jauge + temps d'attente estimé), bannière promo du partenaire, « Réserver une table », « Commander à emporter », **« Y aller »** (À pied 🚶 / Voiture 🚗 / Bus 🚌).
5. **Navigation** : plein écran, itinéraire tracé, indications **turn-by-turn vocales** (expo-speech) et visuelles, suivi GPS avec **recalcul en cas de détour** (> 35 m de l'itinéraire).
6. **Arrivée (geofencing < 60 m)** : pop-up « Ouff, enfin arrivé ! Alors c'est comment sur place ? » → Peu fréquenté / Modéré / Très fréquenté → alimente l'affluence temps réel et rapporte **+15 ⭐**.
7. **Wereat Points** : pot commun universel, cumulé à chaque visite validée chez n'importe quel partenaire, échangeable contre des récompenses partout.

## Base de données

Voir [`database/schema.sql`](database/schema.sql) et [`database/rls.sql`](database/rls.sql) : tables `profiles`, `partners`, `places`, `crowd_reports`, `visits`, `points_ledger`, `rewards`, `redemptions`, `group_sessions`, `group_locations`, `group_votes`, `push_tokens`, avec RPC atomiques `award_points` / `redeem_reward`, publication **realtime** sur `crowd_reports` et RLS par utilisateur.

## Accessibilité & offline

- Contrastes WCAG AA sur les badges d'affluence (couleur + libellé texte, jamais couleur seule)
- Tailles de texte système (Dynamic Type), zones tactiles ≥ 44 pt
- Caching : AsyncStorage (session), cache images RN, données mock hors-ligne ; rejouer `useNearbyPlaces().refresh()` à la reconnexion
