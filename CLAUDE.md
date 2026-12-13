# تطبيق القرآن الكريم — Quran App

## Vue d'ensemble

Application web de lecture et de recherche dans le Coran.
Hébergée sur **GitHub Pages** — pas de build, pas de bundler, pas de dépendances npm.
Tout le CSS et le JS de l'application restent dans `index.html` (single-file) ; seules les
librairies et polices tierces vendorées (jQuery Mobile, Noto Kufi/Amiri) vivent dans `lib/`.
L'application est **entièrement hors-ligne** : aucune requête réseau une fois chargée.

## Fichiers du projet

```
QuranAppHTML/
├── index.html                          ← L'application complète (CSS + JS inline, source unique de vérité)
├── sw.js                               ← Service worker (cache hors-ligne)
├── manifest.webmanifest                ← Manifest PWA (installable, RTL, thème vert)
├── icons/                              ← icon-192.png / icon-512.png (générées : « قرآن » doré sur vert)
├── lib/
│   ├── jquery-mobile-1.4.5/            ← jQuery + jQuery Mobile vendorés (panel, collapsible, listview)
│   │   ├── jquery-1.11.1.min.js
│   │   ├── jquery.mobile-1.4.5.min.js
│   │   └── jquery.mobile-1.4.5.min.css
│   └── fonts/                          ← Polices vendorées (11 woff2) + fonts.css (@font-face)
├── CLAUDE.md                           ← Ce fichier
├── README.md                           ← Documentation utilisateur
├── QuranApp.code-workspace
└── .claude/
    └── settings.json                   ← Permissions Claude Code
```

## Architecture technique

- **HTML quasi single-file** : tout le CSS et le JS applicatif sont dans `index.html` ; `lib/` ne contient que du tiers vendoré (jQuery Mobile, polices — pas de npm/CDN)
- **jQuery Mobile 1.4.5** utilisé uniquement pour 3 widgets, initialisés manuellement en JS (`autoInitializePage = false`, pas de système de "pages"/hash de jQM — nos ancres `#surah-N` restent gérées par le navigateur) :
  - `#sidebar` → **panel** overlay (`data-display="overlay" data-position="right"`), actif seulement en mobile (≤768px) ; le bureau garde un sidebar fixe classique
  - `#surah-collapsible` et `#results-collapsible` → **collapsible** (icônes `carat-d`/`carat-u`)
  - `#index-container` → **listview** (`data-inset="false"`), stylé pour ressembler à de simples liens (pas de chevrons, pas de bordures jQM)
- **Polices** : `Noto Kufi Arabic` (texte du Coran) + `Amiri` (noms de sourates), **vendorées** dans `lib/fonts/` (11 woff2 + `fonts.css` avec les `@font-face` et leurs `unicode-range`). Ne pas revenir à `fonts.googleapis.com` : ça casserait le hors-ligne. Le CSS `@font-face` est le seul CSS hors de `index.html` (c'est du tiers généré, il vit avec les fichiers de polices)
- **Direction** : RTL (droite à gauche) pour tout le contenu arabe
- **Données** : Le texte intégral du Coran (6236 ayats, 114 sourates) est directement dans le HTML, numéroté **globalement** de 1 à 6236 dans la source (`﴿N﴾`). `renderVerseLayout()` garde ce numéro global dans l'`id` du verset (`#aya-N`, ancres, recherche, `goToAya()`) mais **réaffiche** une numérotation locale repartant de 1 dans chaque sourate. Ne jamais déduire un numéro global du texte affiché : il est local
- **Hors-ligne (`sw.js`)** : service worker enregistré en fin de script (échec silencieux en `file://`). Réseau d'abord pour le document HTML (pour récupérer la dernière version publiée), cache d'abord pour libs/polices/icônes. Toute nouvelle ressource statique doit être ajoutée à `ASSETS` dans `sw.js` ; changer `CACHE_NAME` purge l'ancien cache

## Thème

Palette claire "verdure" définie via variables CSS (`:root` dans `index.html`) :
`--bg-page`, `--bg-sidebar`, `--green-deep`, `--green-medium`, `--green-medium-2`, `--gold`, etc.
Toujours utiliser ces variables plutôt que des couleurs en dur pour rester cohérent.

## Structure du HTML (sidebar)

```
#app
├── #sidebar-toggle (☰, mobile uniquement)
├── #sidebar (panel jQuery Mobile sur mobile, fixe sur desktop)
│   ├── #sidebar-header — titre
│   ├── .display-group "عرض الآيات" — radios continu/séquentiel
│   ├── .display-group#select-row "تحديد النص" — outil d'extension de sélection
│   │   ├── #select-count (stepper) + radios name="select-unit"
│   │   └── #select-before-btn / #select-after-btn
│   ├── .display-group#search-row "بحث"
│   │   ├── #search-box / #search-btn
│   │   ├── #search-count
│   │   └── #results-collapsible (collapsible, auto-ouvert si résultats)
│   │       └── #search-results (table des versets trouvés, cliquable)
│   └── #surah-collapsible (collapsible, replié par défaut, DERNIER enfant : collé en bas du panneau,
│       │                   la liste s'ouvre vers le haut — à portée du pouce sur téléphone)
│       └── #index-container (ul, listview) — 114 × .idx-item
└── #main-content
    ├── #page-title
    ├── #selection-bar — badges .sel-badge (#words2 / #lettres2)
    └── #quran-content → .surah × 114 → .surah-header + .surah-text (.aya × 6236, id="aya-N")

#select-toolbar (hors #app, position: fixed) — barre flottante de sélection
├── .ft-handle (poignée de déplacement ⠿)
├── .ft-count-row → #ft-select-count (stepper)
├── .ft-unit-row → radios name="ft-select-unit" (آيات / كلمات / حروف)
└── .ft-btn-row → boutons ► / ◄ (extendSelection)
```

## Fonctionnalités actuelles

- **Comptage en temps réel** : sélectionner du texte → `selectionchange` → mise à jour des badges `#words2`/`#lettres2` (sans espaces, chiffres, ni signes ﴿﴾ ـ)
- **Recherche** : bouton "ابحث" ou Entrée → highlight `.highlight` (jaune) dans le texte + liste de résultats cliquable (sourate, n° de verset local, début du verset) dans `#results-collapsible`
- **Navigation depuis un résultat** : `goToAya()` scrolle vers l'aya (`#aya-N`) et la surligne (`.aya-active`) jusqu'au prochain clic
- **Index des sourates** : collapsible + listview placé en bas du sidebar (`margin-top: auto` + `position: sticky; bottom: 0` + `flex-direction: column-reverse` : titre toujours en bas, liste qui s'ouvre vers le haut, icônes `carat-u`/`carat-d` inversées), scroll smooth + surlignage de la sourate active (IntersectionObserver)
- **Panel mobile** : ouverture par le bouton ☰, ou par swipe du bord droit vers la gauche (détection tactile maison, jQM ne gère que le swipe pour *fermer*)
- **Extension de sélection** : `extendSelection()` étend la sélection de N آيات/كلمات/حروف vers l'avant ou l'arrière, depuis le sidebar (`#select-row`) ou la barre flottante (`#select-toolbar`) ; la sélection courante est conservée dans `savedSelectionRange` car focaliser un contrôle la fait perdre au navigateur
- **Barre flottante déplaçable** : toujours **entièrement opaque** (`opacity: 1` dans tous les états), glissable à la souris comme au doigt (Pointer Events + `setPointerCapture`) via `initSelectToolbarDrag()`. Trois modes de placement, portés par `toolbarPositionMode` : `'center'` (premier affichage, barre centrée dans la fenêtre), `'custom'` (position déposée à la main, conservée dans `toolbarPos` ; seul un recadrage écran s'applique) et `'selection'` (placement automatique près de la sélection, activé par un double-clic sur une zone de la barre hors champs/boutons)
- **Hors-ligne / PWA** : tout est mis en cache à la première visite, l'app se recharge et fonctionne sans réseau (recherche, comptage, index compris) ; installable via `manifest.webmanifest`

## Conventions de code

- **CSS** : variables du thème dans `:root`, pas de couleurs en dur pour les nouveaux éléments
- **JS** : fonctions globales simples (`doSearch()`, `scrollToSurah()`, `updateCount()`, `goToAya()`), pas de modules
- **Nommage** : IDs en kebab-case, classes en BEM simplifié
- **RTL** : `direction: rtl` sur tous les conteneurs de texte arabe
- **jQuery Mobile** : ne jamais laisser `autoInitializePage` à `true` ni activer `hashListeningEnabled`/`pushStateEnabled` — ça casserait la navigation par ancre `#surah-N`. Toujours enhancer les widgets manuellement (`.panel()`, `.collapsible()`, `.listview()`)
- **Aucune ressource externe** : tout doit être servi depuis le dépôt (pas de CDN, pas de Google Fonts), sinon le mode hors-ligne casse

## Ce qu'il ne faut PAS faire

- Ne pas extraire le texte du Coran dans un fichier séparé (JSON, JS) — le texte reste dans `index.html`
- Ne pas ajouter d'autre framework/bundler que jQuery Mobile (déjà vendoré pour le panel/collapsible/listview mobile)
- Ne pas modifier le texte coranique lui-même
- Ne pas utiliser `innerHTML` pour injecter du texte utilisateur (risque XSS dans la recherche)
- Ne pas réactiver le système de pages/hash de jQuery Mobile
- Ne pas ajouter de ressource distante (CDN, Google Fonts) ni oublier d'ajouter un nouveau fichier statique à `ASSETS` de `sw.js`

## Améliorations possibles

- Navigation ayat par ayat (précédent/suivant)
- Mode nuit (dark theme toggle)
- Taille de police ajustable
- Recherche avec navigation entre résultats (flèches suivant/précédent)
- Partage d'un ayat (copier lien avec ancre `#aya-N`)
- Mémoriser la position de la barre flottante (localStorage) entre deux sessions
- Indicateur visuel « hors-ligne » / mise à jour disponible (le service worker prend la nouvelle version au rechargement suivant)
