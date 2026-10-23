import type { BLecon } from "../banque";

// Anglais — 1ere
const L: BLecon[] = [
  { titre: "The passive voice",
    qcm: [
      ["Choose the passive sentence.", ["The farmer grows millet.", "Millet is grown by the farmer.", "The farmer is growing millet.", "Millet grows by the farmer."], 1],
      ["The passive is formed with :", ["be + past participle", "have + past participle", "do + verb", "be + verb-ing"], 0],
      ["Complete: « French ___ in Burkina Faso. »", ["speaks", "is spoken", "is speak", "speaking"], 1],
    ],
    vf: [
      ["We use the passive when the action is more important than the doer.", true],
      ["« Was builded » is correct English.", false],
    ],
  },
  { titre: "Reported speech",
    qcm: [
      ["« He said: 'I am tired.' » becomes :", ["He said he is tired.", "He said he was tired.", "He said he be tired.", "He said he tired."], 1],
      ["In reported speech, « will » becomes :", ["would", "shall", "should", "can"], 0],
      ["Complete: « She told me that she ___ come the next day. »", ["will", "would", "is", "has"], 1],
    ],
    vf: [
      ["In reported speech, tenses usually move one step back.", true],
      ["« Say » and « tell » are used exactly the same way.", false],
    ],
  },
  { titre: "The conditional",
    qcm: [
      ["Complete: « If I had money, I ___ buy a bicycle. »", ["will", "would", "can", "shall"], 1],
      ["« If it rains, the match will be cancelled. » is :", ["the first conditional", "the second conditional", "the third conditional", "no conditional"], 0],
      ["Choose the correct sentence.", ["If I was rich, I will help the poor.", "If I were rich, I would help the poor.", "If I am rich, I would help the poor.", "If I were rich, I will help the poor."], 1],
    ],
    vf: [
      ["The second conditional talks about imaginary situations.", true],
      ["After « if » in the first conditional, we use « will ».", false],
    ],
  },
  { titre: "Human rights and citizenship",
    qcm: [
      ["« Freedom » means :", ["la liberté", "la guerre", "la pauvreté", "la loi"], 0],
      ["Complete: « Every child has the right ___ education. »", ["for", "to", "of", "at"], 1],
      ["« A citizen » is :", ["un citoyen", "un étranger", "un soldat", "un chef"], 0],
    ],
    vf: [
      ["The right to education is a human right.", true],
      ["« Equality » means that only men have rights.", false],
    ],
  },
  { titre: "Jobs and professions",
    qcm: [
      ["A person who treats sick people is :", ["a nurse or a doctor", "a carpenter", "a tailor", "a driver"], 0],
      ["Complete: « My uncle is a ___. He builds houses. »", ["teacher", "mason", "nurse", "secretary"], 1],
      ["« Un tailleur » in English is :", ["a tailor", "a sailor", "a taylor-swift", "a trailer"], 0],
    ],
    vf: [
      ["A « civil servant » works for the government.", true],
      ["« A farmer » works in an office.", false],
    ],
  },
];

export default L;
