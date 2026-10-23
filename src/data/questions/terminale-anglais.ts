import type { BLecon } from "../banque";

// Anglais — terminale
const L: BLecon[] = [
  { titre: "Linking words and essay writing",
    qcm: [
      ["Which word expresses contrast?", ["moreover", "however", "firstly", "therefore"], 1],
      ["« Therefore » is used to express :", ["a consequence", "a contrast", "an addition", "a time"], 0],
      ["Complete: « ___ of all, we must define the problem. »", ["First", "Firstly", "At first", "The first"], 0],
    ],
    vf: [
      ["« Moreover » adds an idea.", true],
      ["An essay usually has an introduction, a development and a conclusion.", true],
    ],
  },
  { titre: "Global issues",
    qcm: [
      ["« Global warming » means :", ["le réchauffement climatique", "la pluie acide", "la sécheresse", "la pollution de l'air"], 0],
      ["Complete: « AIDS is a disease ___ affects millions of people in Africa. »", ["who", "which", "what", "whose"], 1],
      ["Which one is a solution to poverty?", ["education", "war", "corruption", "ignorance"], 0],
    ],
    vf: [
      ["Climate change affects agriculture in the Sahel.", true],
      ["« Drought » means « inondation ».", false],
    ],
  },
  { titre: "African literature in English",
    qcm: [
      ["Chinua Achebe is a famous writer from :", ["Nigeria", "Kenya", "South Africa", "Ghana"], 0],
      ["« Things Fall Apart » is :", ["a novel", "a poem", "a play", "a song"], 0],
      ["A « character » in a novel is :", ["un personnage", "un chapitre", "un auteur", "un titre"], 0],
    ],
    vf: [
      ["Many African writers write in English or French.", true],
      ["A « novel » is a short text of one page.", false],
    ],
  },
  { titre: "Grammar review for the BAC",
    qcm: [
      ["Choose the correct sentence.", ["Despite the rain, the match continued.", "Despite of the rain, the match continued.", "Despite the rain, but the match continued.", "Despite rain, but match continued."], 0],
      ["Complete: « Hardly ___ I arrived when the lesson started. »", ["had", "have", "did", "was"], 0],
      ["« The more you work, ___ you succeed. »", ["the more", "the most", "more", "most"], 0],
    ],
    vf: [
      ["« Although » and « but » are not used together in the same sentence.", true],
      ["« Wish » followed by the past tense expresses a regret about the present.", true],
    ],
  },
  { titre: "Understanding and summarising a text",
    qcm: [
      ["The « main idea » of a text is :", ["l'idée principale", "le titre seulement", "le premier mot", "la traduction"], 0],
      ["To summarise a text, you must :", ["copy every sentence", "give the essential ideas in your own words", "translate it word for word", "learn it by heart"], 1],
      ["« According to the text » means :", ["selon le texte", "contrairement au texte", "avant le texte", "après le texte"], 0],
    ],
    vf: [
      ["A good summary is shorter than the original text.", true],
      ["In a summary, you must give your personal opinion on every point.", false],
    ],
  },
];

export default L;
