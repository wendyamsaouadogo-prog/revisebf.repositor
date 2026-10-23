import type { BLecon } from "../banque";

// Anglais — 2nde
const L: BLecon[] = [
  { titre: "The present perfect",
    qcm: [
      ["Complete: « I ___ never ___ to Bobo-Dioulasso. »", ["have / been", "has / been", "have / be", "am / been"], 0],
      ["The present perfect is formed with :", ["have + past participle", "will + verb", "be + verb-ing", "do + verb"], 0],
      ["Choose the correct sentence.", ["She has finished her homework.", "She have finished her homework.", "She has finish her homework.", "She finished has her homework."], 0],
    ],
    vf: [
      ["« Ever » and « never » are often used with the present perfect.", true],
      ["The past participle of « eat » is « eated ».", false],
    ],
  },
  { titre: "Comparatives and superlatives",
    qcm: [
      ["Complete: « Ouagadougou is ___ than Kaya. »", ["big", "bigger", "biggest", "more big"], 1],
      ["What is the superlative of « good »?", ["goodest", "the best", "the most good", "better"], 1],
      ["Complete: « This exercise is ___ difficult ___ the first one. »", ["more / than", "most / that", "more / that", "much / than"], 0],
    ],
    vf: [
      ["Short adjectives take « -er » in the comparative.", true],
      ["« More taller » is correct English.", false],
    ],
  },
  { titre: "School life",
    qcm: [
      ["« A timetable » is :", ["un emploi du temps", "un cahier de textes", "une interrogation", "un bulletin"], 0],
      ["Complete: « If you work hard, you ___ your exam. »", ["pass", "will pass", "passed", "passing"], 1],
      ["Which word means « redoubler »?", ["to repeat a class", "to skip a class", "to pass", "to drop out"], 0],
    ],
    vf: [
      ["« To revise » means to study again before an exam.", true],
      ["A « boarding school » is a school where pupils sleep.", true],
    ],
  },
  { titre: "The environment",
    qcm: [
      ["« Deforestation » means :", ["planting trees", "cutting down forests", "cleaning rivers", "building houses"], 1],
      ["Complete: « We should ___ plastic bags to protect the environment. »", ["burn", "throw everywhere", "reduce", "buy more"], 2],
      ["Which energy is clean?", ["solar energy", "charcoal", "petrol", "firewood"], 0],
    ],
    vf: [
      ["Desertification is a serious problem in the Sahel.", true],
      ["« To pollute » means « protéger ».", false],
    ],
  },
  { titre: "Media and communication",
    qcm: [
      ["« A newspaper » is :", ["un journal", "une radio", "une affiche", "un livre scolaire"], 0],
      ["Complete: « Many young people get information ___ the internet. »", ["in", "on", "at", "by"], 1],
      ["Which one is a social network?", ["WhatsApp", "a radio", "a newspaper", "a letter"], 0],
    ],
    vf: [
      ["Radio is an important source of information in Burkina Faso.", true],
      ["« Fake news » means true information.", false],
    ],
  },
];

export default L;
