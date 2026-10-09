// GÉNÉRÉ par tools/build_banque.py à partir de banque_questions_HG_SVT_6e-Terminale.json
// Uniquement les questions valides (filtre anti-remplissage). Ne pas éditer à la main.
export type BQ = [string, string[], number];
export type BV = [string, boolean];
export type BLecon = { titre: string; qcm?: BQ[]; vf?: BV[] };
export const BANQUE: Record<string, Record<string, BLecon[]>> = {
  "6e": {
    "histoire-geographie": [
      { titre: "Définition et sources de l’histoire", vf: [["L’histoire étudie les sociétés humaines dans le temps.", true], ["Les sources orales sont transmises par la parole.", true]] },
      { titre: "Le temps historique", vf: [["La chronologie permet de situer les événements dans le temps.", true], ["La frise chronologique représente les événements dans leur ordre temporel.", true]] },
      { titre: "Le paléolithique au Burkina Faso et en Afrique", vf: [["Le Paléolithique correspond à l’ancienne période de la Préhistoire.", true], ["La pierre taillée est caractéristique du Paléolithique.", true]] },
      { titre: "Le néolithique au Burkina Faso et en Afrique", vf: [["Le Néolithique est marqué par la généralisation de la pierre polie.", true], ["La sédentarisation accompagne le développement de l’agriculture.", true]] },
      { titre: "La métallurgie ancienne au Burkina Faso et en Afrique", vf: [["La métallurgie est la transformation des minerais en métaux.", true], ["La métallurgie a favorisé la fabrication d’outils et d’armes.", true]] },
      { titre: "L’Egypte antique : présentation et évolution historique", vf: [["L’Égypte antique s’est développée autour du Nil.", true], ["Les pyramides sont des monuments funéraires majeurs de l’Égypte antique.", true]] },
      { titre: "La civilisation égyptienne : la société, l’organisation sociale et l’organisation politique", vf: [["La société égyptienne était hiérarchisée.", true], ["Les scribes avaient un rôle important dans l’administration.", true]] },
      { titre: "Le christianisme", vf: [["Le christianisme est né au Proche-Orient au Ier siècle.", true], ["La Bible est le texte sacré du christianisme.", true]] },
      { titre: "La géographie : définition, objet et utilité", vf: [["La géographie étudie l’espace et les relations entre les sociétés et leur milieu.", true], ["Les cartes sont des outils importants du géographe.", true]] },
      { titre: "Les domaines et branches de la géographie", vf: [["La géographie physique étudie notamment les reliefs, climats et eaux.", true], ["La géographie économique s’intéresse aux activités économiques dans l’espace.", true]] },
      { titre: "Les types de reliefs et de sols du Burkina Faso", vf: [["Le relief du Burkina Faso est globalement peu élevé.", true], ["Les sols varient selon les régions et les conditions naturelles.", true]] },
      { titre: "Les zones climatiques du Burkina Faso", vf: [["Le Burkina Faso connaît un climat tropical à saison sèche et saison pluvieuse.", true], ["La saison des pluies est plus longue au sud qu’au nord.", true]] },
      { titre: "Les types de végétation du Burkina Faso", vf: [["La végétation varie notamment selon les précipitations.", true], ["La végétation est généralement plus dense dans les zones plus arrosées.", true]] },
      { titre: "Les cours d’eau du Burkina Faso", vf: [["Les cours d’eau du Burkina Faso appartiennent principalement aux bassins de la Volta, du Niger et de la Comoé.", true], ["Les cours d’eau sont importants pour l’agriculture et l’élevage.", true]] },
      { titre: "La Terre : forme et dimensions", vf: [["La Terre a une forme proche de celle d’une sphère légèrement aplatie aux pôles.", true], ["Le rayon terrestre est d’environ 6 371 km.", true]] },
      { titre: "Orientation et localisation d’un point à la surface de la terre", vf: [["Les points cardinaux sont nord, sud, est et ouest.", true], ["La longitude mesure la position d’un point par rapport au méridien origine.", true]] },
      { titre: "Les mouvements de la terre (rotation, révolution et leurs conséquences géographiques)", vf: [["La rotation est le mouvement de la Terre sur elle-même.", true], ["La révolution est le mouvement de la Terre autour du Soleil.", true]] },
    ],
    "svt": [
      { titre: "Définition et description de l’appareil végétatif", vf: [["L’appareil végétatif comprend principalement la racine, la tige et les feuilles.", true], ["La racine est généralement située dans le sol.", true]] },
      { titre: "Les racines", vf: [["La racine fixe la plante au sol.", true], ["Les poils absorbants augmentent la surface d’absorption.", true]] },
      { titre: "Les tiges", vf: [["La tige porte généralement les feuilles et les organes reproducteurs aériens.", true], ["Elle peut assurer le transport de la sève.", true]] },
      { titre: "Les feuilles : description de la feuille", vf: [["Une feuille comprend généralement un limbe et un pétiole.", true], ["Les nervures parcourent le limbe.", true]] },
      { titre: "Les feuilles : les différents types de feuilles", vf: [["Les feuilles peuvent être simples ou composées.", true], ["Une feuille composée possède plusieurs folioles.", true]] },
      { titre: "Organisation de la fleur : les organes protecteurs", vf: [["Le calice est constitué des sépales.", true], ["Les sépales et les pétales font partie des organes protecteurs de la fleur.", true]] },
      { titre: "Organisation de la fleur : les organes reproducteurs", vf: [["Les étamines constituent l’appareil reproducteur mâle de la fleur.", true], ["Le pollen est produit par les étamines.", true]] },
      { titre: "Les différents types de fleurs", vf: [["Les fleurs peuvent être classées selon plusieurs critères.", true], ["La diversité des fleurs est liée à leur organisation et à leur mode de reproduction.", true]] },
      { titre: "Le fruit : description du fruit", vf: [["Le fruit se forme généralement après la fécondation de la fleur.", true], ["Le péricarpe correspond à la partie du fruit issue de la paroi de l’ovaire.", true]] },
      { titre: "Les différents types de fruits : les fruits secs", vf: [["Les fruits secs ont un péricarpe généralement peu charnu à maturité.", true], ["Les fruits secs peuvent être déhiscents ou indéhiscents.", true]] },
      { titre: "Les différents types de fruits : les fruits charnus", vf: [["Les fruits charnus possèdent une partie généralement juteuse à maturité.", true], ["La mangue est un fruit charnu.", true]] },
      { titre: "Description et différents types de graines", vf: [["La graine contient notamment un embryon.", true], ["La graine peut donner naissance à une nouvelle plante lors de la germination.", true]] },
    ],
  },
  "5e": {
    "histoire-geographie": [
      { titre: "Naissance et fondements de l’islam", vf: [["L’islam naît au VIIe siècle en Arabie et se diffuse ensuite dans plusieurs régions d’Afrique.", true]] },
      { titre: "L’empire du Ghana", vf: [["L’empire du Ghana est un ancien État d’Afrique de l’Ouest prospère notamment grâce au commerce transsaharien.", true]] },
      { titre: "Dynamique de la population au Burkina Faso", vf: [["La dynamique de population étudie notamment l’évolution des effectifs, des naissances, des décès et des migrations.", true]] },
    ],
  },
  "4e": {
    "histoire-geographie": [
      { titre: "La traite négrière atlantique", vf: [["La traite négrière atlantique a entraîné la déportation forcée de millions d’Africains vers les Amériques.", true]] },
      { titre: "Essor du capitalisme", vf: [["Le capitalisme repose notamment sur la propriété privée des moyens de production et la recherche du profit.", true]] },
      { titre: "Dynamique de la population européenne", vf: [["La dynamique de population étudie notamment l’évolution des effectifs, des naissances, des décès et des migrations.", true]] },
      { titre: "L’économie de l’Union européenne", vf: [["L’Union européenne est une organisation politique et économique regroupant des États européens.", true]] },
    ],
  },
  "3e": {
    "histoire-geographie": [
      { titre: "Explorations européennes et conférence de Berlin", vf: [["La conférence de Berlin de 1884-1885 organise les règles de la concurrence coloniale européenne en Afrique.", true]] },
      { titre: "La Première Guerre mondiale", vf: [["La Première Guerre mondiale se déroule de 1914 à 1918.", true]] },
      { titre: "La crise de 1929", vf: [["La crise de 1929 débute par un krach boursier à Wall Street et devient une crise économique mondiale.", true]] },
      { titre: "La Seconde Guerre mondiale", vf: [["La Seconde Guerre mondiale se déroule de 1939 à 1945.", true]] },
      { titre: "La création de l’ONU", vf: [["L’Organisation des Nations unies est créée en 1945 pour favoriser la paix et la coopération internationales.", true]] },
      { titre: "Population et développement au Burkina Faso", vf: [["La dynamique de population étudie notamment l’évolution des effectifs, des naissances, des décès et des migrations.", true]] },
      { titre: "Agriculture et développement au Burkina Faso", vf: [["Le développement correspond à l’amélioration durable des conditions de vie et des capacités d’une population.", true]] },
    ],
  },
  "2nde": {
    "histoire-geographie": [
      { titre: "L’Égypte pharaonique", vf: [["L’Égypte antique s’est développée autour du Nil.", true]] },
      { titre: "La métallurgie et ses conséquences en Afrique", vf: [["La métallurgie consiste notamment à extraire et travailler les métaux à partir de minerais.", true]] },
      { titre: "La pénétration de l’islam en Afrique", vf: [["L’islam naît au VIIe siècle en Arabie et se diffuse ensuite dans plusieurs régions d’Afrique.", true]] },
      { titre: "L’empire Songhaï", vf: [["L’empire Songhaï est un grand empire ouest-africain dont Gao est un centre majeur.", true]] },
      { titre: "Origines de la traite négrière", vf: [["La traite négrière atlantique a entraîné la déportation forcée de millions d’Africains vers les Amériques.", true]] },
      { titre: "L’homme et les ressources en eau au Burkina Faso", vf: [["L’eau est une ressource essentielle aux populations et aux activités économiques.", true]] },
    ],
  },
  "1ere": {
    "histoire-geographie": [
      { titre: "Les rivalités européennes et la conférence de Berlin", vf: [["La conférence de Berlin de 1884-1885 organise les règles de la concurrence coloniale européenne en Afrique.", true]] },
      { titre: "Les causes de la Première Guerre mondiale", vf: [["La Première Guerre mondiale se déroule de 1914 à 1918.", true]] },
      { titre: "La crise de 1929", vf: [["La crise de 1929 débute par un krach boursier à Wall Street et devient une crise économique mondiale.", true]] },
      { titre: "Les mouvements de population dans le monde", vf: [["La dynamique de population étudie notamment l’évolution des effectifs, des naissances, des décès et des migrations.", true]] },
      { titre: "Développement et sous-développement : concepts et critères", vf: [["Le développement correspond à l’amélioration durable des conditions de vie et des capacités d’une population.", true]] },
    ],
  },
  "terminale": {
    "histoire-geographie": [
      { titre: "La Seconde Guerre mondiale", vf: [["La Seconde Guerre mondiale se déroule de 1939 à 1945.", true]] },
      { titre: "L’Union européenne", vf: [["L’Union européenne est une organisation politique et économique regroupant des États européens.", true]] },
      { titre: "La Chine", vf: [["La Chine est une grande puissance démographique et économique d’Asie.", true]] },
      { titre: "Le Nigeria", vf: [["Le Nigeria est le pays le plus peuplé d’Afrique.", true]] },
    ],
  },
};
