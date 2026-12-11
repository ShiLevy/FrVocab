// Example sentences: french word|French sentence|English. [Brackets] mark the word to blank out.
const toSentences = text => Object.fromEntries(text.trim().split("\n").map(line => {
  const [word, french, english] = line.split("|");
  return [word, [french, english]];
}));

const SENTENCES = {
  verbs: toSentences(`
être|Je [suis] très content aujourd'hui.|I am very happy today.
avoir|Nous [avons] deux chats.|We have two cats.
faire|Qu'est-ce que tu [fais] ce soir ?|What are you doing tonight?
dire|Il [dit] toujours la vérité.|He always tells the truth.
aller|Je [vais] au marché le samedi.|I go to the market on Saturdays.
voir|On [voit] la mer depuis la fenêtre.|You can see the sea from the window.
savoir|Je ne [sais] pas où il habite.|I don't know where he lives.
pouvoir|Est-ce que je [peux] entrer ?|Can I come in?
vouloir|Elle [veut] apprendre le français.|She wants to learn French.
venir|Tu [viens] avec nous ?|Are you coming with us?
falloir (il faut)|Il [faut] partir maintenant.|We have to leave now.
devoir|Je [dois] travailler demain.|I have to work tomorrow.
croire|Je [crois] qu'il va pleuvoir.|I think it's going to rain.
trouver|Je ne [trouve] pas mes clés.|I can't find my keys.
donner|Peux-tu me [donner] le sel ?|Can you give me the salt?
prendre|Nous [prenons] le train de huit heures.|We take the eight o'clock train.
parler|Ils [parlent] trop vite pour moi.|They speak too fast for me.
aimer|J'[aime] le chocolat noir.|I like dark chocolate.
passer|Nous [passons] l'été en Bretagne.|We spend the summer in Brittany.
mettre|Elle [met] son manteau.|She puts on her coat.
demander|Je vais [demander] le chemin.|I'm going to ask the way.
tenir|Il [tient] un parapluie à la main.|He is holding an umbrella.
sembler|Tu [sembles] fatigué.|You seem tired.
laisser|J'ai [laissé] mon sac à la maison.|I left my bag at home.
rester|Nous [restons] ici jusqu'à lundi.|We're staying here until Monday.
penser|Je [pense] souvent à mes vacances.|I often think about my holidays.
entendre|Vous [entendez] cette musique ?|Can you hear that music?
regarder|Le soir, nous [regardons] un film.|In the evening we watch a film.
répondre|Il ne [répond] jamais au téléphone.|He never answers the phone.
rendre|Je dois [rendre] ce livre à la bibliothèque.|I have to return this book to the library.
connaître|Tu [connais] ce restaurant ?|Do you know this restaurant?
paraître|Cela [paraît] facile.|That appears easy.
arriver|Le bus [arrive] dans cinq minutes.|The bus arrives in five minutes.
sentir|Ça [sent] bon dans la cuisine.|It smells good in the kitchen.
attendre|J'[attends] mon ami devant la gare.|I'm waiting for my friend outside the station.
vivre|Mes parents [vivent] à la campagne.|My parents live in the countryside.
mourir|La plante va [mourir] sans eau.|The plant will die without water.
naître|Mon fils est [né] en mai.|My son was born in May.
chercher|Je [cherche] une pharmacie.|I'm looking for a chemist's.
sortir|Nous [sortons] avec des amis ce soir.|We're going out with friends tonight.
entrer|Il frappe avant d'[entrer].|He knocks before coming in.
porter|Elle [porte] une robe rouge.|She is wearing a red dress.
comprendre|Je ne [comprends] pas cette phrase.|I don't understand this sentence.
devenir|Il veut [devenir] médecin.|He wants to become a doctor.
revenir|Je [reviens] dans dix minutes.|I'll be back in ten minutes.
écrire|Elle [écrit] une lettre à sa grand-mère.|She is writing a letter to her grandmother.
appeler|J'[appelle] ma mère chaque dimanche.|I call my mum every Sunday.
tomber|Attention, tu vas [tomber] !|Careful, you're going to fall!
commencer|Le film [commence] à vingt heures.|The film starts at eight in the evening.
finir|Je [finis] le travail à six heures.|I finish work at six.
terminer|Nous avons [terminé] le projet.|We have completed the project.
continuer|[Continuez] tout droit.|Carry on straight ahead.
arrêter|Il veut [arrêter] de fumer.|He wants to stop smoking.
suivre|[Suivez]-moi, s'il vous plaît.|Follow me, please.
connaître par cœur|Je [connais] cette chanson [par cœur].|I know this song by heart.
montrer|[Montre]-moi tes photos.|Show me your photos.
partir|Le train [part] à midi.|The train leaves at noon.
quitter|Elle [quitte] la maison à sept heures.|She leaves the house at seven.
ouvrir|Peux-tu [ouvrir] la fenêtre ?|Can you open the window?
fermer|Le magasin [ferme] à dix-neuf heures.|The shop closes at seven in the evening.
servir|On [sert] le petit-déjeuner jusqu'à dix heures.|Breakfast is served until ten.
recevoir|J'ai [reçu] ton message.|I received your message.
envoyer|Je vous [envoie] le document demain.|I'll send you the document tomorrow.
perdre|J'ai [perdu] mon portefeuille.|I've lost my wallet.
gagner|Notre équipe a [gagné] le match.|Our team won the match.
essayer|Je peux [essayer] cette veste ?|May I try on this jacket?
permettre|Mes parents me [permettent] de sortir.|My parents allow me to go out.
offrir|Il m'a [offert] des fleurs.|He gave me flowers.
jouer|Les enfants [jouent] dans le jardin.|The children are playing in the garden.
manger|Je [mange] une pomme tous les matins.|I eat an apple every morning.
boire|Il [boit] un café au petit-déjeuner.|He drinks a coffee at breakfast.
dormir|Le bébé [dort] dans sa chambre.|The baby is sleeping in its room.
acheter|J'[achète] du pain à la boulangerie.|I buy bread at the bakery.
travailler|Elle [travaille] dans un hôpital.|She works in a hospital.
`),
  words: toSentences(`
nourriture|La [nourriture] est très bonne ici.|The food is very good here.
repas|Le dîner est le [repas] du soir.|Dinner is the evening meal.
petit-déjeuner|Je prends le [petit-déjeuner] à sept heures.|I have breakfast at seven.
déjeuner|Le [déjeuner] est servi à midi.|Lunch is served at noon.
dîner|Merci pour ce délicieux [dîner].|Thank you for this delicious dinner.
goûter|Les enfants prennent leur [goûter] à quatre heures.|The children have their snack at four.
dessert|Qu'est-ce qu'il y a comme [dessert] ?|What is there for dessert?
plat|Quel est le [plat] du jour ?|What is the dish of the day?
recette|Tu me donnes la [recette] ?|Will you give me the recipe?
pain|Le [pain] est encore chaud.|The bread is still warm.
baguette|Une [baguette], s'il vous plaît.|A French stick, please.
croissant|Je voudrais un [croissant] au beurre.|I would like a butter croissant.
beurre|Il met du [beurre] sur sa tartine.|He puts butter on his bread.
confiture|J'adore la [confiture] de fraises.|I love strawberry jam.
miel|Je mets du [miel] dans mon thé.|I put honey in my tea.
œuf|Il me faut un [œuf] pour la recette.|I need an egg for the recipe.
fromage|En France, on mange du [fromage] après le plat.|In France, cheese is eaten after the main dish.
lait|Il n'y a plus de [lait] dans le frigo.|There's no milk left in the fridge.
yaourt|Je prends un [yaourt] en dessert.|I'll have a yoghurt for dessert.
crème|Tu veux de la [crème] sur les fraises ?|Do you want cream on the strawberries?
viande|Elle ne mange pas de [viande].|She doesn't eat meat.
bœuf|C'est un ragoût de [bœuf].|It's a beef stew.
veau|La blanquette de [veau] est un plat classique.|Veal stew in white sauce is a classic dish.
porc|Il ne mange pas de [porc].|He doesn't eat pork.
agneau|À Pâques, nous mangeons de l'[agneau].|At Easter we eat lamb.
poulet|Le dimanche, on prépare un [poulet] rôti.|On Sundays we make a roast chicken.
dinde|La [dinde] est un plat de Noël.|Turkey is a Christmas dish.
canard|Le [canard] à l'orange est délicieux.|Duck with orange is delicious.
jambon|Un sandwich au [jambon], s'il vous plaît.|A ham sandwich, please.
saucisse|Il fait griller des [saucisses].|He is grilling sausages.
steak|Je voudrais mon [steak] bien cuit.|I'd like my steak well done.
saumon|Le [saumon] fumé est cher.|Smoked salmon is expensive.
thon|J'ajoute du [thon] à la salade.|I add tuna to the salad.
crevette|Il y a des [crevettes] dans la salade.|There are prawns in the salad.
huître|On mange des [huîtres] en hiver.|People eat oysters in winter.
moule|Les [moules] sont servies avec des frites.|The mussels are served with chips.
légume|Il faut manger des [légumes].|You need to eat vegetables.
pomme de terre|Épluche les [pommes de terre].|Peel the potatoes.
tomate|La [tomate] est bien mûre.|The tomato is nice and ripe.
carotte|Les lapins aiment les [carottes].|Rabbits like carrots.
oignon|L'[oignon] me fait pleurer.|The onion makes me cry.
ail|Il y a beaucoup d'[ail] dans cette sauce.|There's a lot of garlic in this sauce.
salade|Je prépare une [salade] verte.|I'm making a green salad.
concombre|Coupe le [concombre] en rondelles.|Cut the cucumber into slices.
courgette|La soupe de [courgettes] est légère.|Courgette soup is light.
aubergine|L'[aubergine] est violette.|The aubergine is purple.
poivron|J'achète un [poivron] rouge.|I'm buying a red pepper.
champignon|Une omelette aux [champignons], s'il vous plaît.|A mushroom omelette, please.
chou|La soupe au [chou] sent fort.|Cabbage soup has a strong smell.
chou-fleur|Elle fait un gratin de [chou-fleur].|She is making cauliflower cheese.
épinards|Les enfants n'aiment pas les [épinards].|Children don't like spinach.
haricot|Les [haricots] verts sont frais.|The green beans are fresh.
petits pois|Je sers le poulet avec des [petits pois].|I serve the chicken with peas.
lentille|La soupe de [lentilles] est nourrissante.|Lentil soup is filling.
maïs|Il y a du [maïs] dans la salade.|There's sweetcorn in the salad.
poireau|On fait une soupe aux [poireaux].|We're making leek soup.
radis|Les [radis] se mangent avec du beurre.|Radishes are eaten with butter.
citrouille|On creuse une [citrouille] pour Halloween.|We carve a pumpkin for Halloween.
fruit|Quel est ton [fruit] préféré ?|What is your favourite fruit?
pomme|La [pomme] est rouge.|The apple is red.
poire|Cette [poire] est très juteuse.|This pear is very juicy.
banane|Le singe mange une [banane].|The monkey is eating a banana.
orange|Je presse une [orange].|I'm squeezing an orange.
citron|Ajoute un peu de [citron].|Add a little lemon.
fraise|Les [fraises] arrivent au printemps.|Strawberries arrive in spring.
framboise|La tarte aux [framboises] est prête.|The raspberry tart is ready.
cerise|Nous cueillons des [cerises].|We're picking cherries.
pêche|La [pêche] est un fruit d'été.|The peach is a summer fruit.
abricot|La confiture d'[abricot] est sucrée.|Apricot jam is sweet.
prune|Les [prunes] sont mûres.|The plums are ripe.
raisin|On fait le vin avec du [raisin].|Wine is made from grapes.
melon|Un [melon] bien frais, c'est bon en été.|A chilled melon is nice in summer.
pastèque|La [pastèque] contient beaucoup d'eau.|Watermelon contains a lot of water.
ananas|J'aime l'[ananas] frais.|I like fresh pineapple.
mangue|La [mangue] est très parfumée.|The mango is very fragrant.
pamplemousse|Le [pamplemousse] est un peu amer.|Grapefruit is a bit bitter.
noix|Je mets des [noix] dans la salade.|I put walnuts in the salad.
noisette|L'écureuil cache une [noisette].|The squirrel is hiding a hazelnut.
amande|Ce gâteau est aux [amandes].|This is an almond cake.
riz|Le [riz] cuit pendant dix minutes.|The rice cooks for ten minutes.
pâtes|Ce soir, on mange des [pâtes].|We're having pasta tonight.
pâte|Laisse reposer la [pâte].|Let the dough rest.
farine|Il faut de la [farine] pour le gâteau.|You need flour for the cake.
sucre|Tu prends du [sucre] dans ton café ?|Do you take sugar in your coffee?
sel|La soupe manque de [sel].|The soup needs salt.
poivre|Ajoute du sel et du [poivre].|Add salt and pepper.
épice|Le curry contient beaucoup d'[épices].|Curry contains many spices.
moutarde|La [moutarde] de Dijon est forte.|Dijon mustard is strong.
huile|Je fais revenir les légumes dans l'[huile].|I fry the vegetables in oil.
vinaigre|Il faut de l'huile et du [vinaigre].|You need oil and vinegar.
sauce|La [sauce] est à part.|The sauce is on the side.
soupe|Attention, la [soupe] est chaude.|Careful, the soup is hot.
frites|Un steak avec des [frites].|Steak and chips.
gâteau|Elle prépare un [gâteau] au chocolat.|She is making a chocolate cake.
tarte|La [tarte] aux pommes sort du four.|The apple tart is coming out of the oven.
tartine|Il trempe sa [tartine] dans le café.|He dips his bread and butter in his coffee.
crêpe|À la Chandeleur, on fait des [crêpes].|At Candlemas we make pancakes.
glace|Je voudrais une [glace] à la vanille.|I'd like a vanilla ice cream.
chocolat|Ce [chocolat] fond dans la bouche.|This chocolate melts in the mouth.
bonbon|L'enfant demande un [bonbon].|The child asks for a sweet.
biscuit|Prends un [biscuit] avec ton thé.|Have a biscuit with your tea.
sandwich|J'achète un [sandwich] pour midi.|I'm buying a sandwich for lunch.
morceau|Un [morceau] de fromage, s'il vous plaît.|A piece of cheese, please.
tranche|Je coupe une [tranche] de pain.|I cut a slice of bread.
goût|Cette soupe a un [goût] étrange.|This soup has a strange taste.
odeur|J'adore l'[odeur] du café.|I love the smell of coffee.
faim|J'ai très [faim].|I'm very hungry.
soif|Il fait chaud et j'ai [soif].|It's hot and I'm thirsty.
`),
};
