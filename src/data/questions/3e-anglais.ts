import type { BLecon } from "../banque";

// Anglais — 3e
const L: BLecon[] = [
  { titre: "The past tense",
    qcm: [
      ["What is the past tense of « go »?", ["goed", "went", "gone", "going"], 1],
      ["Complete: « Yesterday, we ___ our grandparents in the village. »", ["visit", "visits", "visited", "visiting"], 2],
      ["Choose the correct sentence.", ["I was at school yesterday.", "I am at school yesterday.", "I be at school yesterday.", "I were at school yesterday."], 0],
    ],
    vf: [
      ["Regular verbs take « -ed » in the past tense.", true],
      ["« Buy » becomes « buyed » in the past tense.", false],
    ],
  },
  { titre: "Future plans",
    qcm: [
      ["Complete: « Next year, I ___ take the BEPC exam. »", ["will", "would", "was", "had"], 0],
      ["« To be going to » expresses :", ["a past habit", "a plan or intention", "a present action", "an obligation"], 1],
      ["Choose the correct sentence.", ["I going to study medicine.", "I am going to study medicine.", "I am go to study medicine.", "I will going to study medicine."], 1],
    ],
    vf: [
      ["« Will » is followed by the base form of the verb.", true],
      ["« Tomorrow » is a word that indicates the future.", true],
    ],
  },
  { titre: "Health and the body",
    qcm: [
      ["If you are ill, you go to see :", ["a teacher", "a doctor", "a farmer", "a driver"], 1],
      ["« La tête » in English is :", ["the hand", "the head", "the foot", "the leg"], 1],
      ["Complete: « You should wash your hands ___ eating. »", ["after", "before", "during", "while"], 1],
    ],
    vf: [
      ["Malaria is transmitted by mosquitoes.", true],
      ["« A headache » means « mal au pied ».", false],
    ],
  },
  { titre: "Travel and transport",
    qcm: [
      ["Which means of transport flies?", ["a bus", "a bicycle", "a plane", "a canoe"], 2],
      ["Complete: « I go to school ___ foot. »", ["by", "on", "with", "in"], 1],
      ["« A ticket » is :", ["un billet", "une valise", "un passeport", "une route"], 0],
    ],
    vf: [
      ["Many people in Burkina Faso travel by bicycle or motorbike.", true],
      ["We say « by foot » in English.", false],
    ],
  },
  { titre: "BEPC revision: questions and answers",
    qcm: [
      ["Choose the correct question.", ["Where you live?", "Where do you live?", "Where does you live?", "Where living you?"], 1],
      ["« Did you enjoy the holidays? » — A correct short answer is :", ["Yes, I enjoy.", "Yes, I did.", "Yes, I do.", "Yes, I am."], 1],
      ["Complete: « ___ students are there in your class? — Fifty. »", ["How much", "How many", "How old", "How long"], 1],
    ],
    vf: [
      ["Questions in the past often start with « Did ».", true],
      ["« How many » is used with countable nouns.", true],
    ],
  },
];

export default L;
