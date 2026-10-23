import type { BLecon } from "../banque";

// Anglais — 5e
const L: BLecon[] = [
  { titre: "Daily routine",
    qcm: [
      ["Complete: « I ___ up at six o'clock every morning. »", ["get", "gets", "getting", "got"], 0],
      ["What do you do before going to school in the morning?", ["I sleep.", "I wash and eat breakfast.", "I watch the moon.", "I go to bed."], 1],
      ["« To go to bed » means :", ["se lever", "se coucher", "se laver", "manger"], 1],
    ],
    vf: [
      ["« I brush my teeth » is part of a daily routine.", true],
      ["We use « every day » to talk about habits.", true],
    ],
  },
  { titre: "Telling the time",
    qcm: [
      ["What time is it? « 7:30 »", ["It is half past seven.", "It is seven past half.", "It is quarter to seven.", "It is thirty to seven."], 0],
      ["« 10:15 » is :", ["quarter past ten", "quarter to ten", "half past ten", "ten past quarter"], 0],
      ["Complete: « The break is ___ twelve o'clock. »", ["in", "on", "at", "to"], 2],
    ],
    vf: [
      ["« 6:45 » can be said « quarter to seven ».", true],
      ["We say « at » before a time, for example « at eight o'clock ».", true],
    ],
  },
  { titre: "Food and drinks",
    qcm: [
      ["Which one is a drink?", ["rice", "water", "bread", "meat"], 1],
      ["« Le riz » in English is :", ["beans", "fish", "rice", "milk"], 2],
      ["Complete: « I am thirsty. I want to drink some ___. »", ["bread", "water", "rice", "meat"], 1],
    ],
    vf: [
      ["« Tô » is a traditional dish in Burkina Faso.", true],
      ["« Bread » is a drink.", false],
    ],
  },
  { titre: "My house",
    qcm: [
      ["Which room do we use for cooking?", ["the bedroom", "the kitchen", "the bathroom", "the living room"], 1],
      ["« La maison » in English is :", ["the hut only", "the house", "the school", "the shop"], 1],
      ["Complete: « There are three ___ in my house: a kitchen and two bedrooms. »", ["room", "rooms", "roomes", "room's"], 1],
    ],
    vf: [
      ["« There is » is used with one thing and « there are » with many things.", true],
      ["A bathroom is where we sleep.", false],
    ],
  },
  { titre: "Animals",
    qcm: [
      ["Which animal gives us milk?", ["the hen", "the cow", "the goat only", "the dog"], 1],
      ["« Le mouton » in English is :", ["the sheep", "the goat", "the pig", "the horse"], 0],
      ["Which animal can fly?", ["the cow", "the bird", "the snake", "the donkey"], 1],
    ],
    vf: [
      ["The donkey helps farmers carry loads in Burkina Faso.", true],
      ["« A hen » is a male chicken.", false],
    ],
  },
];

export default L;
