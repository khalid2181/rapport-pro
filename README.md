# RAPPORT PRO – version Android (application web installable, sans PC)

Tout fonctionne dans le navigateur du téléphone : projets, images et paramètres sont enregistrés sur l'appareil (IndexedDB). Word et PDF sont créés sur le téléphone. Seule la rédaction IA a besoin d'Internet.

## Mise en ligne gratuite (une seule fois, depuis un PC ou le navigateur du téléphone)
1. Créez un dépôt GitHub (ex. `rapport-pro`), envoyez tous les fichiers de ce dossier à la racine.
2. Settings → Pages → Branch `main` / dossier `/ (root)` → Save.
3. Ouvrez `https://VOTRE-NOM.github.io/rapport-pro/` dans **Chrome Android**.
4. Menu ⋮ → **Ajouter à l'écran d'accueil / Installer l'application**.
Après la première ouverture avec Internet, l'application fonctionne hors ligne.

## IA
Paramètres → fournisseur, clé API, autorisation → Tester. La clé reste sur le téléphone et n'est envoyée qu'au fournisseur choisi.

## Différences avec la version PC
- Pas d'analyse IA de documents de la bibliothèque.
- Sommaire Word : acceptez la mise à jour des champs à l'ouverture. Sommaire PDF limité aux ~34 premiers titres.
- Texte arabe : à mettre en forme dans le fichier Word, pas dans le PDF.
- Sauvegardez vos exports : effacer les données du navigateur supprime les projets.
