-- RéviseBF — leçons et questions d'ANGLAIS (6e → Terminale)
-- À exécuter UNE FOIS dans Supabase → SQL Editor → Run.
-- Remplit les matières « anglais » déjà créées dans l'espace administrateur.
-- Relançable sans risque : le contenu anglais existant est remplacé.

-- ========== 6e ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = '6e' and slug = 'anglais';
  if mid is null then raise notice 'anglais 6e absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'greetings-and-introductions', 'Greetings and introductions', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'How do you say « bonjour » in English?', '["Hello", "Goodbye", "Thank you", "Please"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « — How are you? — I''m ___, thank you. »', '["fine", "blue", "ten", "a pen"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What is the correct answer to « What is your name? »', '["My name is Aminata.", "I am twelve years.", "I live in Ouagadougou.", "I like rice."]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Good evening » is used to greet someone in the morning.', false, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Goodbye » means « au revoir ».', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'the-alphabet-and-numbers', 'The alphabet and numbers', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'How many letters are there in the English alphabet?', '["24", "25", "26", "27"]'::jsonb, 2, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct spelling of the number 8.', '["eigth", "eight", "eigt", "aight"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What number comes after « nineteen »?', '["ninety", "nine", "twenty", "twelve"]'::jsonb, 2, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« W » is a letter of the English alphabet.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Eleven » comes before « ten ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'classroom-objects', 'Classroom objects', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What is « un cahier » in English?', '["a pen", "a notebook", "a ruler", "a bag"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which object do you use to write on the blackboard?', '["a ruler", "an eraser", "chalk", "a book"]'::jsonb, 2, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Open your ___ at page ten. »', '["book", "door", "window", "bag"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« A pencil » means « un crayon ».', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« A desk » is a piece of furniture used by the teacher or pupils.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'colours', 'Colours', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What colour is the Burkinabè flag''s top stripe?', '["green", "red", "yellow", "blue"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Green » is the colour of :', '["the sun", "grass", "the night sky", "snow"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'How do you say « bleu » in English?', '["black", "brown", "blue", "white"]'::jsonb, 2, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Yellow » is the colour of the star on the flag of Burkina Faso.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Black » and « white » are colours.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'my-family', 'My family', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Your father''s brother is your :', '["uncle", "aunt", "cousin", "grandfather"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« My mother » in French means :', '["ma sœur", "ma mère", "mon père", "ma tante"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Fatou is my ___. She is my mother''s daughter. »', '["brother", "uncle", "sister", "father"]'::jsonb, 2, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Grandmother » means « grand-mère ».', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Your aunt is your mother''s or father''s sister.', true, 4);
end $$;

-- ========== 5e ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = '5e' and slug = 'anglais';
  if mid is null then raise notice 'anglais 5e absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'daily-routine', 'Daily routine', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « I ___ up at six o''clock every morning. »', '["get", "gets", "getting", "got"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What do you do before going to school in the morning?', '["I sleep.", "I wash and eat breakfast.", "I watch the moon.", "I go to bed."]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« To go to bed » means :', '["se lever", "se coucher", "se laver", "manger"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« I brush my teeth » is part of a daily routine.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'We use « every day » to talk about habits.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'telling-the-time', 'Telling the time', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What time is it? « 7:30 »', '["It is half past seven.", "It is seven past half.", "It is quarter to seven.", "It is thirty to seven."]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« 10:15 » is :', '["quarter past ten", "quarter to ten", "half past ten", "ten past quarter"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « The break is ___ twelve o''clock. »', '["in", "on", "at", "to"]'::jsonb, 2, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« 6:45 » can be said « quarter to seven ».', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'We say « at » before a time, for example « at eight o''clock ».', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'food-and-drinks', 'Food and drinks', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which one is a drink?', '["rice", "water", "bread", "meat"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Le riz » in English is :', '["beans", "fish", "rice", "milk"]'::jsonb, 2, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « I am thirsty. I want to drink some ___. »', '["bread", "water", "rice", "meat"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Tô » is a traditional dish in Burkina Faso.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Bread » is a drink.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'my-house', 'My house', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which room do we use for cooking?', '["the bedroom", "the kitchen", "the bathroom", "the living room"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« La maison » in English is :', '["the hut only", "the house", "the school", "the shop"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « There are three ___ in my house: a kitchen and two bedrooms. »', '["room", "rooms", "roomes", "room''s"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« There is » is used with one thing and « there are » with many things.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'A bathroom is where we sleep.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'animals', 'Animals', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which animal gives us milk?', '["the hen", "the cow", "the goat only", "the dog"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Le mouton » in English is :', '["the sheep", "the goat", "the pig", "the horse"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which animal can fly?', '["the cow", "the bird", "the snake", "the donkey"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'The donkey helps farmers carry loads in Burkina Faso.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« A hen » is a male chicken.', false, 4);
end $$;

-- ========== 4e ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = '4e' and slug = 'anglais';
  if mid is null then raise notice 'anglais 4e absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'present-simple-and-present-continuous', 'Present simple and present continuous', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct sentence.', '["She go to school.", "She goes to school.", "She going to school.", "She goed to school."]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Look! The children ___ football. »', '["play", "plays", "are playing", "played"]'::jsonb, 2, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'We use the present continuous for :', '["habits", "actions happening now", "past actions", "future plans"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'With « he/she/it », the verb takes an « s » in the present simple.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« I am play » is a correct English sentence.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'hobbies-and-sports', 'Hobbies and sports', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which one is a sport?', '["reading", "football", "sleeping", "eating"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « My brother likes ___ to music. »', '["listen", "listening", "listened", "listens"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« What do you like doing? » — A correct answer is :', '["I like dancing.", "I am like dance.", "I liking dance.", "I likes dancing."]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'After « like », we can use the verb with « -ing ».', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Basketball and football are popular sports in Burkina Faso.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'at-the-market', 'At the market', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'To ask the price of something, you say :', '["How old is it?", "How much is it?", "How many is it?", "How far is it?"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« A seller » is a person who :', '["buys things", "sells things", "cooks food", "drives a car"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Can I have two kilos of onions, ___? »', '["please", "thanks you", "sorry", "excuse"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« How much » is used for prices and uncountable things.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Expensive » means « pas cher ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'weather-and-seasons', 'Weather and seasons', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'In Burkina Faso, the rainy season is called :', '["the dry season", "the wet season", "winter", "spring"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « It is very ___ in April in Ouagadougou. »', '["cold", "hot", "snowy", "freezing"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« The harmattan » is :', '["a hot dry wind", "a heavy rain", "a storm at sea", "a kind of cloud"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'It never snows in Burkina Faso.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« It is raining » describes the weather now.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'describing-people', 'Describing people', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Tall » is the opposite of :', '["big", "short", "thin", "fat"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « My sister ___ long black hair. »', '["have", "has", "is", "are"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which word describes character?', '["kind", "tall", "curly", "slim"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« He has blue eyes » is a correct description.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Fat » is a polite word to describe someone.', false, 4);
end $$;

-- ========== 3e ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = '3e' and slug = 'anglais';
  if mid is null then raise notice 'anglais 3e absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'the-past-tense', 'The past tense', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What is the past tense of « go »?', '["goed", "went", "gone", "going"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Yesterday, we ___ our grandparents in the village. »', '["visit", "visits", "visited", "visiting"]'::jsonb, 2, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct sentence.', '["I was at school yesterday.", "I am at school yesterday.", "I be at school yesterday.", "I were at school yesterday."]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Regular verbs take « -ed » in the past tense.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Buy » becomes « buyed » in the past tense.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'future-plans', 'Future plans', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Next year, I ___ take the BEPC exam. »', '["will", "would", "was", "had"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« To be going to » expresses :', '["a past habit", "a plan or intention", "a present action", "an obligation"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct sentence.', '["I going to study medicine.", "I am going to study medicine.", "I am go to study medicine.", "I will going to study medicine."]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Will » is followed by the base form of the verb.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Tomorrow » is a word that indicates the future.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'health-and-the-body', 'Health and the body', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'If you are ill, you go to see :', '["a teacher", "a doctor", "a farmer", "a driver"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« La tête » in English is :', '["the hand", "the head", "the foot", "the leg"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « You should wash your hands ___ eating. »', '["after", "before", "during", "while"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Malaria is transmitted by mosquitoes.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« A headache » means « mal au pied ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'travel-and-transport', 'Travel and transport', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which means of transport flies?', '["a bus", "a bicycle", "a plane", "a canoe"]'::jsonb, 2, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « I go to school ___ foot. »', '["by", "on", "with", "in"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« A ticket » is :', '["un billet", "une valise", "un passeport", "une route"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Many people in Burkina Faso travel by bicycle or motorbike.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'We say « by foot » in English.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'bepc-revision-questions-and-answers', 'BEPC revision: questions and answers', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct question.', '["Where you live?", "Where do you live?", "Where does you live?", "Where living you?"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Did you enjoy the holidays? » — A correct short answer is :', '["Yes, I enjoy.", "Yes, I did.", "Yes, I do.", "Yes, I am."]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « ___ students are there in your class? — Fifty. »', '["How much", "How many", "How old", "How long"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Questions in the past often start with « Did ».', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« How many » is used with countable nouns.', true, 4);
end $$;

-- ========== 2nde ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = '2nde' and slug = 'anglais';
  if mid is null then raise notice 'anglais 2nde absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'the-present-perfect', 'The present perfect', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « I ___ never ___ to Bobo-Dioulasso. »', '["have / been", "has / been", "have / be", "am / been"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'The present perfect is formed with :', '["have + past participle", "will + verb", "be + verb-ing", "do + verb"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct sentence.', '["She has finished her homework.", "She have finished her homework.", "She has finish her homework.", "She finished has her homework."]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Ever » and « never » are often used with the present perfect.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'The past participle of « eat » is « eated ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'comparatives-and-superlatives', 'Comparatives and superlatives', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Ouagadougou is ___ than Kaya. »', '["big", "bigger", "biggest", "more big"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'What is the superlative of « good »?', '["goodest", "the best", "the most good", "better"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « This exercise is ___ difficult ___ the first one. »', '["more / than", "most / that", "more / that", "much / than"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Short adjectives take « -er » in the comparative.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« More taller » is correct English.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'school-life', 'School life', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« A timetable » is :', '["un emploi du temps", "un cahier de textes", "une interrogation", "un bulletin"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « If you work hard, you ___ your exam. »', '["pass", "will pass", "passed", "passing"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which word means « redoubler »?', '["to repeat a class", "to skip a class", "to pass", "to drop out"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« To revise » means to study again before an exam.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'A « boarding school » is a school where pupils sleep.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'the-environment', 'The environment', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Deforestation » means :', '["planting trees", "cutting down forests", "cleaning rivers", "building houses"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « We should ___ plastic bags to protect the environment. »', '["burn", "throw everywhere", "reduce", "buy more"]'::jsonb, 2, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which energy is clean?', '["solar energy", "charcoal", "petrol", "firewood"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Desertification is a serious problem in the Sahel.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« To pollute » means « protéger ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'media-and-communication', 'Media and communication', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« A newspaper » is :', '["un journal", "une radio", "une affiche", "un livre scolaire"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Many young people get information ___ the internet. »', '["in", "on", "at", "by"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which one is a social network?', '["WhatsApp", "a radio", "a newspaper", "a letter"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Radio is an important source of information in Burkina Faso.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Fake news » means true information.', false, 4);
end $$;

-- ========== 1ere ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = '1ere' and slug = 'anglais';
  if mid is null then raise notice 'anglais 1ere absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'the-passive-voice', 'The passive voice', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the passive sentence.', '["The farmer grows millet.", "Millet is grown by the farmer.", "The farmer is growing millet.", "Millet grows by the farmer."]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'The passive is formed with :', '["be + past participle", "have + past participle", "do + verb", "be + verb-ing"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « French ___ in Burkina Faso. »', '["speaks", "is spoken", "is speak", "speaking"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'We use the passive when the action is more important than the doer.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Was builded » is correct English.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'reported-speech', 'Reported speech', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« He said: ''I am tired.'' » becomes :', '["He said he is tired.", "He said he was tired.", "He said he be tired.", "He said he tired."]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'In reported speech, « will » becomes :', '["would", "shall", "should", "can"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « She told me that she ___ come the next day. »', '["will", "would", "is", "has"]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'In reported speech, tenses usually move one step back.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Say » and « tell » are used exactly the same way.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'the-conditional', 'The conditional', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « If I had money, I ___ buy a bicycle. »', '["will", "would", "can", "shall"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« If it rains, the match will be cancelled. » is :', '["the first conditional", "the second conditional", "the third conditional", "no conditional"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct sentence.', '["If I was rich, I will help the poor.", "If I were rich, I would help the poor.", "If I am rich, I would help the poor.", "If I were rich, I will help the poor."]'::jsonb, 1, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'The second conditional talks about imaginary situations.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'After « if » in the first conditional, we use « will ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'human-rights-and-citizenship', 'Human rights and citizenship', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Freedom » means :', '["la liberté", "la guerre", "la pauvreté", "la loi"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Every child has the right ___ education. »', '["for", "to", "of", "at"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« A citizen » is :', '["un citoyen", "un étranger", "un soldat", "un chef"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'The right to education is a human right.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Equality » means that only men have rights.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'jobs-and-professions', 'Jobs and professions', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'A person who treats sick people is :', '["a nurse or a doctor", "a carpenter", "a tailor", "a driver"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « My uncle is a ___. He builds houses. »', '["teacher", "mason", "nurse", "secretary"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Un tailleur » in English is :', '["a tailor", "a sailor", "a taylor-swift", "a trailer"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'A « civil servant » works for the government.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« A farmer » works in an office.', false, 4);
end $$;

-- ========== terminale ==========
do $$
declare mid uuid; lid uuid;
begin
  select id into mid from public.matieres where classe = 'terminale' and slug = 'anglais';
  if mid is null then raise notice 'anglais terminale absent : créez la matière dans l''admin'; return; end if;
  delete from public.lecons where matiere_id = mid;
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'linking-words-and-essay-writing', 'Linking words and essay writing', 0) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which word expresses contrast?', '["moreover", "however", "firstly", "therefore"]'::jsonb, 1, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Therefore » is used to express :', '["a consequence", "a contrast", "an addition", "a time"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « ___ of all, we must define the problem. »', '["First", "Firstly", "At first", "The first"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Moreover » adds an idea.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'An essay usually has an introduction, a development and a conclusion.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'global-issues', 'Global issues', 1) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Global warming » means :', '["le réchauffement climatique", "la pluie acide", "la sécheresse", "la pollution de l''air"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « AIDS is a disease ___ affects millions of people in Africa. »', '["who", "which", "what", "whose"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Which one is a solution to poverty?', '["education", "war", "corruption", "ignorance"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Climate change affects agriculture in the Sahel.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Drought » means « inondation ».', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'african-literature-in-english', 'African literature in English', 2) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Chinua Achebe is a famous writer from :', '["Nigeria", "Kenya", "South Africa", "Ghana"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« Things Fall Apart » is :', '["a novel", "a poem", "a play", "a song"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'A « character » in a novel is :', '["un personnage", "un chapitre", "un auteur", "un titre"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'Many African writers write in English or French.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'A « novel » is a short text of one page.', false, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'grammar-review-for-the-bac', 'Grammar review for the BAC', 3) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Choose the correct sentence.', '["Despite the rain, the match continued.", "Despite of the rain, the match continued.", "Despite the rain, but the match continued.", "Despite rain, but match continued."]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'Complete: « Hardly ___ I arrived when the lesson started. »', '["had", "have", "did", "was"]'::jsonb, 0, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« The more you work, ___ you succeed. »', '["the more", "the most", "more", "most"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Although » and « but » are not used together in the same sentence.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', '« Wish » followed by the past tense expresses a regret about the present.', true, 4);
  insert into public.lecons (matiere_id, slug, titre, ordre) values (mid, 'understanding-and-summarising-a-text', 'Understanding and summarising a text', 4) returning id into lid;
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'The « main idea » of a text is :', '["l''idée principale", "le titre seulement", "le premier mot", "la traduction"]'::jsonb, 0, 0);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', 'To summarise a text, you must :', '["copy every sentence", "give the essential ideas in your own words", "translate it word for word", "learn it by heart"]'::jsonb, 1, 1);
  insert into public.questions (lecon_id, type, enonce, choix, bonne, ordre) values (lid, 'qcm', '« According to the text » means :', '["selon le texte", "contrairement au texte", "avant le texte", "après le texte"]'::jsonb, 0, 2);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'A good summary is shorter than the original text.', true, 3);
  insert into public.questions (lecon_id, type, enonce, vrai, ordre) values (lid, 'vf', 'In a summary, you must give your personal opinion on every point.', false, 4);
end $$;
