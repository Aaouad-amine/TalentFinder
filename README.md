# TalentFinder · Mohamed Bourki · IRISI 2

## Démarrer
1. Décompresser le ZIP et ouvrir le dossier TalentFinder dans Visual Studio Code.
2. Avec l’extension Live Server, clic droit sur index.html puis « Open with Live Server ».
3. Conserver la même adresse et le même port pour retrouver les ajouts et les favoris.

Aucun backend, npm ou serveur de base de données à installer. Le double-clic sur index.html permet un aperçu. Selon le navigateur, les fichiers locaux peuvent limiter le stockage partagé et le chargement du lecteur PDF. Live Server fournit une origine HTTP commune.

## Démonstration
- Rechercher Java puis Java, Spring Boot. Huit CV correspondent au moins partiellement à cette deuxième demande. Consulter la deuxième page pour voir tous les profils.
- Essayer Casablanca et 5 ans minimum. Ouvrir une fiche, cliquer sur le marque-page, puis recharger et consulter Favoris.
- Ajouter manuellement un CV avec les informations de tests/CV_fictif.txt. Le nouveau profil doit apparaître dans Candidats puis dans les résultats Java.
- Pour tester l’IA, ouvrir Candidats > Importer un CV, choisir tests/CV_fictif.pdf ou coller le texte fictif. Vérifier le texte extrait, saisir une clé Gemini personnelle temporaire et lancer l’analyse. Relire puis enregistrer.
- Pour le bonus, ouvrir Recherche > Recherche en langage naturel. Exemple de demande « Java et Spring Boot à Casablanca avec 5 ans minimum ». Gemini extrait les critères, puis le navigateur applique le classement explicable habituel.
- Consulter le tableau de bord. Pour retrouver la base initiale, effacer les entrées tf.added et tf.favorites du stockage local du site de démonstration. Cela supprime tous les ajouts et favoris locaux.

## Organisation
- data/cvs.json est la source principale sous HTTP. data/offline.js est une copie intégrée pour le lancement direct. En cas de modification du JSON, recopier son contenu après window.offlineCVs = dans offline.js.
- js/app.js gère les composants partagés, js/storage.js le stockage, js/matching.js les termes et le score. Les autres scripts portent le nom de leur page. js/ai.js gère PDF.js et les requêtes Gemini.
- assets/vendor contient des copies locales des distributions jsDelivr de Bootstrap 5.3.8, Chart.js 4.4.7, PDF.js 3.11.174, Lucide 0.468.0 et Manrope via Fontsource. Les portraits illustratifs viennent de i.pravatar.cc et ne représentent pas les identités fictives affichées.

## Limites
Projet pédagogique réservé aux CV fictifs. Le score ne constitue pas une évaluation du candidat. Aucun secret intégré. Une clé saisie dans une application front-end reste visible dans les outils réseau du navigateur. Utiliser une clé de démonstration restreinte. Seules les fonctions Gemini demandent une connexion et une clé. Aucun OCR. La recherche reste disponible sans IA.
