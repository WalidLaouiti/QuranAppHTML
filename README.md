# 📖 تطبيق القرآن الكريم

Application web de lecture et de recherche dans le Coran, hébergée sur GitHub Pages.

## Fonctionnalités

- 📚 **114 sourates** complètes avec index de navigation rapide
- 🔍 **Recherche** dans tout le texte du Coran avec mise en surbrillance
- 📊 **Comptage** de mots et de lettres sur la sélection (en temps réel)
- ✋ **Barre de sélection flottante** semi-transparente et déplaçable (étendre la sélection de N آيات / كلمات / حروف)
- 📴 **Fonctionne hors-ligne** (service worker + polices embarquées), installable comme application
- 🖋️ **Police Noto Kufi Arabic** pour un rendu optimal du texte coranique
- ↔️ Entièrement en **RTL** (arabe)

## Utilisation

### Navigation par sourate
Cliquer sur le nom d'une sourate dans l'index à droite pour y accéder directement.

### Comptage de mots/lettres
Sélectionner un passage du texte → les compteurs se mettent à jour instantanément dans la barre latérale et dans la barre supérieure.

### Barre de sélection flottante
Dès qu'un passage est sélectionné, une petite barre apparaît près de la sélection pour l'étendre de N آيات / كلمات / حروف vers l'avant (◄) ou vers l'arrière (►).

- Elle est **transparente à 50 %** pour laisser lire le texte en dessous, et redevient opaque au survol.
- Elle est **déplaçable** : la saisir par la poignée (⠿) ou par une zone vide et la glisser où l'on veut (souris ou doigt). Elle reste ensuite à cet endroit au lieu de suivre la sélection.
- **Double-clic** sur la barre → elle revient au placement automatique près de la sélection.

### Utilisation hors-ligne
À la première visite en ligne, l'application se met entièrement en cache (texte, polices, librairies). Elle reste ensuite consultable sans connexion, et peut être installée sur l'écran d'accueil (« Ajouter à l'écran d'accueil » / « Installer l'application »).

### Recherche
Saisir un mot ou une expression dans le champ de recherche → cliquer sur **ابحث** (ou appuyer sur Entrée) → toutes les occurrences sont mises en surbrillance en jaune.

## Déploiement

Le projet tient dans `index.html` (plus `lib/`, `sw.js`, `manifest.webmanifest` et `icons/`). Aucune installation requise.

Pour héberger sur GitHub Pages :
1. Pousser le fichier sur un dépôt GitHub
2. Aller dans `Settings → Pages → Source: main branch / root`
3. L'application est disponible à `https://<username>.github.io/<repo>/`

## Développement local

Ouvrir `index.html` directement dans un navigateur, ou lancer un serveur local :

```bash
# Python
python3 -m http.server 8080

# Node.js
npx serve .
```

Note : le service worker ne s'active que via `http(s)://` (donc pas en `file://`), et
il sert la page depuis son cache — après une modification, recharger avec
`Ctrl+Shift+R` ou vider le cache dans les outils de développement.

## Stack technique

- HTML5 / CSS3 / JavaScript Vanilla
- Polices embarquées en local dans `lib/fonts/` : [Noto Kufi Arabic](https://fonts.google.com/noto/specimen/Noto+Kufi+Arabic) + [Amiri](https://fonts.google.com/specimen/Amiri) (aucun appel à Google Fonts)
- jQuery Mobile 1.4.5 vendoré dans `lib/` (panel, collapsible, listview)
- Service worker (`sw.js`) + `manifest.webmanifest` pour le hors-ligne
- Aucune dépendance npm, aucun build
