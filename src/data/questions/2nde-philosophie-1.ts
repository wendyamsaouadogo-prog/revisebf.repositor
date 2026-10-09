import type { BLecon } from "../banque";

const data: BLecon[] = [
  {
    titre: "La pensée et la réflexion",
    qcm: [
      ["Qui est considéré comme le père de la philosophie occidentale ?", ["Homère", "Socrate", "Napoléon", "Einstein"], 1],
      ["Qu'est-ce que l'étonnement philosophique ?", ["Une simple surprise", "Une remise en question de ce qui semble évident", "Une peur", "Un cri"], 1],
      ["Penser par soi-même, c'est...", ["Répéter ce que disent les autres", "Exercer son propre jugement critique", "Ne jamais écouter personne", "Dormir"], 1],
      ["Le mot 'Philosophie' signifie étymologiquement...", ["Amour de la richesse", "Amour de la sagesse", "Haine des hommes", "Science des astres"], 1],
      ["La réflexion est un retour de l'esprit sur...", ["Les autres uniquement", "Lui-même et ses propres pensées", "Le passé lointain", "Les objets physiques"], 1],
      ["Pour Socrate, la sagesse commence par la reconnaissance de...", ["Sa propre force", "Son ignorance ('Je sais que je ne sais rien')", "Sa richesse", "Son nom"], 1],
      ["Laquelle de ces attitudes est contraire à la pensée critique ?", ["Le doute", "Le dogmatisme (certitude non questionnée)", "L'analyse", "La curiosité"], 1],
      ["La maïeutique socratique est l'art de...", ["Faire accoucher les esprits", "Vaincre par la force", "Écrire des poèmes", "Calculer"], 0],
      ["Qu'est-ce qu'un préjugé ?", ["Une vérité prouvée", "Une opinion admise sans examen préalable", "Une loi scientifique", "Un rêve"], 1],
      ["Laquelle de ces facultés est essentielle à la pensée ?", ["La raison", "La force musculaire", "La digestion", "La vitesse"], 0],
      ["Pour Descartes, le doute est...", ["Une faiblesse", "Un outil pour atteindre la certitude", "Une maladie", "Inutile"], 1],
      ["Laquelle de ces questions est typiquement philosophique ?", ["Quelle heure est-il ?", "Qu'est-ce que la justice ?", "Combien coûte ce pain ?", "Où est la poste ?"], 1],
      ["Le philosophe est celui qui...", ["Possède toute la vérité", "Cherche la vérité sans prétendre la posséder totalement", "Refuse de réfléchir", "Vit dans le luxe"], 1],
      ["La pensée discursive procède par...", ["Sauts d'humeur", "Étapes et raisonnements successifs", "Intuitions mystiques", "Hasard"], 1],
      ["L'esprit critique sert à...", ["Se moquer des gens", "Distinguer le vrai du faux", "Tout accepter", "Ne rien faire"], 1],
      ["Quelle est la devise des Lumières selon Kant ?", ["'Obéis !'", "'Sapere aude' (Ose savoir / pense par toi-même)", "'Travaille !'", "'Sois riche !'"], 1],
      ["Laquelle de ces activités n'est pas de la réflexion ?", ["Analyser un problème", "Méditer sur ses actes", "Réagir par instinct pur", "Comparer des idées"], 2],
      ["Le dialogue philosophique nécessite...", ["La violence", "L'écoute et l'échange d'arguments", "Le silence total", "La colère"], 1],
      ["Laquelle de ces sciences est née de la philosophie ?", ["La physique", "La biologie", "La psychologie", "Toutes ces réponses"], 3],
      ["Penser, c'est...", ["Uniquement rêver", "Une activité de l'esprit qui ordonne les idées", "Uniquement parler", "Se taire"], 1]
    ],
    vf: [
      ["Socrate passait son temps à discuter sur la place publique (l'Agora).", true],
      ["La philosophie demande de renoncer à tout questionnement.", false],
      ["L'étonnement est le point de départ de la philosophie selon Aristote.", true],
      ["Un préjugé est une idée que l'on a vérifiée par soi-même.", false],
      ["La réflexion permet de prendre de la distance par rapport aux émotions.", true],
      ["Tous les hommes pensent naturellement de manière critique sans effort.", false],
      ["Le doute méthodique de Descartes consiste à douter de tout une fois dans sa vie.", true],
      ["La philosophie ne sert à rien dans la vie pratique.", false],
      ["La raison est la faculté qui nous permet de distinguer le vrai du faux.", true],
      ["La philosophie est réservée aux personnes âgées.", false]
    ]
  },
  {
    titre: "L'opinion et la connaissance",
    qcm: [
      ["Chez les Grecs, comment appelle-t-on l'opinion commune ?", ["L'épistémè", "La doxa", "Le logos", "L'eidos"], 1],
      ["Quelle allégorie de Platon illustre le passage de l'opinion à la connaissance ?", ["L'allégorie de la caverne", "L'allégorie du navire", "L'allégorie du soleil", "L'allégorie du char"], 0],
      ["La connaissance scientifique se distingue de l'opinion car elle est...", ["Plus ancienne", "Prouvée, démontrée et universelle", "Plus courte", "Secrète"], 1],
      ["Pour Platon, l'opinion est située entre...", ["Le bien et le mal", "L'ignorance totale et la connaissance vraie", "La vie et la mort", "Le jour et la nuit"], 1],
      ["Laquelle de ces caractéristiques appartient à l'opinion ?", ["La rigueur", "Le caractère subjectif et changeant", "La preuve mathématique", "L'universalité"], 1],
      ["L'épistémologie est la science qui étudie...", ["Les insectes", "La connaissance et les sciences", "Les étoiles", "Les langues"], 1],
      ["Qu'est-ce qu'une vérité de fait ?", ["Une vérité mathématique", "Une vérité constatée par l'observation", "Une illusion", "Un mensonge"], 1],
      ["Une croyance est...", ["Toujours une connaissance", "Une adhésion de l'esprit sans preuve complète", "Une erreur obligatoire", "Une certitude absolue"], 1],
      ["Laquelle de ces sources de connaissance est privilégiée par les rationalistes ?", ["Les sens", "La raison", "Le hasard", "La rumeur"], 1],
      ["L'objectivité consiste à...", ["Suivre ses sentiments", "Considérer les faits indépendamment de ses préférences personnelles", "Cacher la vérité", "Parler fort"], 1],
      ["L'opinion peut être vraie par hasard, on l'appelle alors...", ["L'opinion droite (orthos doxa)", "La science infuse", "La magie", "Le génie"], 0],
      ["La démonstration est un raisonnement qui...", ["Utilise la force", "Établit la vérité d'une conclusion à partir de prémisses vraies", "Est purement imaginaire", "Est toujours faux"], 1],
      ["Laquelle de ces propositions est une opinion ?", ["La Terre tourne autour du Soleil", "2+2=4", "Le bleu est la plus belle couleur", "L'eau bout à 100°C"], 2],
      ["La connaissance sensible passe par...", ["Les livres", "Les cinq sens", "La réflexion pure", "Le rêve"], 1],
      ["Le scepticisme affirme que...", ["Tout est vrai", "On ne peut rien connaître avec certitude", "La science est parfaite", "Dieu nous parle"], 1],
      ["L'évidence est ce qui s'impose à l'esprit comme...", ["Faux", "Indubitable et clair", "Obscur", "Lointain"], 1],
      ["Le dogmatisme refuse...", ["La discussion", "La remise en question de ses certitudes", "La vérité", "Les livres"], 1],
      ["Laquelle de ces étapes est nécessaire à la connaissance ?", ["L'observation", "L'analyse", "La vérification", "Toutes ces réponses"], 3],
      ["L'ignorance consciente est...", ["Une bêtise", "Le début de la recherche (savoir qu'on ne sait pas)", "Une fin en soi", "Un crime"], 1],
      ["La science cherche des lois...", ["Particulières", "Générales et nécessaires", "Magiques", "Changeantes"], 1]
    ],
    vf: [
      ["Dans l'allégorie de la caverne, les prisonniers voient la réalité.", false],
      ["L'opinion est souvent influencée par les passions et les préjugés.", true],
      ["Une vérité scientifique est définitive et ne change jamais.", false],
      ["La doxa est méprisée par Platon car elle nous maintient dans l'illusion.", true],
      ["Connaître, c'est comprendre les causes des phénomènes.", true],
      ["L'intuition est une forme de connaissance immédiate.", true],
      ["L'expérience sensible suffit toujours pour établir une loi scientifique.", false],
      ["Le doute est l'ennemi de la connaissance scientifique.", false],
      ["La connaissance libère l'homme de la superstition.", true],
      ["L'opinion publique a toujours raison.", false]
    ]
  },
  {
    titre: "La logique",
    qcm: [
      ["Qui est le fondateur de la logique formelle ?", ["Platon", "Aristote", "Euclide", "Newton"], 1],
      ["Qu'est-ce qu'un syllogisme ?", ["Un poème", "Un raisonnement en trois propositions", "Une erreur de langage", "Un outil agricole"], 1],
      ["Le principe d'identité s'énonce...", ["A est B", "A est A", "A n'est pas A", "A est C"], 1],
      ["Laquelle de ces propositions est le début d'un syllogisme célèbre ?", ["Tous les hommes sont mortels", "Le ciel est bleu", "Je pense donc je suis", "La vie est belle"], 0],
      ["Un raisonnement valide est un raisonnement dont...", ["La conclusion plaît à tout le monde", "La forme respecte les règles de la logique", "Les mots sont compliqués", "L'auteur est célèbre"], 1],
      ["Qu'est-ce qu'un sophisme ?", ["Une vérité cachée", "Un faux raisonnement fait pour tromper", "Un poème grec", "Une loi physique"], 1],
      ["Le principe du tiers exclu affirme qu'une proposition est...", ["Soit vraie, soit fausse, il n'y a pas de milieu", "Toujours vraie", "Toujours fausse", "Indéterminée"], 0],
      ["Laquelle de ces formes est une déduction ?", ["Passer du particulier au général", "Passer du général au particulier", "Deviner", "Rêver"], 1],
      ["La logique étudie...", ["Le contenu des pensées", "La forme et la validité des raisonnements", "Les sentiments", "La cuisine"], 1],
      ["Une contradiction, c'est affirmer en même temps...", ["Deux choses identiques", "Une chose et son contraire", "Deux vérités", "Rien du tout"], 1],
      ["Le terme 'Logos' signifie...", ["La parole et la raison", "Le feu", "La terre", "L'eau"], 0],
      ["Un paradoxe est une proposition qui...", ["Est évidente", "Défie le sens commun ou contient une contradiction apparente", "Est toujours simple", "Est une loi"], 1],
      ["Laquelle de ces erreurs est un 'non-sens' ?", ["Une faute d'orthographe", "Une phrase qui n'a aucune signification logique", "Un mensonge", "Un cri"], 1],
      ["La logique mathématique utilise des...", ["Symboles et variables", "Couleurs", "Musiques", "Odeurs"], 0],
      ["La prémisse est...", ["La conclusion", "Une proposition servant de point de départ au raisonnement", "Une erreur", "La fin d'un livre"], 1],
      ["Laquelle de ces affirmations est vraie ?", ["La vérité dépend de la validité logique", "Un raisonnement peut être logiquement valide mais faux dans les faits", "La logique est inutile", "La logique est une opinion"], 1],
      ["L'induction est un raisonnement qui...", ["Part de faits particuliers pour aller vers une loi générale", "Ne sert à rien", "Est infaillible", "Est purement mental"], 0],
      ["Laquelle de ces figures est un syllogisme ?", ["Si A alors B, or A donc B", "Tous les chats sont des félins, or Minou est un chat, donc Minou est un félin", "A=A", "Le soleil brille"], 1],
      ["La cohérence est...", ["L'absence de contradiction interne", "Le fait de crier fort", "Le changement d'avis fréquent", "La force"], 0],
      ["La logique formelle ne s'occupe pas de la...", ["Vérité matérielle (des faits)", "Forme des phrases", "Validité", "Raison"], 0]
    ],
    vf: [
      ["Un syllogisme possède toujours deux prémisses et une conclusion.", true],
      ["Aristote a écrit l''Organon', son œuvre sur la logique.", true],
      ["Le principe de non-contradiction permet de dire une chose et son contraire.", false],
      ["Un raisonnement peut être formellement correct mais faux si les prémisses sont fausses.", true],
      ["La logique est la base de l'informatique moderne.", true],
      ["La déduction est le contraire de l'induction.", true],
      ["Un sophisme est un raisonnement honnête.", false],
      ["'Tous les hommes sont des oiseaux, or Socrate est un homme, donc Socrate est un oiseau' est un raisonnement valide formellement.", true],
      ["La logique n'a aucun lien avec la philosophie.", false],
      ["La validité concerne la forme, la vérité concerne le contenu.", true]
    ]
  },
  {
    titre: "L'homme et l'animal",
    qcm: [
      ["Pour Aristote, l'homme est un 'animal...'", ["Sauvage", "Politique (doué de logos)", "Solitaire", "Triste"], 1],
      ["Quelle théorie de Descartes compare l'animal à une horloge ?", ["L'animal-machine", "L'animal-dieu", "L'animal-homme", "L'animal-esprit"], 0],
      ["Quelle faculté distingue essentiellement l'homme de l'animal selon la tradition ?", ["La force", "La raison et le langage articulé", "La vue", "L'odorat"], 1],
      ["Pour Rousseau, l'homme se distingue par sa...", ["Beauté", "Perfectibilité (capacité à progresser)", "Lenteur", "Mémoire"], 1],
      ["L'instinct animal est généralement considéré comme...", ["Inné et fixe", "Appris à l'école", "Changeant chaque jour", "Libre"], 0],
      ["Laquelle de ces activités est propre à l'homme (le 'propre de l'homme') ?", ["Manger", "Rire (selon Rabelais) / Faire de l'art / Créer des lois", "Dormir", "Se reproduire"], 1],
      ["Le spécisme est la discrimination fondée sur...", ["La richesse", "L'espèce", "La couleur", "L'âge"], 1],
      ["Pour les stoïciens, les animaux n'ont pas de...", ["Corps", "Raison (logos)", "Douleur", "Mouvement"], 1],
      ["L'éthologie est la science qui étudie...", ["Les roches", "Le comportement animal", "Les langues", "L'espace"], 1],
      ["Selon Bergson, l'intelligence humaine se distingue de l'instinct par...", ["La force", "La fabrication d'outils et la conscience", "La taille", "Le sommeil"], 1],
      ["Laquelle de ces caractéristiques est commune à l'homme et à l'animal ?", ["La culture", "La sensibilité (capacité de souffrir)", "La religion", "Le droit"], 1],
      ["L'anthropomorphisme consiste à...", ["Étudier les hommes", "Attribuer des caractéristiques humaines aux animaux ou aux objets", "Tuer des animaux", "Vivre en forêt"], 1],
      ["Pour Kant, l'animal n'est pas une personne car il n'est pas...", ["Un être vivant", "Un sujet moral et raisonnable", "Grand", "Rapide"], 1],
      ["Laquelle de ces affirmations sur le langage animal est vraie ?", ["C'est un langage articulé identique au nôtre", "C'est un système de signaux liés à des besoins immédiats", "Il n'existe pas", "C'est une poésie complexe"], 1],
      ["Le darwinisme montre que l'homme...", ["Est une création séparée", "A une origine commune avec les autres espèces", "Est supérieur par nature divine", "Est né sur Mars"], 1],
      ["Laquelle de ces notions désigne l'ensemble des mœurs et techniques humaines ?", ["La nature", "La culture", "L'instinct", "La biologie"], 1],
      ["Pour Montaigne, nous sous-estimons souvent...", ["La méchanceté animale", "L'intelligence et la communication des animaux", "La force humaine", "Les plantes"], 1],
      ["Laquelle de ces questions est au cœur des débats actuels sur l'animal ?", ["Leur couleur", "Leur statut juridique et leurs droits", "Leur poids", "Leur vitesse"], 1],
      ["L'homme est capable de nier ses instincts par...", ["La culture et la morale", "La nourriture", "Le sommeil", "Le hasard"], 0],
      ["L'animal vit dans un temps qui est surtout...", ["Le futur lointain", "Le présent immédiat", "Le passé nostalgique", "L'éternité"], 1]
    ],
    vf: [
      ["Descartes pense que les animaux ont une âme immortelle.", false],
      ["L'homme est un être bio-culturel.", true],
      ["La perfectibilité chez Rousseau peut aussi conduire au malheur.", true],
      ["Les animaux n'ont absolument aucune forme de communication.", false],
      ["L'éthique animale s'interroge sur nos devoirs envers les bêtes.", true],
      ["Aristote classe l'homme dans le règne animal tout en soulignant sa différence.", true],
      ["La culture est transmise génétiquement.", false],
      ["Certains animaux supérieurs manifestent des formes de conscience.", true],
      ["Pour les utilitaristes (comme Singer), la souffrance animale doit être prise en compte.", true],
      ["L'homme est le seul animal capable de transformer radicalement son milieu.", true]
    ]
  }
];

export default data;
