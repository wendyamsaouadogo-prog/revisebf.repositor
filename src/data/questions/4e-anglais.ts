import type { BLecon } from "../banque";

// Anglais — 4e
const L: BLecon[] = [
  { titre: "Present simple and present continuous",
    qcm: [
      ["Choose the correct sentence.", ["She go to school.", "She goes to school.", "She going to school.", "She goed to school."], 1],
      ["Complete: « Look! The children ___ football. »", ["play", "plays", "are playing", "played"], 2],
      ["We use the present continuous for :", ["habits", "actions happening now", "past actions", "future plans"], 1],
    ],
    vf: [
      ["With « he/she/it », the verb takes an « s » in the present simple.", true],
      ["« I am play » is a correct English sentence.", false],
    ],
  },
  { titre: "Hobbies and sports",
    qcm: [
      ["Which one is a sport?", ["reading", "football", "sleeping", "eating"], 1],
      ["Complete: « My brother likes ___ to music. »", ["listen", "listening", "listened", "listens"], 1],
      ["« What do you like doing? » — A correct answer is :", ["I like dancing.", "I am like dance.", "I liking dance.", "I likes dancing."], 0],
    ],
    vf: [
      ["After « like », we can use the verb with « -ing ».", true],
      ["Basketball and football are popular sports in Burkina Faso.", true],
    ],
  },
  { titre: "At the market",
    qcm: [
      ["To ask the price of something, you say :", ["How old is it?", "How much is it?", "How many is it?", "How far is it?"], 1],
      ["« A seller » is a person who :", ["buys things", "sells things", "cooks food", "drives a car"], 1],
      ["Complete: « Can I have two kilos of onions, ___? »", ["please", "thanks you", "sorry", "excuse"], 0],
    ],
    vf: [
      ["« How much » is used for prices and uncountable things.", true],
      ["« Expensive » means « pas cher ».", false],
    ],
  },
  { titre: "Weather and seasons",
    qcm: [
      ["In Burkina Faso, the rainy season is called :", ["the dry season", "the wet season", "winter", "spring"], 1],
      ["Complete: « It is very ___ in April in Ouagadougou. »", ["cold", "hot", "snowy", "freezing"], 1],
      ["« The harmattan » is :", ["a hot dry wind", "a heavy rain", "a storm at sea", "a kind of cloud"], 0],
    ],
    vf: [
      ["It never snows in Burkina Faso.", true],
      ["« It is raining » describes the weather now.", true],
    ],
  },
  { titre: "Describing people",
    qcm: [
      ["« Tall » is the opposite of :", ["big", "short", "thin", "fat"], 1],
      ["Complete: « My sister ___ long black hair. »", ["have", "has", "is", "are"], 1],
      ["Which word describes character?", ["kind", "tall", "curly", "slim"], 0],
    ],
    vf: [
      ["« He has blue eyes » is a correct description.", true],
      ["« Fat » is a polite word to describe someone.", false],
    ],
  },
];

export default L;
