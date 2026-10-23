import type { BLecon } from "../banque";

// Anglais — 6e
const L: BLecon[] = [
  { titre: "Greetings and introductions",
    qcm: [
      ["How do you say « bonjour » in English?", ["Hello", "Goodbye", "Thank you", "Please"], 0],
      ["Complete: « — How are you? — I'm ___, thank you. »", ["fine", "blue", "ten", "a pen"], 0],
      ["What is the correct answer to « What is your name? »", ["My name is Aminata.", "I am twelve years.", "I live in Ouagadougou.", "I like rice."], 0],
    ],
    vf: [
      ["« Good evening » is used to greet someone in the morning.", false],
      ["« Goodbye » means « au revoir ».", true],
    ],
  },
  { titre: "The alphabet and numbers",
    qcm: [
      ["How many letters are there in the English alphabet?", ["24", "25", "26", "27"], 2],
      ["Choose the correct spelling of the number 8.", ["eigth", "eight", "eigt", "aight"], 1],
      ["What number comes after « nineteen »?", ["ninety", "nine", "twenty", "twelve"], 2],
    ],
    vf: [
      ["« W » is a letter of the English alphabet.", true],
      ["« Eleven » comes before « ten ».", false],
    ],
  },
  { titre: "Classroom objects",
    qcm: [
      ["What is « un cahier » in English?", ["a pen", "a notebook", "a ruler", "a bag"], 1],
      ["Which object do you use to write on the blackboard?", ["a ruler", "an eraser", "chalk", "a book"], 2],
      ["Complete: « Open your ___ at page ten. »", ["book", "door", "window", "bag"], 0],
    ],
    vf: [
      ["« A pencil » means « un crayon ».", true],
      ["« A desk » is a piece of furniture used by the teacher or pupils.", true],
    ],
  },
  { titre: "Colours",
    qcm: [
      ["What colour is the Burkinabè flag's top stripe?", ["green", "red", "yellow", "blue"], 1],
      ["« Green » is the colour of :", ["the sun", "grass", "the night sky", "snow"], 1],
      ["How do you say « bleu » in English?", ["black", "brown", "blue", "white"], 2],
    ],
    vf: [
      ["« Yellow » is the colour of the star on the flag of Burkina Faso.", true],
      ["« Black » and « white » are colours.", true],
    ],
  },
  { titre: "My family",
    qcm: [
      ["Your father's brother is your :", ["uncle", "aunt", "cousin", "grandfather"], 0],
      ["« My mother » in French means :", ["ma sœur", "ma mère", "mon père", "ma tante"], 1],
      ["Complete: « Fatou is my ___. She is my mother's daughter. »", ["brother", "uncle", "sister", "father"], 2],
    ],
    vf: [
      ["« Grandmother » means « grand-mère ».", true],
      ["Your aunt is your mother's or father's sister.", true],
    ],
  },
];

export default L;
