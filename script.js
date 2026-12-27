
const startScreen = document.getElementById("start-screen");
const answer = document.getElementById("answer");
const submit = document.querySelector(".dive");
const score = document.getElementById("score");
let scoreValue = 0
const depth = document.getElementById("depth");
let depthValue = 0
const timer = document.getElementById("timer");
const answerFeedback = document.getElementById("answer-feedback");
const QUESTION_TIME_SECONDS = 24;
let timerInterval = null;
let pendingSpellcheck = null;
let question = document.getElementById("question")
let currentQuestion = 1
let promptTop = document.getElementById("prompt-top")
let promptQuestion = document.getElementById("prompt-question")

answer.addEventListener("input", function() {
    pendingSpellcheck = null;
    clearAnswerFeedback();
});

document.getElementById("daily-btn").addEventListener("click", function() {
    startGame("daily");
});

document.getElementById("unlimited-btn").addEventListener("click", function() {
    startGame("unlimited");
});

const howToPlayButton = document.getElementById("how-to-play-btn");
const howToPlayPopup = document.getElementById("how-to-play-popup");
const closeHowToPlayButton = document.getElementById("close-how-to-play");

function closeHowToPlay() {
    howToPlayPopup.style.display = "none";
    howToPlayPopup.setAttribute("aria-hidden", "true");
    howToPlayButton.focus();
}

howToPlayButton.addEventListener("click", function() {
    howToPlayPopup.style.display = "flex";
    howToPlayPopup.setAttribute("aria-hidden", "false");
    closeHowToPlayButton.focus();
});

closeHowToPlayButton.addEventListener("click", closeHowToPlay);

howToPlayPopup.addEventListener("click", function(event) {
    if (event.target === howToPlayPopup) {
        closeHowToPlay();
    }
});

document.addEventListener("keydown", function(event) {
    if (event.key === "Escape" && howToPlayPopup.style.display === "flex") {
        closeHowToPlay();
    }
});

function startGame(mode) {
    startScreen.style.display = "none";

    if (mode === "daily") {
        questionOrder = [...dailyQuestions];
    }
    else if (mode === "unlimited") {
        questionOrder = questionBank.map((question, index) =>
            question.number || index + 1
        );
        for (let i = questionOrder.length - 1; i > 0; i--) {
            const randomIndex = Math.floor(Math.random() * (i + 1));
            [questionOrder[i], questionOrder[randomIndex]] =
                [questionOrder[randomIndex], questionOrder[i]];
        }
        questionOrder = questionOrder.slice(0, 7);
    }
    
    currentQuestion = 0;
    scoreValue = 0;
    depthValue = 0;

    score.textContent = scoreValue;
    depth.textContent = depthValue;

    answer.value = "";
    pendingSpellcheck = null;
    clearAnswerFeedback();

    nextQuestion();


}


document.getElementById("answerForm").addEventListener("submit", submitCurrentAnswer);

function continueQuestion() {
   document.getElementById("resultPopup").style.display = "none";
   if (currentQuestion < questionOrder.length) {
        nextQuestion();
   } else {
       finishGame();
   }
   
}

function startQuestionTimer() {
    clearInterval(timerInterval);
    let timeRemaining = QUESTION_TIME_SECONDS;
    timer.textContent = timeRemaining;

    timerInterval = setInterval(function() {
        timeRemaining -= 1;
        timer.textContent = timeRemaining;

        if (timeRemaining === 0) {
            clearInterval(timerInterval);
            timerInterval = null;
            showPopup(
                "TIME'S UP",
                0,
                "Time ran out. You earned no points.",
                "TIME'S UP"
            );
        }
    }, 1000);
}

function finishGame() {
    clearInterval(timerInterval);
    timerInterval = null;
    document.getElementById("game").style.display = "none";


    const results = document.getElementById("finalResults");


    results.style.display = "flex";


    document.getElementById("finalScore").textContent = scoreValue;


    document.getElementById("finalDepth").textContent = depthValue;


    let finalRank;
    let description;
    let rankColor;


    if (scoreValue < 140) {
        finalRank = "PEASANT";
        description = "A humble journey. Keep exploring!";
        rankColor = "grey";
    }


    else if (scoreValue < 280) {
        finalRank = "SERVANT";
        description = "You're beginning to make your mark!";
        rankColor = "green";
    }


    else if (scoreValue < 420) {
        finalRank = "MIDDLE CLASS";
        description = "A respectable journey through history!";
        rankColor = "red";
    }


    else if (scoreValue < 560) {
        finalRank = "NOBILE";
        description = "You've gained considerable historical knowledge!";
        rankColor = "purple";
    }


    else {
        finalRank = "MONARCH";
        description = "An outstanding journey through AP World History!";
        rankColor = "gold";
    }


    document.getElementById("finalRank").textContent = finalRank;


    document.getElementById("finalRank").style.color = rankColor;


    document.getElementById("finalDescription").textContent = description;
}

function restartGame() {
    location.reload();
}


function nextQuestion(event) {    
    currentQuestion += 1

    if (currentQuestion > questionOrder.length) {
        return;
    }

    let questionNumber = questionOrder[currentQuestion - 1];

    const questionData = questionBank.find((question, index) =>
        (question.number || index + 1) === questionNumber
    );
    question.textContent = questionData ? questionData.prompt : "";
    promptQuestion.textContent = `PROMPT ${currentQuestion} OF ${questionOrder.length}`;
    promptTop.textContent = `PROMPT ${currentQuestion} OF ${questionOrder.length}`;

    answer.value = "";
    answer.disabled = false;
    submit.disabled = false;
    pendingSpellcheck = null;
    clearAnswerFeedback();
    startQuestionTimer();
}


function showPopup(rank, points, description, meters) {
   clearInterval(timerInterval);
   timerInterval = null;
   answer.disabled = true;
   submit.disabled = true;
   pendingSpellcheck = null;
   clearAnswerFeedback();

   document.getElementById("rankTitle").textContent = rank;


   document.getElementById("rankTitle").style.color =
       rank == "PEASANT" ? "grey" :
       rank == "SERVANT" ? "green" :
       rank == "MIDDLE CLASS" ? "red" :
       rank == "NOBILE" ? "purple" :
       rank == "MONARCH" ? "gold" : "black";


   const pointsElement = document.getElementById("pointsEarned");


   pointsElement.textContent = `+${points} PTS`
   pointsElement.style.display = "block";


   document.getElementById("pointsEarned").style.display = "block";


   document.getElementById("rankDescription").textContent =
       description;


   document.getElementById("resultTitle").textContent =
       meters;


   document.getElementById("resultPopup").style.display = "flex";
}

const answerTierSettings = [
    {
        key: "planktons",
        award: plankton,
        rank: "PEASANT",
        points: 10,
        description: "Only an answer suitable for a peasant"
    },
    {
        key: "schoolers",
        award: schooler,
        rank: "SERVANT",
        points: 30,
        description: "Many become servants, few excel beyond it"
    },
    {
        key: "rares",
        award: rare,
        rank: "MIDDLE CLASS",
        points: 60,
        description: "Pretty impressive, you are doing well"
    },
    {
        key: "deepCuts",
        award: deepCut,
        rank: "NOBILE",
        points: 85,
        description: "An upper class answer, truly noble"
    },
    {
        key: "krillions",
        award: krillion,
        rank: "MONARCH",
        points: 100,
        description: "You are the king, all hail you"
    }
];

function submitCurrentAnswer(event) {
    event.preventDefault();

    if (pendingSpellcheck) {
        if (!pendingSpellcheck.applied) {
            answer.value = pendingSpellcheck.answer;
            pendingSpellcheck.applied = true;
            clearAnswerFeedback();
            answer.focus();
            return;
        }
        pendingSpellcheck = null;
    }

    const questionNumber = questionOrder[currentQuestion - 1];
    const questionData = questionBank.find((question, index) =>
        (question.number || index + 1) === questionNumber
    );

    if (!questionData) {
        console.error(`No answer data configured for question ${questionNumber}`);
        return;
    }

    const userAnswer = answer.value.trim().toLowerCase();
    let matchedAnswer = userAnswer;
    let matchedTier = answerTierSettings.find(tier =>
        questionData[tier.key].some(candidate => candidate.toLowerCase() === userAnswer)
    );

    if (!matchedTier) {
        const correctedAnswer = questionData.corrections[userAnswer] || userAnswer;
        matchedTier = answerTierSettings.find(tier =>
            questionData[tier.key].some(candidate => candidate.toLowerCase() === correctedAnswer)
        );
        if (matchedTier) {
            matchedAnswer = correctedAnswer;
        }
    }

    if (matchedTier) {
        pendingSpellcheck = null;
        clearAnswerFeedback();
        matchedTier.award();
        showPopup(
            matchedTier.rank,
            matchedTier.points,
            matchedTier.description,
            matchedAnswer.toUpperCase()
        );
        answer.value = "";
        return;
    }

    const containedMatch = findContainedAnswer(questionData, userAnswer);
    if (containedMatch) {
        offerSpellcheckCorrection(containedMatch.answer);
        return;
    }

    const fuzzyMatch = findClosestAnswer(questionData, userAnswer);
    if (fuzzyMatch) {
        offerSpellcheckCorrection(fuzzyMatch.answer);
        return;
    }

    pendingSpellcheck = null;
    setAnswerFeedback("No echo. Please try again.", "incorrect");
    console.log(userAnswer);
}

function setAnswerFeedback(message, type) {
    answerFeedback.textContent = message;
    answerFeedback.classList.remove("spellcheck", "incorrect");
    answerFeedback.classList.add(type);
    answerFeedback.classList.add("visible");
}

function clearAnswerFeedback() {
    answerFeedback.textContent = "";
    answerFeedback.classList.remove("visible", "spellcheck", "incorrect");
}

function offerSpellcheckCorrection(correctedAnswer) {
    pendingSpellcheck = {
        answer: correctedAnswer,
        applied: false
    };
    setAnswerFeedback(
        `Did you mean "${correctedAnswer}"? Press DIVE.`,
        "spellcheck"
    );
}

function findContainedAnswer(questionData, userAnswer) {
    const matches = new Map();

    function addMatch(phrase, canonicalAnswer) {
        const normalizedPhrase = phrase.toLowerCase();
        if (!containsWholePhrase(userAnswer, normalizedPhrase)) {
            return;
        }

        const tier = answerTierSettings.find(answerTier =>
            questionData[answerTier.key].some(
                candidate => candidate.toLowerCase() === canonicalAnswer.toLowerCase()
            )
        );
        if (!tier) {
            return;
        }

        const key = `${tier.key}:${canonicalAnswer.toLowerCase()}`;
        const match = { tier, answer: canonicalAnswer, phraseLength: normalizedPhrase.length };
        if (!matches.has(key) || matches.get(key).phraseLength < match.phraseLength) {
            matches.set(key, match);
        }
    }

    for (const tier of answerTierSettings) {
        for (const candidate of questionData[tier.key]) {
            addMatch(candidate, candidate);
        }
    }

    for (const [alias, canonicalAnswer] of Object.entries(questionData.corrections)) {
        addMatch(alias, canonicalAnswer);
    }

    const allMatches = [...matches.values()];
    if (allMatches.length === 0) {
        return null;
    }

    const longestMatchLength = Math.max(...allMatches.map(match => match.phraseLength));
    const longestMatches = allMatches.filter(match => match.phraseLength === longestMatchLength);
    const uniqueMatches = new Map(
        longestMatches.map(match => [`${match.tier.key}:${match.answer.toLowerCase()}`, match])
    );

    return uniqueMatches.size === 1 ? uniqueMatches.values().next().value : null;
}

function containsWholePhrase(text, phrase) {
    let matchIndex = text.indexOf(phrase);

    while (matchIndex !== -1) {
        const characterBefore = text[matchIndex - 1];
        const characterAfter = text[matchIndex + phrase.length];
        const isWordCharacter = character => character && /[a-z0-9]/i.test(character);

        if (!isWordCharacter(characterBefore) && !isWordCharacter(characterAfter)) {
            return true;
        }

        matchIndex = text.indexOf(phrase, matchIndex + 1);
    }

    return false;
}

function findClosestAnswer(questionData, userAnswer) {
    let closestMatch = null;
    let closestDistance = Infinity;
    let ambiguousMatch = false;

    function considerMatch(distance, tier, answer, reference) {
        const maxEditDistance = reference.length <= 5 ? 1 : 2;
        if (distance > maxEditDistance) {
            return;
        }

        if (distance < closestDistance) {
            closestMatch = { tier, answer };
            closestDistance = distance;
            ambiguousMatch = false;
        } else if (distance === closestDistance && closestMatch.tier !== tier) {
            ambiguousMatch = true;
        }
    }

    for (const tier of answerTierSettings) {
        for (const candidate of questionData[tier.key]) {
            considerMatch(
                getEditDistance(userAnswer, candidate.toLowerCase()),
                tier,
                candidate,
                candidate
            );
        }

        for (const [correctionAlias, correctedAnswer] of Object.entries(questionData.corrections)) {
            const canonicalAnswer = questionData[tier.key].find(
                candidate => candidate.toLowerCase() === correctedAnswer.toLowerCase()
            );
            if (!canonicalAnswer) {
                continue;
            }

            considerMatch(
                getEditDistance(userAnswer, correctionAlias.toLowerCase()),
                tier,
                canonicalAnswer,
                correctionAlias
            );
        }
    }

    return ambiguousMatch ? null : closestMatch;
}

function getEditDistance(first, second) {
    let previousRow = Array.from({ length: second.length + 1 }, (_, index) => index);

    for (let firstIndex = 1; firstIndex <= first.length; firstIndex++) {
        const currentRow = [firstIndex];

        for (let secondIndex = 1; secondIndex <= second.length; secondIndex++) {
            const substitutionCost =
                first[firstIndex - 1] === second[secondIndex - 1] ? 0 : 1;

            currentRow[secondIndex] = Math.min(
                currentRow[secondIndex - 1] + 1,
                previousRow[secondIndex] + 1,
                previousRow[secondIndex - 1] + substitutionCost
            );
        }

        previousRow = currentRow;
    }

    return previousRow[second.length];
}


function plankton() {
   scoreValue += 10
   score.textContent = scoreValue
   depthValue += 100
   depth.textContent = depthValue
}
function schooler() {
   scoreValue += 30
   score.textContent = scoreValue
   depthValue += 300
   depth.textContent = depthValue
  
}
function rare() {
   scoreValue += 60
   score.textContent = scoreValue
   depthValue += 600
   depth.textContent = depthValue
  
}
function deepCut() {
   scoreValue += 85
   score.textContent = scoreValue
   depthValue += 850
   depth.textContent = depthValue
}
function krillion() {
   scoreValue += 100
   score.textContent = scoreValue
   depthValue += 1000
   depth.textContent = depthValue
  
}


const questionOne = "Name a major world empire introduced in unit 1 of AP World History"


const questionOnePlanktons = ["ottoman empire", "mongol empire", "song dynasty"]
const questionOneSchoolers = ["ming dynasty", "safavid empire", "mughal empire", "mali empire", "ghana empire"]
const questionOneRares = ["aztec empire", "inca empire", "songhai empire"]
const questionOneDeepCuts = ["khmer empire", "vijayanagara empire"]
const questionOneKrillions = ["mahajapit empire", "srivijaya empire"]
const questionOneCorrections = {
   "song" : "song dynasty",
   "mongol" : "mongol empire",
   "mongols" : "mongol empire",
   "ottoman" : "ottoman empire",
   "ottomans" : "ottoman empire",
   "ghana" : "ghana empire",
   "mali": "mali empire",
   "mughal": "mughal empire",
   "mughals": "mughal empire",
   "safavid": "safavid empire",
   "safavids": "safavid empire",
   "ming": "ming dynasty",
   "aztec": "aztec empire",
   "aztecs": "aztec empire",
   "songhai": "songhai empire",
   "inca": "inca empire",
   "incas": "inca empire",
   "khmer": "khmer empire",
   "khmers": "khmer empire",
   "srivijaya": "srivijaya empire",
   "srivijayas": "srivijaya empire",
   "mahajapit": "mahajapit empire",
   "mahajapits": "mahajapit empire"


}
const questionTwo = "Name a good traded on the Silk Road";
const questionTwoPlanktons = ["spices", "silk"]
const questionTwoSchoolers = ["horses", "paper", "tea", "porcelain", "slaves", "paper", "oil", "cotton", "gold"]
const questionTwoRares = ["glass", "jade", "precious stones", "lacquer", "livestock", "weapons", "medicine", "herbs", "food", "drinks"]
const questionTwoDeepCuts = ["wool", "ivory", "gunpowder"]
const questionTwoKrillions = ["rhubarb", "musk"]
const questionTwoCorrections = {
   "spice":"spices",
   "horse": "horses",
   "enslaved people":"slaves",
   "slave":"slaves",
   "printing press":"paper",
   "oils":"oil",
   "wools":"wool",
   "cottons":"cotton",
   "glassware":"glass",
   "glasses":"glass",
   "jades":"jade",
   "diamond":"precious stones",
   "diamonds":"precious stones",
   "lapis":"precious stones",
   "lapis lazuli":"precious stones",
   "rubies":"precious stones",
   "ruby":"precious stones",
   "sapphire":"precious stones",
   "sapphires":"precious stones",
   "spinel":"precious stones",
   "spinels":"precious stones",
   "emerald":"precious stones",
   "emeralds":"precious stones",
   "carnelian":"precious stones"
}

const questionThree = "Name a belief system or philosophy (1200-1750 CE)"

const questionThreePlanktons = ["christianity", "islam"]
const questionThreeSchoolers = ["hinduism", "buddhism", "confucianism", "liberalism", "republicanism", "nationalism"]
const questionThreeRares = ["sikhism", "judaism", "shinto", "daoism", "converatism", "secularism", "deism", "rationalism", "mercantilism", "neo-confucianism"]
const questionThreeDeepCuts = ["animism", "zoroastrianism", "jainism", "socialism", "utilitarianism", "feminism", "athiesm", "empiricism"]
const questionThreeKrillions = ["vodun", "enlightenment humanism"]
const questionThreeCorrections = {
   "muslim":"islam",
   "christ":"christianity",
   "christian":"christianity",
   "catholic":"christianity",
   "catholicism":"christianity",
   "anglican":"christianity",
   "lutheran":"christianity",
   "protestant":"christianity",
   "protestantism":"christianity",
   "hindu":"hinduism",
   "buddha":"buddhism",
   "buddhist":"buddhism",
   "neo-buddhism":"buddhism",
   "confucian":"confucianism",
   "liberalist":"liberalism",
   "liberal":"liberalism",
   "republican":"republicanism",
   "republicanist":"republicanism",
   "national":"nationalism",
   "sikh":"sikhism",
   "sikhist":"sikhism",
   "jewish":"judaism",
   "jew":"judaism",
   "jews":"judaism",
   "taoism":"daoism",
   "daoist":"daoism",
   "taoist":"daoism",
   "conversatist":"conservatism",
   "conservative":"conservatism",
   "secular":"secularism",
   "secularist":"secularism",
   "deist":"deism",
   "rationalist":"rationalism",
   "rational":"rationalism",
   "mercantilist":"mercantilism",
   "neo confucianism":"neo-confucianism",
   "neo confucian":"neo-confucianism",
   "neo-confucian":"neo-confucianism",
   "animist":"animism",
   "zoroastrianist":"zoroastrianism",
   "zoroastrian":"zoroastrianism",
   "jainist":"jainism",
   "social":"socialism",
   "socialist":"socialism",
   "utilitarianist":"utilitarianism",
   "utilitarian":"utilitarianism",
   "feminist":"feminism",
   "athiest":"athiesm",
   "vodunism":"vodun",
   "humanism":"enlightenment humanism",
   "human":"enlightenment humanism",
   "humanist":"enlightenment humanism",
   "enlightenment-humanism":"enlightenment humanism",
   "empiricist":"empiricism",
}

const questionFour = "Name a direct effect of the Columbian Exchange (1-2 word maximum)";

const questionFourPlanktons = ["smallpox", "slavery", "disease"]
const questionFourSchoolers = ["potatoes", "maize", "syphilis", "slave trade", "population growth", "food surplus"]
const questionFourRares = ["tobacco", "christianity", "sugar", "tomatoes", "chattel slavery", "african diaspora", "middle passage"]
const questionFourDeepCuts = ["measles", "malaria", "deforestation", "livestock", "cacao", "coffee", "great dying", "caste system","horses"]
const questionFourKrillions = ["influenza", "religious syncreticism"]
const questionFourCorrections = {
   "smallpox spread":"smallpox",
   "slave": "slavery",
   "death": "disease",
   "disease spread":"disease",
   "disease spreading":"disease",
   "potato": "potatoes",
   "corn": "maize",
   "syphilis spread":"syphilis",
   "transatlantic slave trade":"slave trade",
   "population boom":"population growth",
   "population expansion":"population growth",
   "food":"food surplus",
   "christianity spread":"christianity",
   "catholicism":"christianity",
   "cathollics":"christianity",
   "catholic":"christianity",
   "syncretic religions":"religious syncreticism",
   "syncreticism":"religious syncreticism",
   "syncretic":"religious syncreticism",
   "horse":"horses",
   "tomato":"tomatoes",
   "chattel":"chattel slavery",
   "chattel-slavery":"chattel slavery",
   "diaspora":"african diaspora",
   "measles spread":"measles",
   "malaria spread":"malaria",
   "forest removal":"deforestation",
   "cows":"livestock",
   "cow":"livestock",
   "pigs":"livestock",
   "sheep":"livestock",
   "chicken":"livestock",
   "chickens":"livestock",
   "animals":"livestock",
   "chocolate":"cacao",
   "cocoa":"cacao",
   "coffee beans":"coffee",
   "caste":"caste system",
   "casta":"caste system",
   "casta system":"caste system",
   "influenza spread":"influenza",
}

const questionFive = "Name a means of transportation,such as horse (1200-1750 CE)"

const questionFivePlanktons = ["ship", "horse", "camel", "foot"]
const questionFiveSchoolers = ["canoe", "junk", "caravel", "wagon", "donkey"]
const questionFiveRares = ["dhow", "sled", "elephant", "chariot", "galleon", "fluyt", "carrack", "mule","oxen","human porters","caravan", "cart", "sledge"]
const questionFiveDeepCuts = ["palanquin", "reed boat", "river barge", "ox cart", "gondola","ferry"]
const questionFiveKrillions = ["dog sled", "coracle"]
const questionFiveCorrections = {
   "horses":"horse",
   "boat":"ship",
   "boats":"ship",
   "ships":"ship",
   "camels":"camel",
   "walk":"foot",
   "walking":"foot",
   "feet":"foot",
   "canoes":"canoe",
   "junk ship":"junk",
   "junks":"junk",
   "caravel ship":"caravel",
   "caravels":"caravel",
   "wagons":"wagon",
   "donkeys":"donkey",
   "dhow ship":"dhow",
   "sleds":"sled",
   "elephants":"elephant",
   "chariots":"chariot",
   "galleons":"galleon",
   "fluyt ship":"fluyt",
   "fluyts":"fluyt",
   "carrack ship":"carrack",
   "mules":"mule",
   "ox":"oxen",
   "human":"human porters",
   "humans":"human porters",
   "slaves":"human porters",
   "enslaved people":"human porters",
   "slave":"human porters",
   "enslaved persons":"human porters"




}

const questionSix = "Name a good traded in the Indian Ocean Network"

const questionSixPlanktons = ["spices", "textiles", "silk"]
const questionSixSchoolers = ["porcelain", "pepper", "gold", "ivory", "rice" ]
const questionSixRares = ["horses","frankincense", "myrrh", "cloves", "nutmeg",   "cinnamon", "ceramics",]
const questionSixDeepCuts = ["pearls", "cowrie shells", "sandalwood", "indigo dye", "camphor", "hardwoods", "timber", "mace"]
const questionSixKrillions = ["tortoiseshell", "ambergris", "benzoin", "dragon's blood resin", "champa rice"]
const questionSixCorrections = {
"spice" : "spices",
"textile" : "textiles",
"porcelains" : "porcelain",
"peppers" : "pepper",
"golds" : "gold",
"rices" : "rice",
"horse" : "horses",
"frankincenses" : "frankincense",
"myrh" : "myrrh",
"clove" : "cloves",
"nutmegs": "nutmeg",
"cinnamons": "cinnamon",
"ceramic":"ceramics",
"pearl":"pearls",
"shells" : "cowrie shells",
"wood" : "sandalwood",
"sandal-wood": "sandalwood",
"dye" : "indigo dye",
"indigo" : "indigo dye",
"hard wood" : "hardwoods",
"woods" : "hardwoods",
"maces" : "mace",
"tortoise shell" : "tortoiseshell",
"shell" : "tortoiseshell",
"shells" : "toirtoiseshell",
"amber" : "ambergris",
"dragon" : "dragon's blood resin",
"dragon's blood" : "dragon's blood resin",
"dragon's resin": "dragon's blood resin",
"blood resin" : "dragon's blood resin",
"resin":"dragon's blood resin",
"dragon blood resin": "dragon's blood resin",
"dragon blood": "dragon's blood resin",
"champa" : "champa rice",

}

const questionSeven = "Name a labor system (AP World Units 1-5)";

const questionSevenPlanktons = [
    "serfdom",
    "slavery",
    "wage labor",
    "child labor",
    "peasant labor",
    "plantation labor"
]


const questionSevenSchoolers = [
    "chattel slavery",
    "corvée labor",
    "factory labor",
    "artisan labor",
    "domestic labor",
    "convict labor",
    "sharecropping",
    "debt peonage"
]

const questionSevenRares = [
    "manorial system",
    "feudal system",
    "encomienda system",
    "repartimiento system",
    "mit'a system",
    "devshirme system",
    "hacienda system",
    "guild system",
    "indentured servitude",
    "caste system"
]


const questionSevenDeepCuts = [
    "coolie labor",
    "tribute labor",
    "caravan labor",
    "maritime labor",
    "janissary system",
    "contract labor"
]


const questionSevenKrillions = [
    "second serfdom",
    "atlantic slavery",
    "colonial mit'a",
    "rotational labor",
    "forced migration"
]


const questionSevenCorrections = {
    "manorial" : "manorial system",
    "manor" : "manorial system",
    "feudal" : "feudal system",
    "feudalism" : "feudal system",
    "manorialism" : "manorial system",
    "caste" : "caste system",
    "casta" : "caste system",
    "casta system": "caste system",
    "serf": "serfdom",
    "peasants": "peasant labor",
    "wages": "wage labor",
    "plantations": "plantation labor",
    "slave":"slavery",
    "slaves": "slavery",
    "corvee": "corvée labor",
    "encomienda": "encomienda system",
    "repartimiento": "repartimiento system",
    "mita": "mit'a system",
    "mit'a" : "mit'a system",
    "devshirme": "devshirme system",
    "hacienda": "hacienda system",
    "guilds": "guild system",
    "indentured": "indentured servitude",
    "coolies": "coolie labor",
    "tribute": "tribute labor",
    "caravan": "caravan labor",
    "janissaries": "janissary system",
    "janissary" : "janissary system",
    "contract": "contract labor",
    "sharecropper": "sharecropping",
    "debt": "debt peonage",
    "factory": "factory labor",
    "artisan": "artisan labor",
    "domestic": "domestic labor",
    "convicts": "convict labor",
    "migration":"forced migration",
}

const questionEight = "Name a body of water (relevant to AP World)";

const questionEightPlanktons = [
    "atlantic ocean",
    "pacific ocean",
    "indian ocean",
    
]

const questionEightSchoolers = [
    "mediterranean sea",
    "caribbean sea",
    "red sea",
    "black sea",
    
]

const questionEightRares = [
    "arabian sea",
    "south china sea",
    "persian gulf",,
    "baltic sea",
    
]

const questionEightDeepCuts = [
    "caspian sea",
    "north sea",
    "bay of bengal",
    "gulf of mexico",
    "gulf of guinea",
    "sea of japan",
    "adriatic sea",
    "sea of azov",
    "aral sea",
    "java sea",
    "andaman sea",
    "mozambique channel",
    "bering sea",
    "sulu sea",
    "gulf of aden"
]

const questionEightKrillions = [
    "timor sea",
    "flores sea",
    "celebes sea",
    "labrador sea",
    "laccadive sea",
    "gulf of bothnia",
    "sea of marmara",
    "gulf of oman",
    "strait of malacca"
]

const questionEightCorrections = {
    "atlantic": "atlantic ocean",
    "atlanticocean": "atlantic ocean",
    "pacific": "pacific ocean",
    "pacific ocean": "pacific ocean",
    "indian": "indian ocean",
    "indian ocean": "indian ocean",
    "mediterranean": "mediterranean sea",
    "med sea": "mediterranean sea",
    "mediterranian": "mediterranean sea",
    "mediterranian sea": "mediterranean sea",
    "caribbean": "caribbean sea",
    "red": "red sea",
    "redsea": "red sea",
    "black": "black sea",
    "blacksea": "black sea",
    "arabian": "arabian sea",
    "arabiansea": "arabian sea",
    "south china": "south china sea",
    "south china seas": "south china sea",
    "scs": "south china sea",
    "persian": "persian gulf",
    "arabian gulf": "persian gulf",
    "the gulf": "persian gulf",
    "baltic": "baltic sea",
    "caspian": "caspian sea",
    "north": "north sea",
    "northsea": "north sea",
    "bengal": "bay of bengal",
    "bay of bengal": "bay of bengal",
    "bengal bay": "bay of bengal",
    "gulf of mexico": "gulf of mexico",
    "mexican gulf": "gulf of mexico",
    "gulf of guiena": "gulf of guinea",
    "guinea gulf": "gulf of guinea",
    "gulf of guinea": "gulf of guinea",
    "sea of japan": "sea of japan",
    "japan sea": "sea of japan",
    "east sea": "sea of japan",
    "adriatic": "adriatic sea",
    "sea of azov": "sea of azov",
    "azov sea": "sea of azov",
    "aral": "aral sea",
    "java": "java sea",
    "andaman": "andaman sea",
    "mozambique": "mozambique channel",
    "mozambique channel": "mozambique channel",
    "bering": "bering sea",
    "sulu": "sulu sea",
    "gulf of aden": "gulf of aden",
    "aden gulf": "gulf of aden",
    "timor": "timor sea",
    "flores": "flores sea",
    "celebes": "celebes sea",
    "macassar sea": "celebes sea",
    "labrador": "labrador sea",
    "laccadive": "laccadive sea",
    "lakshadweep sea": "laccadive sea",
    "gulfofbothnia": "gulf of bothnia",
    "bothnia": "gulf of bothnia",
    "bothnian gulf": "gulf of bothnia",
    "seaofmarmara": "sea of marmara",
    "marmara sea": "sea of marmara",
    "marmara": "sea of marmara",
    "gulfofoman": "gulf of oman",
    "oman gulf": "gulf of oman",
    "malacca" : "strait of malacca",
    "malaccan strait" : "strait of malacca",
    "malacca strait" : "strait of malacca",
}

const questionNine = "Name a cash crop (1200–1750 CE)";

const questionNinePlanktons = [
    "sugar",
    "tobacco",
    "cotton"
]

const questionNineSchoolers = [
    "sugarcane",
    "coffee",
    "cacao",
    "cocoa",
    
]

const questionNineRares = [
    "indigo",
    "rice",
    "tea",
    "silk",
    "nutmeg",
    "cloves",
    "cinnamon",
    "black pepper",
    "pepper",
    "vanilla",
    "opium",
    "hemp",
    "flax",
    "wheat",
    "wine",
    "grapes",
    "olives",
    "olive oil"
]

const questionNineDeepCuts = [
    "cochineal",
    "ginger",
    "rubber",
    "mace",
    "saffron",
    "cardamom",
    "turmeric",
    "palm oil",
    "sisal",
    "logwood",
    "campeche wood",
    "madder",
    "chilli peppers",
    "chili peppers",
    "cayenne",
    "paprika",
    "allspice",
    "star anise",
    "hops",
    "jute",
    "mahogany",
    "brazilwood",
    "pau-brasil",
    "yerba mate",
    "cinchona",
    "quinine",
    "quinine bark",
    "frankincense",
    "myrrh",
    "gum arabic",
    "sandalwood",
    "kola nut",
    "coca",
    "henna",
    "camphor"
]

const questionNineKrillions = [
    "guaiacum",
    "sappanwood",
    "achiote",
    "annatto",
    "woad",
    "cassia",
    "galangal",
    "sarsaparilla",
    "ipecac",
    "ipecacuanha",
    "jalap",
    "copal",
    "dragon's blood",
    "benzoin",
    "patchouli",
    "asafoetida",
    "cubeb",
    "grains of paradise",
    "melegueta pepper",
    "orchil",
    "weld",
    "safflower",
    "betel nut",
    "areca nut",
    "khat"
]

const questionNineCorrections = {
    "sugar cane": "sugarcane",
    "sugarcane": "sugarcane",
    "sugar cane juice": "sugar",
    "cane sugar": "sugar",
    "tobaco": "tobacco",
    "tabacco": "tobacco",
    "cotten": "cotton",
    "coffee beans": "coffee",
    "coffee bean": "coffee",
    "coffe": "coffee",
    "black tea": "tea",
    "green tea": "tea",
    "teas": "tea",
    "chocolate": "cacao",
    "chocolate bean": "cacao",
    "cacao bean": "cacao",
    "cacao beans": "cacao",
    "cocoa beans": "cocoa",
    "cocoa bean": "cocoa",
    "cocoa": "cocoa",
    "rice crop": "rice",
    "mulberry silk": "silk",
    "raw silk": "silk",
    "nutmeg seed": "nutmeg",
    "clove": "cloves",
    "clove spice": "cloves",
    "cinnimon": "cinnamon",
    "peppercorn": "black pepper",
    "blackpepper": "black pepper",
    "peppercorns": "pepper",
    "vanila": "vanilla",
    "heroine": "opium",
    "hemp fiber": "hemp",
    "linen": "flax",
    "linen flax": "flax",
    "wheat grain": "wheat",
    "grape": "grapes",
    "grape vine": "grapes",
    "vineyard": "grapes",
    "olive": "olives",
    "olive oil": "olive oil",
    "cochineal dye": "cochineal",
    "ginger root": "ginger",
    "natural rubber": "rubber",
    "rubber tree": "rubber",
    "nutmeg mace": "mace",
    "mace spice": "mace",
    "saffran": "saffron",
    "cardamon": "cardamom",
    "cardamon spice": "cardamom",
    "turmeric root": "turmeric",
    "palm oil": "palm oil",
    "palmolive": "palm oil",
    "agave": "sisal",
    "log wood": "logwood",
    "campeche": "campeche wood",
    "campechewood": "campeche wood",
    "madder root": "madder",
    "chile peppers": "chili peppers",
    "chile pepper": "chili peppers",
    "chilli pepper": "chilli peppers",
    "chilli": "chili peppers",
    "chili": "chili peppers",
    "hot peppers": "chili peppers",
    "red pepper": "paprika",
    "cayenne pepper": "cayenne",
    "all spice": "allspice",
    "star-anise": "star anise",
    "jute fiber": "jute",
    "brazil wood": "brazilwood",
    "brazilwood": "brazilwood",
    "pau brasil": "pau-brasil",
    "pau brasil wood": "pau-brasil",
    "yerba": "yerba mate",
    "mate": "yerba mate",
    "maté": "yerba mate",
    "cinchona bark": "cinchona",
    "quinine bark": "quinine bark",
    "kino": "dragon's blood",
    "gum arabic": "gum arabic",
    "arabic gum": "gum arabic",
    "acacia gum": "gum arabic",
    "kola": "kola nut",
    "coca leaves": "coca",
    "coca leaf": "coca",
    "henna dye": "henna",
    "camphor tree": "camphor",
    "guayac": "guaiacum",
    "guaiac": "guaiacum",
    "lignum vitae": "guaiacum",
    "sappan": "sappanwood",
    "sapanwood": "sappanwood",
    "achiote seeds": "achiote",
    "annato": "annatto",
    "annatto seeds": "annatto",
    "woad plant": "woad",
    "cassia bark": "cassia",
    "galanga": "galangal",
    "sarsaparilla root": "sarsaparilla",
    "ipecac root": "ipecac",
    "ipecacuanha": "ipecacuanha",
    "ipecacuanha root": "ipecacuanha",
    "jalap root": "jalap",
    "copal resin": "copal",
    "dragons blood": "dragon's blood",
    "dragonsblood": "dragon's blood",
    "dragon blood": "dragon's blood",
    "benzoin resin": "benzoin",
    "asafoetida resin": "asafoetida",
    "hing": "asafoetida",
    "tailed pepper": "cubeb",
    "grain of paradise": "grains of paradise",
    "grains paradise": "grains of paradise",
    "melegueta": "melegueta pepper",
    "melegueta seeds": "melegueta pepper",
    "grains of paradise pepper": "melegueta pepper",
    "archil": "orchil",
    "orcill": "orchil",
    "weld plant": "weld",
    "safflower dye": "safflower",
    "betel": "betel nut",
    "areca": "areca nut",
    "qat": "khat"
}

const questionTen = "Name a trade city (1200–1750 CE)";

const questionTenPlanktons = [
    
    "constantinople",
    "istanbul",
    
    
]

const questionTenSchoolers = [
    
    "baghdad",
    "timbuktu",
   
]

const questionTenRares = [
    "venice",
    "beijing",
    "cairo",
    "london",
    "paris",
    "rome",
    "moscow",
    "delhi",
    "samarkand",
    "kashgar",
    
]

const questionTenDeepCuts = [
    "malacca",
    "melaka",
    "calicut",
    "kozhikode",
    "kilwa",
    "kilwa kisiwani",
    "mombasa",
    "zanzibar",
    "canton",
    "guangzhou",
    "manila",
    "amsterdam",
    "lisbon",
    "seville",
    "mecca",
    "damascus",
    "tenochtitlan",
    "mexico city",
    "hormuz",
    "ormus",
    "surat",
    "goa",
    "batavia",
    "jakarta",
    "nagasaki",
    "dejima",
    "macau",
    "macao",
    "hangzhou",
    "quanzhou",
    "zayton",
    "genoa",
    "florence",
    "bruges",
    "antwerp",
    "novgorod",
    "kiev",
    "kyiv",
    "alexandria",
    "tunis",
    "fez",
    "gao",
    "jenne",
    "djenne",
    "potosi",
    "lima",
    "havana",
    "veracruz",
    "acapulco",
]

const questionTenKrillions = [
    "bukhara",
    "khiva",
    "merv",
    "nishapur",
    "tabriz",
    "isfahan",
    "aleppo",
    "trebizond",
    "trabzon",
    "caffa",
    "kaffa",
    "astrakhan",
    "kazan",
    "aden",
    "muscat",
    "mocha",
    "mogadishu",
    "sofala",
    "cambay",
    "khambhat",
    "masulipatnam",
    "pondicherry",
    "madras",
    "chennai",
    "calcutta",
    "kolkata",
    "palembang",
    "banten",
    "aceh",
    "ayutthaya",
    "champa",
    "hoi an",
    "sakai",
    "osaka",
    "kyoto",
    "lubeck",
    "hamburg",
    "danzig",
    "gdansk",
    "cadiz",
    "cartagena",
    "portobelo",
    "salvador",
    "bahia",
    "rio de janeiro",
    "elmina",
    "cape coast",
    "luanda",
    "cusco",
    "cuzco",
    "dunhuang",
    "turpan",
    "khotan",
    "balkh",
    "herat",
    "urgench",
    "sarai",
    "tana",
    "soldaia",
    "sudak",
    "sinope",
    "basra",
    "siraf",
    "sohar",
    "qalhat",
    "salalah",
    "zeila",
    "berbera",
    "pate",
    "lamu",
    "malindi",
    "gedi",
    "quelimane",
    "chaul",
    "dabhol",
    "cannanore",
    "kannur",
    "cochin",
    "kochi",
    "nagapattinam",
    "pulicat",
    "hugli",
    "hooghly",
    "chittagong",
    "pegu",
    "bago",
    "syriam",
    "thanlyin",
    "mergui",
    "tenasserim",
    "patani",
    "pattani",
    "makassar",
    "ternate",
    "tidore",
    "banda neira",
    "ambon",
    "gresik",
    "tuban",
    "demak",
    "vijaya",
    "qui nhon",
    "thang long",
    "hanoi",
    "hirado",
    "hakata",
    "fukuoka",
    "naha",
    "ryukyu",
    "visby",
    "bergen",
    "ouidah",
    "whydah",
    "bonny",
    "calabar",
    "taghaza",
    "sijilmasa",
    "walata",
    "oualata",
    "awdaghost",
    "tadmekka",
    "niani",
    "kano",
    "katsina",
    "agadez",
    "bilma",
    "huancavelica",
    "zacatecas",
    "guanajuato",
    "oruro",
    "callao",
    "chagres",
    "nombre de dios",
    "campeche",
    "recife",
    "pernambuco"
]

const questionTenCorrections = {
    "venezia": "venice",
    "venice city": "venice",
    "byzantium": "constantinople",
    "constantinopel": "constantinople",
    "konstantinopel": "constantinople",
    "konstantinoupolis": "constantinople",
    "istanboul": "istanbul",
    "stamboul": "istanbul",
    "islambol": "istanbul",
    "bagdad": "baghdad",
    "baghdad city": "baghdad",
    "tombouctou": "timbuktu",
    "timbuctoo": "timbuktu",
    "peking": "beijing",
    "peiping": "beijing",
    "pekin": "beijing",
    "al qahira": "cairo",
    "al-qahira": "cairo",
    "londres": "london",
    "roma": "rome",
    "samarqand": "samarkand",
    "samarkand city": "samarkand",
    "kashi": "kashgar",
    "malacca": "malacca",
    "melaka city": "melaka",
    "calicut city": "calicut",
    "calicut/kozhikode": "calicut",
    "kilwa kisiwani": "kilwa kisiwani",
    "zanzibar city": "zanzibar",
    "canton city": "canton",
    "guangzhou city": "guangzhou",
    "manila city": "manila",
    "lisbona": "lisbon",
    "sevilla": "seville",
    "makkah": "mecca",
    "makka": "mecca",
    "al makka": "mecca",
    "dimashq": "damascus",
    "damaskus": "damascus",
    "mexico": "mexico city",
    "ciudad de mexico": "mexico city",
    "tenochtitlán": "tenochtitlan",
    "ormuz": "hormuz",
    "hormuz island": "hormuz",
    "khambhat": "khambhat",
    "cambay": "cambay",
    "batavia jakarta": "batavia",
    "nagasaki city": "nagasaki",
    "deshima": "dejima",
    "de shima": "dejima",
    "macau": "macau",
    "macao": "macao",
    "hang chow": "hangzhou",
    "hangchow": "hangzhou",
    "chuan chou": "quanzhou",
    "ch'uan-chou": "quanzhou",
    "zaitun": "zayton",
    "zaitun port": "zayton",
    "genova": "genoa",
    "brugge": "bruges",
    "antwerpen": "antwerp",
    "novgorod the great": "novgorod",
    "kyiv city": "kyiv",
    "kiew": "kiev",
    "iskandariya": "alexandria",
    "alexandria egypt": "alexandria",
    "tunis city": "tunis",
    "fes": "fez",
    "djenne": "djenne",
    "djenné": "djenne",
    "jenne-jeno": "jenne",
    "potosi": "potosi",
    "potosí": "potosi",
    "habana": "havana",
    "veracruz city": "veracruz",
    "acapulco de juarez": "acapulco",
    "bukhara city": "bukhara",
    "bukhoro": "bukhara",
    "merv city": "merv",
    "nishapur city": "nishapur",
    "neishabur": "nishapur",
    "neishapur": "nishapur",
    "tabriz city": "tabriz",
    "esfahan": "isfahan",
    "aleppo city": "aleppo",
    "trapezunt": "trebizond",
    "trapezus": "trebizond",
    "trabzon city": "trabzon",
    "kaffa": "kaffa",
    "caffa": "caffa",
    "feodosia": "caffa",
    "astrakhan city": "astrakhan",
    "qazan": "kazan",
    "aden city": "aden",
    "masqat": "muscat",
    "mokha": "mocha",
    "mukha": "mocha",
    "mogadishu city": "mogadishu",
    "mogadiscio": "mogadishu",
    "sofala coast": "sofala",
    "khambhat gulf": "khambhat",
    "cambay gulf": "cambay",
    "masulipatam": "masulipatnam",
    "machilipatnam": "masulipatnam",
    "puducherry": "pondicherry",
    "madras city": "madras",
    "chennai city": "chennai",
    "calcutta city": "calcutta",
    "palembang city": "palembang",
    "bantam": "banten",
    "aceh besar": "aceh",
    "ayutthaya city": "ayutthaya",
    "hoi-an": "hoi an",
    "hoian": "hoi an",
    "lübeck": "lubeck",
    "luebeck": "lubeck",
    "hamburg city": "hamburg",
    "danzig": "danzig",
    "gdańsk": "gdansk",
    "cadiz city": "cadiz",
    "cádiz": "cadiz",
    "cartagena de indias": "cartagena",
    "portobello": "portobelo",
    "são salvador": "salvador",
    "salvador da bahia": "salvador",
    "rio": "rio de janeiro",
    "rio de janeiro city": "rio de janeiro",
    "el mina": "elmina",
    "cape coast castle": "cape coast",
    "luanda city": "luanda",
    "qosqo": "cusco",
    "cuzco": "cuzco",
    "dun-huang": "dunhuang",
    "turfān": "turpan",
    "khotan city": "khotan",
    "balkh city": "balkh",
    "herat city": "herat",
    "urgench city": "urgench",
    "old urgench": "urgench",
    "saray": "sarai",
    "sarai batu": "sarai",
    "soldaia": "soldaia",
    "sudak city": "sudak",
    "sinop": "sinope",
    "basrah": "basra",
    "siraf port": "siraf",
    "suhar": "sohar",
    "qalhat port": "qalhat",
    "salalah port": "salalah",
    "zeila port": "zeila",
    "saylac": "zeila",
    "berbera port": "berbera",
    "pate island": "pate",
    "lamu island": "lamu",
    "malindi city": "malindi",
    "gedi ruins": "gedi",
    "quelimane port": "quelimane",
    "chaul port": "chaul",
    "dabhol port": "dabhol",
    "cannanore": "cannanore",
    "kannur city": "kannur",
    "cochin": "cochin",
    "kochi city": "kochi",
    "nagapattinam port": "nagapattinam",
    "pulicat lake": "pulicat",
    "hugli river": "hugli",
    "hooghly river": "hooghly",
    "chattogram": "chittagong",
    "pagu": "pegu",
    "bago city": "bago",
    "syriam port": "syriam",
    "thanlyin city": "thanlyin",
    "mergui port": "mergui",
    "tenasserim coast": "tenasserim",
    "patani city": "patani",
    "pattani city": "pattani",
    "makassar city": "makassar",
    "ternate island": "ternate",
    "tidore island": "tidore",
    "banda islands": "banda neira",
    "banda neira island": "banda neira",
    "amboyna": "ambon",
    "gresik city": "gresik",
    "tuban city": "tuban",
    "demak city": "demak",
    "vijaya city": "vijaya",
    "qui nhon city": "qui nhon",
    "thang-long": "thang long",
    "hanoi city": "hanoi",
    "hirado island": "hirado",
    "hakata bay": "hakata",
    "naha city": "naha",
    "ryukyu islands": "ryukyu",
    "visby city": "visby",
    "bergen city": "bergen",
    "oudjah": "ouidah",
    "whydah": "whydah",
    "uidah": "ouidah",
    "bonny city": "bonny",
    "calabar city": "calabar",
    "taghaza salt mines": "taghaza",
    "sijilmasa": "sijilmasa",
    "walata": "walata",
    "oualata": "oualata",
    "awdaghost": "awdaghost",
    "tadmekka": "tadmekka",
    "niani city": "niani",
    "kano city": "kano",
    "katsina city": "katsina",
    "agadez city": "agadez",
    "bilma oasis": "bilma",
    "huancavelica city": "huancavelica",
    "zacatecas city": "zacatecas",
    "guanajuato city": "guanajuato",
    "oruro city": "oruro",
    "callao port": "callao",
    "chagres river": "chagres",
    "nombre de dios port": "nombre de dios",
    "campeche city": "campeche",
    "recife city": "recife",
    "pernambuco city": "pernambuco"
}

const questionEleven = "Name a land-based empire (1450-1750)";

const questionElevenPlanktons = [
    "ottoman empire",
    "ottomans",
    "mughal empire",
    "mughals",
    "spanish empire",
    "spain",
    "british empire",
    "britain",
    "england",
    "french empire",
    "france"
]

const questionElevenSchoolers = [
    "qing dynasty",
    "qing",
    "russian empire",
    "russia",
    "ming dynasty",
    "ming",
]

const questionElevenRares = [
    "safavid empire",
    "safavids",
    "tokugawa shogunate",
    "tokugawa",
    "japan",
    "aztec empire",
    "aztecs",
    "mexica",
    "inca empire",
    "incas",
    "portuguese empire",
    "portugal",
    "dutch empire",
    "netherlands",
    "songhai empire",
    "songhai",
    "mali empire",
    "mali"
]

const questionElevenDeepCuts = [
    "holy roman empire",
    "habsburg empire",
    "habsburgs",
    "polish-lithuanian commonwealth",
    "poland-lithuania",
    "kingdom of kongo",
    "kongo",
    "joseon dynasty",
    "joseon",
    "korea",
    "maratha empire",
    "marathas",
    "manchu empire",
    "manchus",
    "later jin",
    "vijayanagara empire",
    "vijayanagara",
    "ethiopian empire",
    "ethiopia",
    "abyssinia",
    "swedish empire",
    "sweden",
    "mughal-maratha",
    
]

const questionElevenKrillions = [
    "asante empire",
    "ashanti",
    "kingdom of dahomey",
    "dahomey",
    "oyo empire",
    "oyo",
    "kingdom of benin",
    "benin",
    "ayutthaya kingdom",
    "ayutthaya",
    "siam",
    "sultanate of aceh",
    "aceh",
    "omani empire",
    "oman",
    "mughal bengal",
    "bengal subah",
    "timurid empire",
    "timurids",
    "uzbek khanate",
    "khanate of bukhara",
    "bukhara",
    "crimean khanate",
    "kazakh khanate",
    "dzungar khanate",
    "zungar khanate",
    "tibetan empire",
    "ganden phodrang",
    "dai viet",
    "vietnam",
    "toungoo dynasty",
    "taungoo",
    "burma",
    "myanmar",
    "mataram sultanate",
    "mataram",
    "sultanate of sennar",
    "funj sultanate",
    "bornu empire",
    "kanem-bornu",
    "hausa kingdoms",
    "hausaland",
    "kingdom of ndongo",
    "ndongo",
    "mutapa empire",
    "monomotapa",
    "rozvi empire",
    "luba empire",
    "lunda empire",
    "kingdom of buganda",
    "buganda",
    "merina kingdom",
    "madagascar",
    "adal sultanate",
    "ajuuraan sultanate",
    "ajuran",
    "sultanate of brunei",
    "brunei",
    "sultanate of sulu",
    "sulu",
    "sultanate of maguindanao",
    "sultanate of banten",
    "banten",
    "sultanate of johor",
    "johor",
    "lan xang",
    "laos",
    "kingdom of kandy",
    "kandy",
    "kingdom of mysore",
    "mysore",
    "sikh confederacy",
    "dal khalsa",
    "ahom kingdom",
    "assam",
    "kingdom of nepal",
    "gorkha kingdom",
    "khanate of khiva",
    "khiva",
    "khanate of kokand",
    "kokand",
    "kalmyk khanate",
    "nogai horde",
    "kingdom of kartli",
    "kingdom of kakheti",
    "georgia",
    "principality of transylvania",
    "transylvania",
    "zaporozhian cossacks",
    "cossack hetmanate",
    "iroquois confederacy",
    "haudenosaunee",
    "comanche empire",
    "comancheria",
    "mapuche"
]

const questionElevenCorrections = {
    "ottoman": "ottoman empire",
    "ottoman turks": "ottoman empire",
    "osmanli": "ottoman empire",
    "osmanlı": "ottoman empire",
    "moghul empire": "mughal empire",
    "mogul empire": "mughal empire",
    "moguls": "mughals",
    "moghuls": "mughals",
    "moghul": "mughal empire",
    "mogul": "mughal empire",
    "ch'ing dynasty": "qing dynasty",
    "ching dynasty": "qing dynasty",
    "ching": "qing",
    "manchu qing": "qing dynasty",
    "tsardom of russia": "russian empire",
    "russian tsardom": "russian empire",
    "muscovy": "russia",
    "moscovite empire": "russian empire",
    "ming empire": "ming dynasty",
    "ming china": "ming dynasty",
    "castilian empire": "spanish empire",
    "imperio español": "spanish empire",
    "great britain": "britain",
    "british": "british empire",
    "uk": "britain",
    "united kingdom": "britain",
    "united kingdom of great britain": "britain",
    "france empire": "french empire",
    "safavid": "safavid empire",
    "safawi empire": "safavid empire",
    "safawid empire": "safavid empire",
    "safavids empire": "safavid empire",
    "edo shogunate": "tokugawa shogunate",
    "tokugawa bakufu": "tokugawa shogunate",
    "tokugawa japan": "tokugawa shogunate",
    "aztec": "aztec empire",
    "aztec triple alliance": "aztec empire",
    "mexica empire": "aztec empire",
    "mexicas": "mexica",
    "tawantinsuyu": "inca empire",
    "tahuantinsuyo": "inca empire",
    "tawantinsuyu empire": "inca empire",
    "portuguese": "portuguese empire",
    "dutch": "dutch empire",
    "dutch republic": "dutch empire",
    "united provinces": "dutch empire",
    "united provinces of the netherlands": "dutch empire",
    "holland": "netherlands",
    "songhay empire": "songhai empire",
    "songhay": "songhai",
    "mali": "mali empire",
    "hre": "holy roman empire",
    "h.r.e.": "holy roman empire",
    "holy roman empire of the german nation": "holy roman empire",
    "habsburgs empire": "habsburg empire",
    "habsburg": "habsburg empire",
    "polish lithuanian commonwealth": "polish-lithuanian commonwealth",
    "polish-lithuanian": "polish-lithuanian commonwealth",
    "poland lithuania": "poland-lithuania",
    "polish-lithuania": "poland-lithuania",
    "plc": "polish-lithuanian commonwealth",
    "kongo kingdom": "kingdom of kongo",
    "kingdom of congo": "kingdom of kongo",
    "congo kingdom": "kingdom of kongo",
    "choson dynasty": "joseon dynasty",
    "chosun dynasty": "joseon dynasty",
    "choson": "joseon",
    "chosun": "joseon",
    "yi dynasty": "joseon dynasty",
    "korean joseon": "joseon dynasty",
    "maratha": "maratha empire",
    "maratha confederacy": "maratha empire",
    "maratha confederation": "maratha empire",
    "manchu": "manchu empire",
    "manchu dynasty": "manchu empire",
    "jin dynasty": "later jin",
    "later jin dynasty": "later jin",
    "vijayanagar empire": "vijayanagara empire",
    "vijayanagar": "vijayanagara",
    "abyssinian empire": "ethiopian empire",
    "abyssinians": "abyssinia",
    "swedish": "swedish empire",
    "mughal maratha": "mughal-maratha",
    "mughal maratha alliance": "mughal-maratha",
    "mughal-maratha alliance": "mughal-maratha",
    "ashanti empire": "asante empire",
    "asante": "asante empire",
    "dahomean kingdom": "kingdom of dahomey",
    "dahomey kingdom": "kingdom of dahomey",
    "oyo": "oyo empire",
    "benin empire": "kingdom of benin",
    "bini kingdom": "kingdom of benin",
    "ayutthaya": "ayutthaya kingdom",
    "kingdom of ayutthaya": "ayutthaya kingdom",
    "thai kingdom of ayutthaya": "ayutthaya kingdom",
    "siamese kingdom": "siam",
    "aceh sultanate": "sultanate of aceh",
    "acehnese sultanate": "sultanate of aceh",
    "sultanate of oman": "omani empire",
    "omani sultanate": "omani empire",
    "bengal": "bengal subah",
    "subah of bengal": "bengal subah",
    "mughal subah of bengal": "mughal bengal",
    "timuirid empire": "timurid empire",
    "timurid": "timurid empire",
    "timurid dynasty": "timurid empire",
    "timur": "timurids",
    "uzbek": "uzbek khanate",
    "bukhara khanate": "khanate of bukhara",
    "khanate of bukhara": "khanate of bukhara",
    "crimea khanate": "crimean khanate",
    "crimean tatar khanate": "crimean khanate",
    "kazakh": "kazakh khanate",
    "zungar": "zungar khanate",
    "dzungaria": "dzungar khanate",
    "tibet": "tibetan empire",
    "ganden phodrang government": "ganden phodrang",
    "dai- viet": "dai viet",
    "đại việt": "dai viet",
    "annam": "dai viet",
    "vietnamese empire": "dai viet",
    "toungoo": "toungoo dynasty",
    "taungoo dynasty": "toungoo dynasty",
    "burmese empire": "toungoo dynasty",
    "burma": "burma",
    "mynamar": "myanmar",
    "mataram": "mataram sultanate",
    "sennar sultanate": "sultanate of sennar",
    "sennar": "sultanate of sennar",
    "funj": "funj sultanate",
    "kingdom of funj": "funj sultanate",
    "bornu": "bornu empire",
    "kanem bornu": "kanem-bornu",
    "kanem bornu empire": "kanem-bornu",
    "hausa states": "hausa kingdoms",
    "hausa city states": "hausa kingdoms",
    "hausas": "hausa kingdoms",
    "ndongo kingdom": "kingdom of ndongo",
    "ngola": "kingdom of ndongo",
    "mutapa": "mutapa empire",
    "mwene mutapa": "mutapa empire",
    "monomotapa empire": "mutapa empire",
    "rozvi": "rozvi empire",
    "luba": "luba empire",
    "lunda": "lunda empire",
    "buganda kingdom": "kingdom of buganda",
    "merina": "merina kingdom",
    "kingdom of merina": "merina kingdom",
    "malagasy kingdom": "merina kingdom",
    "madagascar kingdom": "merina kingdom",
    "adal": "adal sultanate",
    "ajuuraan": "ajuuraan sultanate",
    "ajuran sultanate": "ajuuraan sultanate",
    "bruneian empire": "sultanate of brunei",
    "brunei sultanate": "sultanate of brunei",
    "sulu sultanate": "sultanate of sulu",
    "maguindanao sultanate": "sultanate of maguindanao",
    "banten sultanate": "sultanate of banten",
    "johor sultanate": "sultanate of johor",
    "lan chang": "lan xang",
    "lan sang": "lan xang",
    "kingdom of lan xang": "lan xang",
    "sri lanka": "kingdom of kandy",
    "kandyan kingdom": "kingdom of kandy",
    "mysore kingdom": "kingdom of mysore",
    "kingdom of mysore": "kingdom of mysore",
    "sikh empire": "sikh confederacy",
    "dal khalsa confederacy": "dal khalsa",
    "ahom": "ahom kingdom",
    "ahom kingdom of assam": "ahom kingdom",
    "nepal kingdom": "kingdom of nepal",
    "gorkha": "gorkha kingdom",
    "gorkha empire": "gorkha kingdom",
    "khiva khanate": "khanate of khiva",
    "kokand khanate": "khanate of kokand",
    "kalmykia": "kalmyk khanate",
    "kalmyk": "kalmyk khanate",
    "nogai": "nogai horde",
    "kartli": "kingdom of kartli",
    "kakheti": "kingdom of kakheti",
    "kingdom of georgia": "georgia",
    "transylvanian principality": "principality of transylvania",
    "zaporozhian host": "zaporozhian cossacks",
    "zaporozhian cossack": "zaporozhian cossacks",
    "hetmanate": "cossack hetmanate",
    "cossack hetmanate": "cossack hetmanate",
    "iroquois": "iroquois confederacy",
    "haudenosaunee confederacy": "haudenosaunee",
    "comanche": "comanche empire",
    "comancheria empire": "comancheria",
    "mapuches": "mapuche"
}

const questionTwelve = "Name a trade tax (1200 - 1750 CE)";

const questionTwelvePlanktons = [
    "import tax",
    "export tax",
    
    
]

const questionTwelveSchoolers = [
    "tariff",
    "tariffs",
    "customs duty",
    "customs",
    "toll",
    "tolls",
    "tribute",
]

const questionTwelveRares = [
    "navigation acts",
    "tea tax",
    "molasses act",
    "mit'a",
    "mita",
    "excise tax",
    "excise",
    "labor",
    "jizya",
  
]

const questionTwelveDeepCuts = [
    "alcabala",
    "quinto",
    "royal fifth",
    "fifth",
    "mercantilist tariff",
    "protective tariff",
    "embargo",
    "quota",
    "transit tax",
    "transit duty",
    "port duty",
   
]

const questionTwelveKrillions = [
    "sound dues",
    "sundzoll",
    "canton system duties",
    "hoppo",
    "dahomey customs",
    "anchorage fee",
    "tonnage",
    "poundage",
    "tonnage and poundage",
    "stapelrecht",
    "staple right",
    "octroi",
    "gabelle",
    "salt tax",
    "ushr",
    "tamga",
    "baj",
    "damgha",
    "averia",
    "almojarifazgo",
    "maksa",
    "maks",
    "mukus",
    "qubchur",
    "chungi",
    "rahdari",
    "zakat al-tijarah",
    "peage",
    "tonlieu",
    "ungeld",
    "pfundzoll",
    "lastgeld",
    "kommerkion",
    "sisa",
    "diezmo",
    "portazgo",
    "pontazgo",
    "montazgo",
    "censo",
    "kapu",
    "bea",
    "cukai"
]

const questionTwelveCorrections = {
    "tea": "tea tax",
    "labor tax": "labor",
    "labor duties": "labor",
    "salt": "salt tax",
    "import duty": "import tax",
    "import duties": "import tax",
    "import tariff": "import tax",
    "export duty": "export tax",
    "export duties": "export tax",
    "export tariff": "export tax",
    "customs duties": "customs duty",
    "custom duty": "customs duty",
    "customs tax": "customs duty",
    "customs tariff": "customs duty",
    "customs fee": "customs duty",
    "border tax": "tariff",
    "border duty": "tariff",
    "trade duty": "tariff",
    "trade tariff": "tariff",
    "trade tax": "tariff",
    "tarif": "tariff",
    "tarrif": "tariff",
    "tarrifs": "tariffs",
    "toll fee": "toll",
    "road toll": "toll",
    "road tolls": "tolls",
    "road tax": "toll",
    "tribute tax": "tribute",
    "tribute payment": "tribute",
    "navigation act": "navigation acts",
    "british navigation acts": "navigation acts",
    "molasses": "molasses act",
    "molasses duties": "molasses act",
    "mita tax": "mit'a",
    "mit'a tax": "mit'a",
    "excise duty": "excise tax",
    "excise duties": "excise tax",
    "internal tax": "excise tax",
    "internal duty": "excise tax",
    "jizya tax": "jizya",
    "jizyah": "jizya",
    "jizyah tax": "jizya",
    "poll tax": "jizya",
    "alcabala tax": "alcabala",
    "alcavala": "alcabala",
    "alcavala tax": "alcabala",
    "sales tax": "alcabala",
    "quinto real": "quinto",
    "royal fifth tax": "royal fifth",
    "king's fifth": "royal fifth",
    "kings fifth": "royal fifth",
    "fifth tax": "fifth",
    "one fifth": "fifth",
    "one-fifth tax": "fifth",
    "20 percent tax": "royal fifth",
    "mercantilism tax": "mercantilist tariff",
    "mercantilist duties": "mercantilist tariff",
    "protective duties": "protective tariff",
    "protectionist tariff": "protective tariff",
    "trade embargo": "embargo",
    "import quota": "quota",
    "export quota": "quota",
    "transit toll": "transit duty",
    "transit tariff": "transit duty",
    "port tax": "port duty",
    "harbor duty": "port duty",
    "harbour duty": "port duty",
    "harbor dues": "port duty",
    "harbour dues": "port duty",
    "port dues": "port duty",
    "sound toll": "sound dues",
    "sound dues tax": "sound dues",
    "danish sound dues": "sound dues",
    "oresund toll": "sound dues",
    "sundzoll tax": "sundzoll",
    "canton duties": "canton system duties",
    "canton system duty": "canton system duties",
    "hoppo tax": "hoppo",
    "hoppo duty": "hoppo",
    "dahomey customs duty": "dahomey customs",
    "anchorage tax": "anchorage fee",
    "anchorage dues": "anchorage fee",
    "tonnage tax": "tonnage",
    "poundage tax": "poundage",
    "tonnage and poundage tax": "tonnage and poundage",
    "tonnage-poundage": "tonnage and poundage",
    "stapel right": "stapelrecht",
    "staple-right": "staple right",
    "staple law": "stapelrecht",
    "octroi tax": "octroi",
    "city toll": "octroi",
    "municipal customs": "octroi",
    "gabelle tax": "gabelle",
    "salt duty": "salt tax",
    "salt duties": "salt tax",
    "ushr tax": "ushr",
    "ushur": "ushr",
    "tamgha": "tamga",
    "tamga tax": "tamga",
    "damgha tax": "damgha",
    "avería": "averia",
    "averia tax": "averia",
    "almojarifazgo tax": "almojarifazgo",
    "maksa tax": "maksa",
    "maks tax": "maks",
    "mukus tax": "mukus",
    "qubchur tax": "qubchur",
    "qubcur": "qubchur",
    "chungi tax": "chungi",
    "road rahdari": "rahdari",
    "rahadari": "rahdari",
    "zakat al tijarah": "zakat al-tijarah",
    "zakat tijarah": "zakat al-tijarah",
    "commercial zakat": "zakat al-tijarah",
    "péage": "peage",
    "peage toll": "peage",
    "tonlieu tax": "tonlieu",
    "ungeld tax": "ungeld",
    "pfundzoll tax": "pfundzoll",
    "lastgeld tax": "lastgeld",
    "kommerkion tax": "kommerkion",
    "kommerchion": "kommerkion",
    "sisa tax": "sisa",
    "diezmo tax": "diezmo",
    "tithe": "diezmo",
    "portazgo tax": "portazgo",
    "port toll": "portazgo",
    "pontazgo tax": "pontazgo",
    "bridge toll": "pontazgo",
    "montazgo tax": "montazgo",
    "mountain toll": "montazgo",
    "censo tax": "censo",
    "kapu tax": "kapu",
    "bea tax": "bea",
    "cukai tax": "cukai",
    "customs": "customs duty"
}

const questionThirteen = "Name a form of government (1200 - 1450 CE)";

const questionThirteenPlanktons = [
    "monarchy",
    "republic",
    "democracy",
    "empire",
    
]

const questionThirteenSchoolers = [
    "oligarchy",
    "aristocracy",
    "tyranny",
    "anarchy",
    "dictatorship",
    
]

const questionThirteenRares = [
    "absolute monarchy",
    "theocracy",
    "feudalism",
    "caliphate",
    "sultanate",
    "shogunate",
    "khanate",
    "city-state",
    "imperialism",
    "direct democracy",
    
]

const questionThirteenDeepCuts = [
    "autocracy",
    "despotism",
    "meritocracy",
    "bureaucracy",
    "plutocracy",
    "confederation",
    "confederacy",
    "principality",
    "duchy",
    "emirate",
    "vassal state",
    "tributary state",
    "puppet state",
    "divine right monarchy",
    "merchant republic",
    "maritime republic",
    "imperial bureaucracy",
    "caesaropapism",
    "elective monarchy",
    "hereditary monarchy",
    "diarchy",
    "duarchy",
    "triumvirate",
    "stratocracy",
    "timocracy",
    "gerontocracy",
    "ochlocracy",
    "mob rule",
    "thalassocracy",
    "chiefdom",
    "tribalism",
    "matriarchy",
    "patriarchy",
    "manorialism",
    "seigniorialism",
    "bakufu",
    "papal state",
    "commune",
    "signoria"
]

const questionThirteenKrillions = [
    "mandala system",
    "segmentary state",
    "galactic polity",
    "hydraulic empire",
    "oriental despotism",
    "patrimonialism",
    "sultanism",
    "hierocracy",
    "ecclesiocracy",
    "kritarchy",
    "kraterocracy",
    "kratocracy",
    "nomocracy",
    "demarchy",
    "sortition",
    "tanistry",
    "appanage",
    "iqta system",
    "timar system",
    "kurultai",
    "ulus",
    "yassa",
    "veche",
    "podesta",
    "beylik",
    "atabegate"
]

const questionThirteenCorrections = {
    "kingdom": "monarchy",
    "monarchies": "monarchy",
    "royal government": "monarchy",
    "constitutional monarchy": "monarchy",
    "parliamentary monarchy": "monarchy",
    "republican government": "republic",
    "representative democracy": "democracy",
    "direct-democracy": "direct democracy",
    "people's government": "democracy",
    "empire government": "empire",
    "rule of the few": "oligarchy",
    "ruled by nobles": "aristocracy",
    "noble rule": "aristocracy",
    "cruel dictatorship": "tyranny",
    "tyrant rule": "tyranny",
    "no government": "anarchy",
    "stateless society": "anarchy",
    "dictatorial government": "dictatorship",
    "dictator rule": "dictatorship",
    "absolutism": "absolute monarchy",
    "absolute monarchies": "absolute monarchy",
    "theocratic government": "theocracy",
    "religious state": "theocracy",
    "religious government": "theocracy",
    "feudal government": "feudalism",
    "feudal system": "feudalism",
    "feudal society": "feudalism",
    "califate": "caliphate",
    "kaliphate": "caliphate",
    "caliphal state": "caliphate",
    "sultanate state": "sultanate",
    "turkish sultanate": "sultanate",
    "bakufu government": "shogunate",
    "shogun government": "shogunate",
    "shogunate": "shogunate",
    "kanate": "khanate",
    "khanate state": "khanate",
    "mongol khanate": "khanate",
    "city state": "city-state",
    "citystates": "city-state",
    "imperial rule": "imperialism",
    "imperial government": "imperialism",
    "rule from the center": "autocracy",
    "authoritarian government": "autocracy",
    "totalitarian government": "dictatorship",
    "despotism government": "despotism",
    "despotic rule": "despotism",
    "rule by the talented": "meritocracy",
    "merit based government": "meritocracy",
    "bureaucratic government": "bureaucracy",
    "bureaucratic state": "bureaucracy",
    "rule by the wealthy": "plutocracy",
    "wealth oligarchy": "plutocracy",
    "confederal government": "confederation",
    "confederate government": "confederacy",
    "princedom": "principality",
    "prince's territory": "principality",
    "duke's territory": "duchy",
    "duke state": "duchy",
    "amirate": "emirate",
    "emir state": "emirate",
    "vassal kingdom": "vassal state",
    "vassal": "vassal state",
    "tributary kingdom": "tributary state",
    "tributary country": "tributary state",
    "puppet government": "puppet state",
    "puppet kingdom": "puppet state",
    "divine right": "divine right monarchy",
    "divine monarchy": "divine right monarchy",
    "commercial republic": "merchant republic",
    "maritime republic": "maritime republic",
    "sea republic": "maritime republic",
    "imperial officialdom": "imperial bureaucracy",
    "civil service bureaucracy": "imperial bureaucracy",
    "caesaropapism": "caesaropapism",
    "caesaro-papism": "caesaropapism",
    "caesaropapacy": "caesaropapism",
    "elective monarchies": "elective monarchy",
    "elected monarch": "elective monarchy",
    "hereditary monarchies": "hereditary monarchy",
    "shared rule": "diarchy",
    "dual monarchy": "diarchy",
    "two rulers": "duarchy",
    "duumvirate": "duarchy",
    "triumvurate": "triumvirate",
    "three rulers": "triumvirate",
    "military rule": "stratocracy",
    "army government": "stratocracy",
    "rule of the wealthy": "timocracy",
    "property rule": "timocracy",
    "rule of elders": "gerontocracy",
    "elder rule": "gerontocracy",
    "mob rule": "mob rule",
    "rule by the mob": "ochlocracy",
    "sea empire": "thalassocracy",
    "naval empire": "thalassocracy",
    "maritime empire": "thalassocracy",
    "chiefdom": "chiefdom",
    "tribal state": "tribalism",
    "tribal society": "tribalism",
    "rule by women": "matriarchy",
    "female rule": "matriarchy",
    "rule by men": "patriarchy",
    "male rule": "patriarchy",
    "manor system": "manorialism",
    "lord and serf system": "manorialism",
    "seigneurialism": "seigniorialism",
    "lordship system": "seigniorialism",
    "bakufu": "bakufu",
    "papacy state": "papal state",
    "papal states": "papal state",
    "city commune": "commune",
    "communal government": "commune",
    "lordship": "signoria",
    "signory": "signoria",
    "signoria government": "signoria",
    "mandala": "mandala system",
    "mandala state": "mandala system",
    "segmentary": "segmentary state",
    "segmentary lineage state": "segmentary state",
    "galactic polity": "galactic polity",
    "galactic empires": "galactic polity",
    "hydraulic state": "hydraulic empire",
    "irrigation empire": "hydraulic empire",
    "oriental despot": "oriental despotism",
    "patrimonial state": "patrimonialism",
    "patrimonial rule": "patrimonialism",
    "rule by sultan": "sultanism",
    "religious rule": "hierocracy",
    "church rule": "ecclesiocracy",
    "rule by priests": "ecclesiocracy",
    "rule by judges": "kritarchy",
    "rule of the strong": "kraterocracy",
    "rule by force": "kratocracy",
    "rule of law": "nomocracy",
    "random government": "demarchy",
    "random selection": "sortition",
    "lottery government": "sortition",
    "tanistry": "tanistry",
    "appanage state": "appanage",
    "iqta": "iqta system",
    "iqta system": "iqta system",
    "timar": "timar system",
    "timar system": "timar system",
    "kuriltai": "kurultai",
    "great council": "kurultai",
    "tribal confederation": "ulus",
    "ulus state": "ulus",
    "yasa": "yassa",
    "mongol law code": "yassa",
    "town assembly": "veche",
    "novgorod veche": "veche",
    "podestà": "podesta",
    "podesta government": "podesta",
    "beglik": "beylik",
    "beylik state": "beylik",
    "principality of atabeg": "atabegate",
    "atabeg": "atabegate"
}

const questionFourteen = "Name a social class (1200 - 1750 CE)";

const questionFourteenPlanktons = [
    "king",
    "queen",
    "noble",
    "nobility",
    "knight",
    "peasant",

]

const questionFourteenSchoolers = [
    "samurai",
    "daimyo",
    "shogun",
    "serf",
    "slave",
    "merchant",
    "priest",
    "clergy",
    "warrior",
    "artisan",
    "craftsman"
]

const questionFourteenRares = [
    "brahmin",
    "kshatriya",
    "vaishya",
    "shudra",
    "untouchable",
    "dalit",
    "bourgeoisie",
    "lord",
    "vassal",
    "scholar-gentry",
    "gentry",
    "eunuch",
    "peninsulares",
    "peninsular",
    "creoles",
    "criollos",
    "mestizos",
    "mestizo",
    "mulattoes",
    "mulattos",
    "mulatto",
    "castas",
    "janissary",
    "janissaries",
    "devshirme",
    "mandarin",
    "ronin",
    "chonin",
    "peon",
    "indentured servant",
    "maroon",
    "maroons",
    "cossack",
    "cossacks",
    "boyar",
    "junkers",
    "junker",
    "patrician",
    "plebeian",
    "burgher",
    "yeoman",
    "squire",
    "monk",
    "nun",
    "friar",
    "dhimmi",
    "millet"
]

const questionFourteenDeepCuts = [
    "zambo",
    "zambos",
    "castizo",
    "morisco",
    "cholo",
    "pardo",
    "pardos",
    "ladino",
    "eta",
    "burakumin",
    "hinin",
    "kuge",
    "buke",
    "shi",
    "nong",
    "gong",
    "shang",
    "four occupations",
    "bannermen",
    "eight banners",
    "ashkeri",
    "askeri",
    "rayah",
    "reaya",
    "timariot",
    "sipahi",
    "manchu",
    "han",
    "cacique",
    "curaca",
    "kuraka",
    "mitayo",
    "yanacona",
    "hidalgos",
    "hidalgo",
    "grandee",
    "estates",
    "first estate",
    "second estate",
    "third estate",
    "villein",
    "freeman",
    "cotter",
    "bordar"
]

const questionFourteenKrillions = [
    "torna atras",
    "tente en el aire",
    "lobo",
    "coyote",
    "cambujo",
    "albarazado",
    "barcino",
    "chamizo",
    "salto atras",
    "no te entiendo",
    "ahi te estas",
    "jibaro",
    "chino",
    "chinos",
    "varna",
    "jati",
    "panchama",
    "avarna",
    "chandala",
    "harijan",
    "dvija",
    "twice-born",
    "khatri",
    "bania",
    "kayastha",
    "rajput",
    "maratha",
    "kunbi",
    "nayak",
    "vellalar",
    "nayar",
    "nair",
    "namboothiri",
    "ezhava",
    "paraiyar",
    "yangban",
    "chungin",
    "sangmin",
    "cheonmin",
    "baekjeong",
    "kisaeng",
    "nobi",
    "dvorianstvo",
    "odnodvortsy",
    "kholop",
    "smerd",
    "streltsy",
    "oprichnik",
    "szlachta",
    "magnate",
    "gentry-szlachta",
    "hobereaux",
    "robe nobility",
    "noblesse de robe",
    "sword nobility",
    "noblesse d'epee",
    "roturier",
    "sans-culotte",
    "caballeros",
    "ricos hombres",
    "infanzones",
    "converso",
    "marrano",
    "mudejar",
    "mozarab",
    "kizilbash",
    "ghulam",
    "mamluk",
    "kapikulu",
    "ulema",
    "ulama",
    "efendi",
    "rayya",
    "fellahin",
    "fellah"
]

const questionFourteenCorrections = {
    "kings": "king",
    "kingdom": "king",
    "monarch": "king",
    "monarchs": "king",
    "queens": "queen",
    "queen consort": "queen",
    "nobleman": "noble",
    "noblewoman": "noble",
    "nobles": "noble",
    "aristocrat": "nobility",
    "aristocrats": "nobility",
    "aristocracy": "nobility",
    "knights": "knight",
    "peasants": "peasant",
    "serfs": "serf",
    "enslaved person": "slave",
    "enslaved people": "slave",
    "enslaved persons": "slave",
    "slaves": "slave",
    "merchants": "merchant",
    "trader": "merchant",
    "traders": "merchant",
    "priesthood": "clergy",
    "priests": "priest",
    "cleric": "clergy",
    "clerics": "clergy",
    "warriors": "warrior",
    "soldier": "warrior",
    "soldiers": "warrior",
    "artisans": "artisan",
    "craftsmen": "craftsman",
    "craftsperson": "craftsman",
    "craftspeople": "craftsman",
    "samurais": "samurai",
    "daimyo": "daimyo",
    "daimyos": "daimyo",
    "shoguns": "shogun",
    "bramans": "brahmin",
    "braman": "brahmin",
    "brahmins": "brahmin",
    "kshatriyas": "kshatriya",
    "vaishyas": "vaishya",
    "shudras": "shudra",
    "untouchables": "untouchable",
    "dalits": "dalit",
    "untouchable caste": "dalit",
    "untouchable castes": "dalit",
    "merchant class": "bourgeoisie",
    "middle class": "bourgeoisie",
    "bourgeois": "bourgeoisie",
    "lords": "lord",
    "vassals": "vassal",
    "scholar gentry": "scholar-gentry",
    "scholar officials": "scholar-gentry",
    "literati": "scholar-gentry",
    "gentlemen": "gentry",
    "eunuchs": "eunuch",
    "peninsulares": "peninsular",
    "creole": "creoles",
    "criollo": "criollos",
    "mestiz": "mestizo",
    "mestiza": "mestizo",
    "mulatto": "mulatto",
    "mulatta": "mulatto",
    "caste": "castas",
    "casta": "castas",
    "janissary corps": "janissaries",
    "janissary": "janissary",
    "devshirme system": "devshirme",
    "devshirme boys": "devshirme",
    "mandarins": "mandarin",
    "ronins": "ronin",
    "chōnin": "chonin",
    "chonins": "chonin",
    "peons": "peon",
    "indentured servants": "indentured servant",
    "indentured laborer": "indentured servant",
    "indentured labourer": "indentured servant",
    "maroon communities": "maroons",
    "cossacks": "cossack",
    "boyars": "boyar",
    "junker": "junker",
    "patricians": "patrician",
    "plebeians": "plebeian",
    "burghers": "burgher",
    "yeomen": "yeoman",
    "squires": "squire",
    "monks": "monk",
    "nuns": "nun",
    "friars": "friar",
    "dhimmis": "dhimmi",
    "dhimmi class": "dhimmi",
    "millet system": "millet",
    "zambos": "zambo",
    "castiza": "castizo",
    "castizos": "castizo",
    "morisca": "morisco",
    "moriscos": "morisco",
    "cholos": "cholo",
    "pardos": "pardo",
    "ladinos": "ladino",
    "burakumins": "burakumin",
    "eta": "eta",
    "etas": "eta",
    "hinin": "hinin",
    "kuge": "kuge",
    "buke": "buke",
    "shi nong gong shang": "four occupations",
    "four occupations system": "four occupations",
    "eight banner people": "bannermen",
    "banner men": "bannermen",
    "banner people": "bannermen",
    "ashkerim": "ashkeri",
    "askeris": "askeri",
    "rayahs": "rayah",
    "reayas": "reaya",
    "timariots": "timariot",
    "sipahis": "sipahi",
    "manchus": "manchu",
    "han chinese": "han",
    "hans": "han",
    "caciques": "cacique",
    "curacas": "curaca",
    "kurakas": "kuraka",
    "mitayos": "mitayo",
    "yanaconas": "yanacona",
    "hidalgo": "hidalgo",
    "grandee": "grandee",
    "grandees": "grandee",
    "three estates": "estates",
    "estate system": "estates",
    "first estate clergy": "first estate",
    "1st estate" : "first estate",
    "2nd estate" : "second estate",
    "3rd estate" : "third estate",
    "third estate commoners": "third estate",
    "second estate nobility": "second estate",
    "third estate commoners": "third estate",
    "villeins": "villein",
    "free men": "freeman",
    "free peasants": "freeman",
    "cotters": "cotter",
    "bordars": "bordar",
    "torna-atrás": "torna atras",
    "torna atras": "torna atras",
    "tente en el aire": "tente en el aire",
    "lobos": "lobo",
    "coyotes": "coyote",
    "cambujos": "cambujo",
    "albarazados": "albarazado",
    "barcinos": "barcino",
    "chamizos": "chamizo",
    "salto-atrás": "salto atras",
    "salta atras": "salto atras",
    "no te entiendo": "no te entiendo",
    "no te estiendo": "no te entiendo",
    "ahi te estas": "ahi te estas",
    "ahí te estás": "ahi te estas",
    "jibaros": "jibaro",
    "jíbaro": "jibaro",
    "chinos": "chino",
    "varna system": "varna",
    "varnas": "varna",
    "jatis": "jati",
    "panchamas": "panchama",
    "avarnas": "avarna",
    "chandalas": "chandala",
    "harijans": "harijan",
    "dvijas": "dvija",
    "twice born": "twice-born",
    "khatris": "khatri",
    "banias": "bania",
    "baniya": "bania",
    "baniyas": "bania",
    "kayasthas": "kayastha",
    "rajputs": "rajput",
    "marathas": "maratha",
    "kunbis": "kunbi",
    "nayaks": "nayak",
    "vellalars": "vellalar",
    "nayars": "nayar",
    "nairs": "nair",
    "namboothiris": "namboothiri",
    "nambudiri": "namboothiri",
    "nambudiris": "namboothiri",
    "ezhavas": "ezhava",
    "paraiyars": "paraiyar",
    "yangban class": "yangban",
    "chungins": "chungin",
    "jungin": "chungin",
    "sangmins": "sangmin",
    "cheonmins": "cheonmin",
    "baekjeongs": "baekjeong",
    "kisaengs": "kisaeng",
    "nobis": "nobi",
    "dvorianstvo": "dvorianstvo",
    "odnodvortsy": "odnodvortsy",
    "kholops": "kholop",
    "smerds": "smerd",
    "streltsy": "streltsy",
    "oprichniki": "oprichnik",
    "szlachtas": "szlachta",
    "magnates": "magnate",
    "gentry szlachta": "gentry-szlachta",
    "hobereau": "hobereaux",
    "noblesse de robe": "noblesse de robe",
    "nobility of the robe": "robe nobility",
    "noblesse d'épée": "noblesse d'epee",
    "noblesse d epee": "noblesse d'epee",
    "nobility of the sword": "sword nobility",
    "roturiers": "roturier",
    "sans culotte": "sans-culotte",
    "sans-culottes": "sans-culotte",
    "caballero": "caballeros",
    "rico hombre": "ricos hombres",
    "ricos hombres": "ricos hombres",
    "infanzon": "infanzones",
    "conversos": "converso",
    "marranos": "marrano",
    "mudejares": "mudejar",
    "mudéjar": "mudejar",
    "mozarabs": "mozarab",
    "mozárabe": "mozarab",
    "kizilbash": "kizilbash",
    "qizilbash": "kizilbash",
    "ghulams": "ghulam",
    "mamluks": "mamluk",
    "mameluke": "mamluk",
    "mamelukes": "mamluk",
    "kapikulu corps": "kapikulu",
    "kapikulu": "kapikulu",
    "ulema": "ulema",
    "ulamas": "ulama",
    "efendis": "efendi",
    "rayyas": "rayya",
    "fellah": "fellah",
    "fellahin": "fellahin",
    "peasants of egypt": "fellahin",
    "egyptian peasant": "fellah",
    "egyptian peasants": "fellahin"
}

const questionFifteen = "Name a colonial power (1200 - 1750 CE)";

const questionFifteenPlanktons = [
    "spain",
    "britain",
    "france",
    "portugal",
    "netherlands"
]

const questionFifteenSchoolers = [
    "russia",
    "ottoman empire",
    "ming dynasty",
    "qing dynasty",
    "japan",
    "mongol empire",
    "venice"
]

const questionFifteenRares = [
    "denmark-norway",
    "sweden",
    "scotland",
    "genoa",
    "oman",
    "iberian union",
    "dutch east india company",
    "british east india company",
    "habsburg empire"
]

const questionFifteenDeepCuts = [
    "brandenburg-prussia",
    "duchy of courland",
    "knights hospitaller",
    "crown of aragon",
    "crown of castile",
    "morocco",
    "songhai empire",
    "inca empire",
    "aztec empire",
    "majapahit",
    "srivijaya",
    "sultanate of aceh",
    "sultanate of brunei"
]

const questionFifteenKrillions = [
    "brandenburg african company",
    "swedish africa company",
    "danish east india company",
    "danish west india company",
    "french east india company",
    "dutch west india company",
    "muscovy company",
    "virginia company",
    "hudson's bay company",
    "royal african company",
    "teutonic order",
    "republic of ragusa",
    "republic of pisa",
    "republic of amalfi",
    "sultanate of kilwa",
    "sultanate of zanzibar",
    "yaruba dynasty",
    "al said dynasty",
    "sultanate of ternate",
    "sultanate of tidore",
    "sultanate of johor",
    "sultanate of sulu",
    "kingdom of ryukyu",
    "chola dynasty",
    "toungoo dynasty",
    "ayutthaya kingdom"
]

const questionFifteenCorrections = {
    "spanish empire": "spain",
    "spanish": "spain",
    "england": "britain",
    "english": "britain",
    "british empire": "britain",
    "great britain": "britain",
    "united kingdom": "britain",
    "uk": "britain",
    "french empire": "france",
    "french": "france",
    "portuguese empire": "portugal",
    "portuguese": "portugal",
    "dutch empire": "netherlands",
    "holland": "netherlands",
    "dutch republic": "netherlands",
    "united provinces": "netherlands",
    "united provinces of the netherlands": "netherlands",
    "russian empire": "russia",
    "russian": "russia",
    "muscovy": "russia",
    "moscovy": "russia",
    "ottomans": "ottoman empire",
    "ottoman empire": "ottoman empire",
    "ottoman": "ottoman empire",
    "ming": "ming dynasty",
    "ming empire": "ming dynasty",
    "ming china": "ming dynasty",
    "qing": "qing dynasty",
    "qing empire": "qing dynasty",
    "ch'ing": "qing dynasty",
    "ching dynasty": "qing dynasty",
    "tokugawa shogunate": "japan",
    "tokugawa": "japan",
    "edo japan": "japan",
    "japanese empire": "japan",
    "mongols": "mongol empire",
    "mongol": "mongol empire",
    "mongolian empire": "mongol empire",
    "venetian empire": "venice",
    "venetian republic": "venice",
    "venetians": "venice",
    "denmark": "denmark-norway",
    "danish empire": "denmark-norway",
    "denmark norway": "denmark-norway",
    "danish-norwegian empire": "denmark-norway",
    "swedish empire": "sweden",
    "swedish": "sweden",
    "scottish empire": "scotland",
    "scottish": "scotland",
    "genoese empire": "genoa",
    "genoese republic": "genoa",
    "genovese": "genoa",
    "omani empire": "oman",
    "oman empire": "oman",
    "omanis": "oman",
    "spain-portugal": "iberian union",
    "spain portugal": "iberian union",
    "iberian union": "iberian union",
    "union of the spanish and portuguese crowns": "iberian union",
    "voc": "dutch east india company",
    "dutch east india co": "dutch east india company",
    "dutch east india company": "dutch east india company",
    "vereinigde oostindische compagnie": "dutch east india company",
    "vereenigde oostindische compagnie": "dutch east india company",
    "eic": "british east india company",
    "east india company": "british east india company",
    "british eic": "british east india company",
    "english east india company": "british east india company",
    "east india co": "british east india company",
    "austria": "habsburg empire",
    "austrian empire": "habsburg empire",
    "habsburgs": "habsburg empire",
    "habsburg monarchy": "habsburg empire",
    "brandenburg": "brandenburg-prussia",
    "prussia": "brandenburg-prussia",
    "brandenburg prussia": "brandenburg-prussia",
    "brandenburg-prussia": "brandenburg-prussia",
    "courland": "duchy of courland",
    "duchy of courland and semigallia": "duchy of courland",
    "courland and semigallia": "duchy of courland",
    "knights of malta": "knights hospitaller",
    "order of saint john": "knights hospitaller",
    "order of st john": "knights hospitaller",
    "hospitallers": "knights hospitaller",
    "aragon": "crown of aragon",
    "kingdom of aragon": "crown of aragon",
    "castile": "crown of castile",
    "kingdom of castile": "crown of castile",
    "saadi dynasty": "morocco",
    "saadian dynasty": "morocco",
    "saadi morocco": "morocco",
    "songhai": "songhai empire",
    "songhay empire": "songhai empire",
    "songhay": "songhai empire",
    "incas": "inca empire",
    "inca": "inca empire",
    "aztecs": "aztec empire",
    "aztec": "aztec empire",
    "mexica empire": "aztec empire",
    "majapahit empire": "majapahit",
    "majapahits": "majapahit",
    "srivijaya empire": "srivijaya",
    "srivijayan empire": "srivijaya",
    "aceh sultanate": "sultanate of aceh",
    "aceh": "sultanate of aceh",
    "brunei sultanate": "sultanate of brunei",
    "brunei": "sultanate of brunei",
    "wic": "dutch west india company",
    "dutch west india co": "dutch west india company",
    "west india company": "dutch west india company",
    "teutonic knights": "teutonic order",
    "order of teutonic knights": "teutonic order",
    "dubrovnik": "republic of ragusa",
    "ragusa": "republic of ragusa",
    "pisa": "republic of pisa",
    "amalfi": "republic of amalfi",
    "ryukyu": "kingdom of ryukyu",
    "ryukyu kingdom": "kingdom of ryukyu",
    "cholas": "chola dynasty",
    "chola empire": "chola dynasty",
    "toungoo": "toungoo dynasty",
    "taungoo dynasty": "toungoo dynasty",
    "ayutthaya": "ayutthaya kingdom",
    "kingdom of ayutthaya": "ayutthaya kingdom",
    "brandenburg african co": "brandenburg african company",
    "swedish africa co": "swedish africa company",
    "danish east india co": "danish east india company",
    "danish west india co": "danish west india company",
    "french east india co": "french east india company",
    "dutch west india co": "dutch west india company",
    "muscovy company": "muscovy company",
    "muscovite company": "muscovy company",
    "virginia company of london": "virginia company",
    "virginia company of plymouth": "virginia company",
    "hudson bay company": "hudson's bay company",
    "hbc": "hudson's bay company",
    "royal african co": "royal african company",
    "kilwa sultanate": "sultanate of kilwa",
    "zanzibar sultanate": "sultanate of zanzibar",
    "yaruba": "yaruba dynasty",
    "yaaruba dynasty": "yaruba dynasty",
    "al bu said dynasty": "al said dynasty",
    "al-busaid dynasty": "al said dynasty",
    "ternate sultanate": "sultanate of ternate",
    "tidore sultanate": "sultanate of tidore",
    "johor sultanate": "sultanate of johor",
    "sulu sultanate": "sultanate of sulu",
    "chola": "chola dynasty",
    "burmese toungoo dynasty": "toungoo dynasty",
    "siamese kingdom of ayutthaya": "ayutthaya kingdom"
}

const questionSixteen = "Name a historical landmark mentioned in the AMSCO (1200 - 1450 CE)";

const questionSixteenPlanktons = [
    "great wall of china",
    
    
]

const questionSixteenSchoolers = [
    "hagia sophia",
    "great zimbabwe",
    "tenochtitlan",
    "grand canal",
    
    
]

const questionSixteenRares = [
    "alhambra",
    "forbidden city",
    "notre-dame de paris",
    "angkor wat",
    "qutb minar",
    "chichen itza",
    "house of wisdom",
    "cahokia",
    "chartres cathedral",
    "great mosque of djenné",
    
]

const questionSixteenDeepCuts = [
    "borobudur",
    "lalibela",
    "great mosque of cordoba",
    "great mosque of kilwa",
    "sainte-chapelle",
    "topkapı palace",
    "florence cathedral",
    "tower of london",
    "sankore madrasa",
    "mesa verde",
    "djinguereber mosque",
    "al-azhar mosque",
    "al-qarawiyyin",
    "bagan",
    "konark sun temple",
    "brihadisvara temple",
    "sacsayhuamán",
    "qorikancha",
    "chan chan",
    "karakorum",
    "registan",
    "kremlin",
    "kinkaku-ji",
    "krak des chevaliers"
]

const questionSixteenKrillions = [
    "husuni kubwa",
    "songo mnara",
    "gedi ruins",
    "mapungubwe",
    "hampi",
    "vijayanagara virupaksha temple",
    "wat phu",
    "bayon",
    "sukhothai",
    "monks mound",
    "cliff palace",
    "tiahuanaco",
    "ollantaytambo",
    "monte albán",
    "palenque",
    "uxmal",
    "kutubiyya mosque",
    "hassan tower",
    "ibn tulun mosque",
    "citadel of aleppo",
    "malbork castle",
    "uspensky cathedral",
    "prambanan"
]

const questionSixteenCorrections = {
    "great wall" : "great wall of china",
    "gwoc" : "great wall of china",
    "chinese great wall" : "great wall of china",
    "great-wall-of-china" : "great wall of china",
    "wall of china" : "great wall of china",
    "wall" : "great wall of china",
    "forbidden city of beijing": "forbidden city",
    "palace museum": "forbidden city",
    "zimbabwe": "great zimbabwe",
    "zimbabwe ruins": "great zimbabwe",
    "notre dame": "notre-dame de paris",
    "notre-dame": "notre-dame de paris",
    "notre dame cathedral": "notre-dame de paris",
    "alhambra palace": "alhambra",
    "the alhambra": "alhambra",
    "angkor": "angkor wat",
    "santa sophia": "hagia sophia",
    "qutub minar": "qutb minar",
    "chichen": "chichen itza",
    "baghdad house of wisdom": "house of wisdom",
    "cahokia mounds": "cahokia",
    "chartres": "chartres cathedral",
    "sainte chapelle": "sainte-chapelle",
    "saint chapelle": "sainte-chapelle",
    "djenne": "great mosque of djenné",
    "djenne mosque": "great mosque of djenné",
    "great mosque of djenne": "great mosque of djenné",
    "mosque of djenne": "great mosque of djenné",
    "rock-hewn churches of lalibela": "lalibela",
    "churches of lalibela": "lalibela",
    "bete giyorgis": "lalibela",
    "mezquita": "great mosque of cordoba",
    "cordoba mosque": "great mosque of cordoba",
    "kilwa" :  "great mosque of kilwa",
    "konark": "konark sun temple",
    "kilwa mosque": "great mosque of kilwa",
    "topkapi": "topkapı palace",
    "topkapi palace": "topkapı palace",
    "duomo": "florence cathedral",
    "duomo di firenze": "florence cathedral",
    "il duomo": "florence cathedral",
    "santa maria del fiore": "florence cathedral",
    "the tower": "tower of london",
    "sankore": "sankore madrasa",
    "university of sankore": "sankore madrasa",
    "djinguereber": "djinguereber mosque",
    "timbuktu mosque": "djinguereber mosque",
    "al-azhar": "al-azhar mosque",
    "al-azhar university": "al-azhar mosque",
    "qarawiyyin": "al-qarawiyyin",
    "university of al-qarawiyyin": "al-qarawiyyin",
    "pagan": "bagan",
    "konark": "konark sun temple",
    "sun temple": "konark sun temple",
    "brihadishvara temple": "brihadisvara temple",
    "sacsayhuaman": "sacsayhuamán",
    "coricancha": "qorikancha",
    "temple of the sun": "qorikancha",
    "the registan": "registan",
    "moscow kremlin": "kremlin",
    "the kremlin": "kremlin",
    "kinkakuji": "kinkaku-ji",
    "golden pavilion": "kinkaku-ji",
    "temple of the golden pavilion": "kinkaku-ji",
    "gedi": "gedi ruins",
    "hampi ruins": "hampi",
    "virupaksha temple": "vijayanagara virupaksha temple",
    "tiwanaku": "tiahuanaco",
    "monte alban": "monte albán",
    "kutubiyya": "kutubiyya mosque",
    "koutoubia": "kutubiyya mosque",
    "ibn tulun": "ibn tulun mosque",
    "malbork": "malbork castle",
    "assumption cathedral": "uspensky cathedral"
}

const questionSeventeen = "Name a state that used gunpowder weapons to expand (1200 - 1450 CE)";

const questionSeventeenPlanktons = [
    "mongol empire",
    "song dynasty",
    "yuan dynasty",
    "ming dynasty",
    "ottoman empire"
]

const questionSeventeenSchoolers = [
    "mamluk sultanate",
    "kingdom of england",
    "kingdom of france",
    "timurid empire",
    "delhi sultanate"
]

const questionSeventeenRares = [
    "ilkhanate",
    "golden horde",
    "chagatai khanate",
    "crown of castile",
    "kingdom of portugal",
    "grand duchy of moscow",
    "vijayanagara empire",
    "bahmani sultanate"
]

const questionSeventeenDeepCuts = [
    "jin dynasty",
    "southern song dynasty",
    "joseon dynasty",
    "goryeo dynasty",
    "republic of venice",
    "hungarian kingdom",
    "polish-lithuanian union",
    "bohemian kingdom",
    "hussites"
]

const questionSeventeenKrillions = [
    "majapahit",
    "đại việt",
    "tran dynasty",
    "le dynasty",
    "kingdom of ava",
    "lan na",
    "sultanate of granada",
    "emirate of granada",
    "teutonic order",
    "duchy of burgundy",
    "swiss confederacy",
    "novgorod republic",
    "sultanate of rum"
]

const questionSeventeenCorrections = {
    "russians" : "golden horde",
    "mongols": "mongol empire",
    "song": "song dynasty",
    "yuan": "yuan dynasty",
    "ming": "ming dynasty",
    "ottomans": "ottoman empire",
    "ottoman beylik": "ottoman empire",
    "mamluks": "mamluk sultanate",
    "mamluk empire": "mamluk sultanate",
    "england": "kingdom of england",
    "france": "kingdom of france",
    "timurids": "timurid empire",
    "timur": "timurid empire",
    "tamerlane": "timurid empire",
    "delhi": "delhi sultanate",
    "castile": "crown of castile",
    "spain": "crown of castile",
    "portugal": "kingdom of portugal",
    "muscovy": "grand duchy of moscow",
    "moscow": "grand duchy of moscow",
    "vijayanagara": "vijayanagara empire",
    "bahmani": "bahmani sultanate",
    "jurchen jin": "jin dynasty",
    "jin": "jin dynasty",
    "southern song": "southern song dynasty",
    "joseon": "joseon dynasty",
    "korea": "joseon dynasty",
    "goryeo": "goryeo dynasty",
    "koryo": "goryeo dynasty",
    "venice": "republic of venice",
    "venetian republic": "republic of venice",
    "hungary": "hungarian kingdom",
    "kingdom of hungary": "hungarian kingdom",
    "poland-lithuania": "polish-lithuanian union",
    "bohemia": "bohemian kingdom",
    "kingdom of bohemia": "bohemian kingdom",
    "dai viet": "đại việt",
    "vietnam": "đại việt",
    "ava": "kingdom of ava",
    "granada": "sultanate of granada",
    "teutonic knights": "teutonic order",
    "burgundy": "duchy of burgundy",
    "switzerland": "swiss confederacy",
    "novgorod": "novgorod republic"
}

const questionEighteen = "Name an invention or innovation mentioned in the AMSCO (1200 - 1750 CE)";

const questionEighteenPlanktons = [
    "printing press",
    "gunpowder",
    "magnetic compass",
    "astrolabe",
    "caravel",
    "paper",
    "telescope",
    "microscope"
]

const questionEighteenSchoolers = [
    "lateen sail",
    "sternpost rudder",
    "junk ship",
    
   
]

const questionEighteenRares = [
    "woodblock printing",
    "movable type",
    "paper money",
    "flying cash",
    "cannon",
    "musket",
    
   
]

const questionEighteenDeepCuts = [
    "galleon",
    "carrack",
    "fluyt",
    "arquebus",
    "sextant",
    "quadrant",
    "cross-staff",
    "barometer",
    "pendulum clock",
    "mechanical clock",
    "blast furnace",
    "steel",
    "porcelain",
    "chinampas",
    "waru waru",
    "quipu",
    "terrace farming",
    "three-field system",
    "heavy plow",
    "windmill",
    "watermill",
    
]

const questionEighteenKrillions = [
    "mercator projection",
    "portolan chart",
    "celestial globe",
    "matchlock",
    "flintlock",
    "fire lance",
    "bombards",
    "camel saddle",
    "stirrup",
    "horse collar",
    "caravanserai",
    "bill of exchange",
    "letter of credit",
    "banking house",
    "joint-stock company",
    "spinning wheel",
    "water frame",
    "champa rice",
    "volta do mar",
    "kamal",
    "qanat",
    "noria",
    "shadoof",
    "stepwell",
    "dhows",
    "baghlah",
    "sambuk",
    "turtle ship",
    "geobukseon",
    "woodblock movable type",
    "bi sheng movable type",
    "metal movable type",
    "jikji",
    "siege trebuchet",
    "counterweight trebuchet",
    "mangonel",
    "matchlock arquebus",
    "tanegashima",
    "janissary musket",
    "cassegrain reflector",
    "newtonian telescope",
    "gregorian calendar"
]

const questionEighteenCorrections = {
    "woodblock": "woodblock printing",
    "lateen": "lateen sail",
    "magnetic": "magnetic compass",
    "gutenberg printing press": "printing press",
    "compass": "magnetic compass",
    "mariner's compass": "magnetic compass",
    "mariners compass": "magnetic compass",
    "sternpost": "sternpost rudder",
    "rudder": "sternpost rudder",
    "junk": "junk ship",
    "chinese junk": "junk ship",
    "junks": "junk ship",
    "block printing": "woodblock printing",
    "movable": "movable type",
    "movable type printing": "movable type",
    "banknotes": "paper money",
    "flying": "flying cash",
    "fei-qian": "flying cash",
    "fei qian": "flying cash",
    "cannons": "cannon",
    "muskets": "musket",
    "spanish galleon": "galleon",
    "portuguese caravel": "caravel",
    "dutch fluyt": "fluyt",
    "cross staff": "cross-staff",
    "chinampa": "chinampas",
    "floating gardens": "chinampas",
    "khipu": "quipu",
    "terrace": "terrace farming",
    "terracing": "terrace farming",
    "three-field": "three-field system",
    "three field system": "three-field system",
    "heavy": "heavy plow",
    "pendulum": "pendulum clock",
    "mechanical": "mechanical clock",
    "blast": "blast furnace",
    "waru": "waru waru",
    "portolan": "portolan chart",
    "portolan charts": "portolan chart",
    "portolan map": "portolan chart",
    "matchlock musket": "matchlock",
    "flintlock musket": "flintlock",
    "bombard": "bombards",
    "celestial": "celestial globe",
    "fire": "fire lance",
    "camel": "camel saddle",
    "horse": "horse collar",
    "bills of exchange": "bill of exchange",
    "banking": "banking house",
    "spinning": "spinning wheel",
    "champa": "champa rice",
    "joint stock company": "joint-stock company",
    "joint-stock": "joint-stock company",
    "water": "water frame",
    "turtle": "turtle ship",
    "siege": "siege trebuchet",
    "counterweight": "counterweight trebuchet",
    "janissary": "janissary musket",
    "cassegrain": "cassegrain reflector",
    "newtonian": "newtonian telescope",
    "gregorian": "gregorian calendar",
    "dhow": "dhows",
    "geobukseon": "turtle ship"
}

const questionNineteen = "Name a denomination of Christianity, Islam, or Buddhism (1200 - 1750 CE)";

const questionNineteenPlanktons = [
    "catholicism",
    "protestantism",
    
]

const questionNineteenSchoolers = [
    "eastern orthodox christianity",
    "sunni islam",
    "shia islam",
    "lutheranism",
    "calvinism",
    "anglicanism",
    "baptist christianity",
]

const questionNineteenRares = [
    "theravada buddhism",
    "mahayana buddhism",
    "sufi islam",
    "zen buddhism",
    "tibetan buddhism",
    
]

const questionNineteenDeepCuts = [
    "vajrayana buddhism",
    "presbyterianism",
    "puritanism",
    "huguenot protestantism",
    "methodism",
    "quakerism",
    "anabaptist christianity",
    "coptic christianity",
    "twelver shia islam",
    "ismaili islam",
    "pure land buddhism",
    "chan buddhism",
    "neo-confucian buddhism"
]

const questionNineteenKrillions = [
    "mennonite christianity",
    "amish christianity",
    "moravian christianity",
    "hussite christianity",
    "lollard christianity",
    "waldensian christianity",
    "ethiopian orthodox christianity",
    "armenian apostolic christianity",
    "syriac orthodox christianity",
    "nestorian christianity",
    "maronite christianity",
    "wahhabi islam",
    "salafi islam",
    "zaidi islam",
    "ibadi islam",
    "alawite islam",
    "druze islam",
    "white lotus buddhism",
    "nichiren buddhism",
    "tendai buddhism",
    "shingon buddhism",
    "socinian christianity",
    "unitarian christianity",
    "arminian protestantism",
    "jansenist catholicism",
    "pietist lutheranism",
    "quietist catholicism",
    "diggers protestantism",
    "levellers protestantism",
    "fifth monarchist protestantism",
    "muggletonian protestantism",
    "old believers orthodox christianity",
    "bogomil christianity",
    "cathar christianity",
    "albigensian christianity",
    "utraquist hussite christianity",
    "taborite hussite christianity",
    "bektashi sufi islam",
    "mevlevi sufi islam",
    "naqshbandi sufi islam",
    "qadiri sufi islam",
    "chishti sufi islam",
    "safaviyya sufi islam",
    "nizari ismaili islam",
    "musta'li ismaili islam",
    "bohra ismaili islam",
    "kharijite islam",
    "mu'tazila islam",
    "ash'ari islam",
    "maturidi islam",
    "gelug tibetan buddhism",
    "kagyu tibetan buddhism",
    "nyingma tibetan buddhism",
    "sakya tibetan buddhism",
    "rinzai zen buddhism",
    "soto zen buddhism",
    "jogye zen buddhism",
    "hoa hao buddhism"
]

const questionNineteenCorrections = {
    "catholic": "catholicism",
    "roman catholic": "catholicism",
    "roman catholicism": "catholicism",
    "catholic church": "catholicism",
    "roman catholic church": "catholicism",
    "protestant": "protestantism",
    "protestant christianity": "protestantism",
    "orthodox": "eastern orthodox christianity",
    "orthodoxy": "eastern orthodox christianity",
    "eastern orthodox": "eastern orthodox christianity",
    "eastern orthodoxy": "eastern orthodox christianity",
    "eastern orthodox church": "eastern orthodox christianity",
    "greek orthodox": "eastern orthodox christianity",
    "greek orthodox church": "eastern orthodox christianity",
    "russian orthodox": "eastern orthodox christianity",
    "russian orthodox church": "eastern orthodox christianity",
    "sunni": "sunni islam",
    "sunnism": "sunni islam",
    "shia": "shia islam",
    "shiite": "shia islam",
    "shi'a": "shia islam",
    "shi’a": "shia islam",
    "shi'ite": "shia islam",
    "shite": "shia islam",
    "shiism": "shia islam",
    "theravada": "theravada buddhism",
    "hinayana": "theravada buddhism",
    "mahayana": "mahayana buddhism",
    "lutheran": "lutheranism",
    "lutherans": "lutheranism",
    "calvinist": "calvinism",
    "calvinists": "calvinism",
    "reformed": "calvinism",
    "anglican": "anglicanism",
    "church of england": "anglicanism",
    "baptist": "baptist christianity",
    "baptists": "baptist christianity",
    "sufi": "sufi islam",
    "sufism": "sufi islam",
    "mystical islam": "sufi islam",
    "zen": "zen buddhism",
    "vajrayana": "vajrayana buddhism",
    "tantric buddhism": "vajrayana buddhism",
    "lamaism": "tibetan buddhism",
    "presbyterian": "presbyterianism",
    "presbyterians": "presbyterianism",
    "puritan": "puritanism",
    "puritans": "puritanism",
    "huguenot": "huguenot protestantism",
    "huguenots": "huguenot protestantism",
    "methodist": "methodism",
    "methodists": "methodism",
    "quaker": "quakerism",
    "quakers": "quakerism",
    "society of friends": "quakerism",
    "anabaptist": "anabaptist christianity",
    "anabaptists": "anabaptist christianity",
    "coptic": "coptic christianity",
    "coptic orthodox": "coptic christianity",
    "coptic orthodox church": "coptic christianity",
    "twelver": "twelver shia islam",
    "twelvers": "twelver shia islam",
    "twelver shia": "twelver shia islam",
    "ismaili": "ismaili islam",
    "ismailism": "ismaili islam",
    "seveners": "ismaili islam",
    "pure land": "pure land buddhism",
    "chan": "chan buddhism",
    "mennonite": "mennonite christianity",
    "mennonites": "mennonite christianity",
    "amish": "amish christianity",
    "moravian": "moravian christianity",
    "hussite": "hussite christianity",
    "hussites": "hussite christianity",
    "lollard": "lollard christianity",
    "lollards": "lollard christianity",
    "waldensian": "waldensian christianity",
    "waldensians": "waldensian christianity",
    "ethiopian orthodox": "ethiopian orthodox christianity",
    "ethiopian orthodox church": "ethiopian orthodox christianity",
    "armenian apostolic": "armenian apostolic christianity",
    "armenian apostolic church": "armenian apostolic christianity",
    "syriac orthodox": "syriac orthodox christianity",
    "syriac orthodox church": "syriac orthodox christianity",
    "nestorian": "nestorian christianity",
    "church of the east": "nestorian christianity",
    "church of east": "nestorian christianity",
    "maronite": "maronite christianity",
    "maronite church": "maronite christianity",
    "wahhabi": "wahhabi islam",
    "wahhabism": "wahhabi islam",
    "salafi": "salafi islam",
    "salafism": "salafi islam",
    "zaidi": "zaidi islam",
    "zaydism": "zaidi islam",
    "fivers": "zaidi islam",
    "ibadi": "ibadi islam",
    "ibadism": "ibadi islam",
    "alawite": "alawite islam",
    "druze": "druze islam",
    "white lotus": "white lotus buddhism",
    "white lotus society": "white lotus buddhism",
    "nichiren": "nichiren buddhism",
    "tendai": "tendai buddhism",
    "shingon": "shingon buddhism",
    "socinian": "socinian christianity",
    "unitarian": "unitarian christianity",
    "arminian": "arminian protestantism",
    "jansenist": "jansenist catholicism",
    "pietist": "pietist lutheranism",
    "quietist": "quietist catholicism",
    "diggers": "diggers protestantism",
    "levellers": "levellers protestantism",
    "fifth monarchists": "fifth monarchist protestantism",
    "muggletonian": "muggletonian protestantism",
    "old believers": "old believers orthodox christianity",
    "raskolniki": "old believers orthodox christianity",
    "bogomil": "bogomil christianity",
    "cathar": "cathar christianity",
    "albigensian": "albigensian christianity",
    "utraquist": "utraquist hussite christianity",
    "taborite": "taborite hussite christianity",
    "bektashi": "bektashi sufi islam",
    "bektashi order": "bektashi sufi islam",
    "mevlevi": "mevlevi sufi islam",
    "mevlevi order": "mevlevi sufi islam",
    "whirling dervishes": "mevlevi sufi islam",
    "naqshbandi": "naqshbandi sufi islam",
    "qadiri": "qadiri sufi islam",
    "chishti": "chishti sufi islam",
    "chishti order": "chishti sufi islam",
    "safaviyya": "safaviyya sufi islam",
    "safavid order": "safaviyya sufi islam",
    "nizari": "nizari ismaili islam",
    "assassins": "nizari ismaili islam",
    "musta'li": "musta'li ismaili islam",
    "musta’li": "musta'li ismaili islam",
    "bohra": "bohra ismaili islam",
    "kharijite": "kharijite islam",
    "mu'tazila": "mu'tazila islam",
    "mu’tazila": "mu'tazila islam",
    "ash'ari": "ash'ari islam",
    "ash’ari": "ash'ari islam",
    "maturidi": "maturidi islam",
    "gelug": "gelug tibetan buddhism",
    "gelugpa": "gelug tibetan buddhism",
    "yellow hat": "gelug tibetan buddhism",
    "kagyu": "kagyu tibetan buddhism",
    "nyingma": "nyingma tibetan buddhism",
    "sakya": "sakya tibetan buddhism",
    "rinzai": "rinzai zen buddhism",
    "soto": "soto zen buddhism",
    "jogye": "jogye zen buddhism",
    "hoa hao": "hoa hao buddhism",
    "hoa hao buddhist": "hoa hao buddhism",
    "neo-confucian": "neo-confucian buddhism",
    "neo confucian buddhism": "neo-confucian buddhism"
}

const questionTwenty = "Name a disease or epidemic mentioned in AP World (Units 1-4)";

const questionTwentyPlanktons = [
    "black death",
    "bubonic plague",
    "smallpox",
    
]

const questionTwentySchoolers = [
    "measles",
    "influenza",
    "malaria"
]

const questionTwentyRares = [
    "yellow fever",
    "typhus",
    "syphilis",
    "tuberculosis",
    "leprosy",
    "cholera"
]

const questionTwentyDeepCuts = [
    "pneumonic plague",
    "septicemic plague",
    "whooping cough",
    "diphtheria",
    "scarlet fever",
    "chickenpox",
    "mumps",
    "dysentery",
    "scurvy",
    "cocoliztli"
]

const questionTwentyKrillions = [
    "sweating sickness",
    "great pox",
    "french pox",
    "matlazahuatl",
    "hueyzahuatl",
    "dengue fever",
    "sleeping sickness",
    "trypanosomiasis",
    "ergotism",
    "st. anthony's fire",
    "dropsy",
    "consumption",
    "yersinia pestis",
    "variola",
    "morbillivirus",
    "phthiriasis",
    "pediculosis",
    "chagas disease",
    "yaws",
    "pinta",
    "guineaworm",
    "dracunculiasis",
    "onchocerciasis",
    "river blindness",
    "quinsy",
    "scrofula",
    "king's evil",
    "ague",
    "bloody flux",
    "camp fever",
    "jail fever",
    "ship fever",
    "black vomit",
    "yellow jack"
]

const questionTwentyCorrections = {
    "the black death": "black death",
    "black death epidemic": "black death",
    "plague": "bubonic plague",
    "black plague": "bubonic plague",
    "the plague": "bubonic plague",
    "pestilence": "bubonic plague",
    "yersinia pestis": "bubonic plague",
    "flu": "influenza",
    "spanish flu": "influenza",
    "consumption": "tuberculosis",
    "tb": "tuberculosis",
    "hansen's disease": "leprosy",
    "hansens disease": "leprosy",
    "pertussis": "whooping cough",
    "varicella": "chickenpox",
    "cocoliztli epidemic": "cocoliztli",
    "english sweating sickness": "sweating sickness",
    "english sweat": "sweating sickness",
    "great pox": "syphilis",
    "french pox": "syphilis",
    "african sleeping sickness": "sleeping sickness",
    "trypanosomiasis": "sleeping sickness",
    "st. anthony's fire": "ergotism",
    "st anthony's fire": "ergotism",
    "st anthony's disease": "ergotism",
    "bloody flux": "dysentery",
    "yellow jack": "yellow fever",
    "black vomit": "yellow fever",
    "camp fever": "typhus",
    "jail fever": "typhus",
    "ship fever": "typhus",
    "ague": "malaria",
    "king's evil": "scrofula",
    "kings evil": "scrofula",
    "river blindness": "onchocerciasis",
    "variola virus": "variola",
    "morbillivirus infection": "measles",
    "pedicular disease": "phthiriasis",
    "chagas": "chagas disease",
    "guinea worm": "dracunculiasis",
    "guineaworm disease": "dracunculiasis",
    "dracunculosis": "dracunculiasis",
    "onchocerca volvulus": "onchocerciasis",
    "whooping-cough": "whooping cough",
    "small pox": "smallpox",
    "malarial fever": "malaria",
    "scarlatina": "scarlet fever"
}

const questionTwentyOne = "Name a country that gained independence (1750 - 1900 CE)";

const questionTwentyOnePlanktons = [
    "united states",
    "mexico",
   
]

const questionTwentyOneSchoolers = [
    "haiti",
    "brazil",
    "colombia",
    "argentina",
    "chile",
    "peru",
    "paraguay",
]

const questionTwentyOneRares = [
    "venezuela",
    "greece",
    "gran colombia",
    "bolivia",
    "ecuador",
    "uruguay",
    "cuba",
    "belgium",
    "italy",
    "germany",
   
]

const questionTwentyOneDeepCuts = [
     "romania",
    "serbia",
    "bulgaria",
    "costa rica",
    "el salvador",
    "guatemala",
    "honduras",
    "nicaragua",
    "united provinces of central america",
    "federal republic of central america",
    "dominican republic",
    "liberia",
    "montenegro",
    "norway",
    "luxembourg",
    "ethiopia",
    "banda oriental",
    "cisplatine republic",
    "peru-bolivian confederation",
    "republic of texas",
    "california republic",
    "republic of yucatan",
    "rio grande republic",
    "riograndense republic",
    "juliana republic",
    "vermont republic",
    "republic of west florida",
    "republic of east florida",
    "corsican republic",
    "paoli's corsica",
    "batavian republic",
    "helvetic republic",
    "cisalpine republic",
    "parthenopean republic",
    "roman republic",
    "ligurian republic",
    "united states of belgium",
    "republic of cracow",
    "free city of cracow",
    "principality of albania",
    "principality of moldavia",
    "principality of wallachia",
    "united principalities",
    "kingdom of greece",
    "kingdom of serbia",
    "principality of montenegro",
    "principality of bulgaria",
    "eastern rumelia",
    "cretan state",
    "republic of formosa",
    "first philippine republic",
    "malolos republic",
    "boer republics",
    "south african republic",
    "transvaal",
    "orange free state",
    "natalia republic",
    "stellaland",
    "goshen",
    "lanfang republic",
    "sultanate of aceh",
    "mahdist state",
    "sokoto caliphate",
    "toucouleur empire",
    "wassoulou empire"
]

const questionTwentyOneKrillions = [
    "republic of new granada",
    "confederation of new granada",
    "united states of colombia",
    "state of buenos aires",
    "argentine confederation",
    "entrerrian republic",
    "republic of tucumán",
    "republic of entre ríos",
    "republic of cundinamarca",
    "free and independent state of cundinamarca",
    "state of cartagena",
    "united provinces of new granada",
    "patria boba",
    "republic of araucanía and patagonia",
    "kingdom of araucanía and patagonia",
    "republic of the rio grande",
    "republic of sonora",
    "republic of baja california",
    "los altos",
    "republic of madawaska",
    "republic of indian stream",
    "state of muskogee",
    "republic of fredonia",
    "republic of canada",
    "republic of lower canada",
    "republic of upper canada",
    "provisional government of saskatchewan",
    "republic of manitobah",
    "couto misto",
    "neutral moresnet",
    "tavolara",
    "republic of san marco",
    "venetian republic of 1848",
    "tuscan provisional government",
    "united provinces of central italy",
    "kingdom of sicily",
    "emirate of abdelkader",
    "republic of the rif",
    "sultanate of zanzibar",
    "sultanate of muscat and oman",
    "sultanate of johanna",
    "kingdom of merina",
    "sultanate of witu",
    "sultanate of hobyo",
    "sultanate of majeerteen",
    "dervish state",
    "aro confederacy",
    "kingdom of benin",
    "asante empire",
    "fante confederacy",
    "mankessim kingdom",
    "grebo kingdom",
    "republic of maryland",
    "maryland in liberia",
    "republic of swellendam",
    "republic of graaff-reinet",
    "klein vrystaat",
    "nieuwe republiek",
    "lijdenburg republic",
    "republic of utrecht",
    "republic of winburg",
    "republic of potchefstroom",
    "ezo republic",
    "taiping heavenly kingdom",
    "kingdom of sikkim",
    "kingdom of bhutan",
    "emirate of afghanistan",
    "emirate of bukhara",
    "khanate of khiva",
    "khanate of kokand",
    "alash autonomy",
    "caucasian imamate",
    "mountainous republic",
    "republic of gumuljina",
    "provisional government of western thrace",
    "strandzha commune",
    "kruševo republic"
]

const questionTwentyOneCorrections = {
    "granada": "republic of new granada",
    "gran": "gran colombia",
    "costa": "costa rica",
    "el": "el salvador",
    "dominican": "dominican republic",
    "banda": "banda oriental",
    "cisplatine": "cisplatine republic",
    "texas": "republic of texas",
    "california": "california republic",
    "juliana": "juliana republic",
    "vermont": "vermont republic",
    "corsican": "corsican republic",
    "paoli": "paoli's corsica",
    "batavian": "batavian republic",
    "helvetic": "helvetic republic",
    "cisalpine": "cisalpine republic",
    "parthenopean": "parthenopean republic",
    "roman": "roman republic",
    "ligurian": "ligurian republic",
    "cracow": "republic of cracow",
    "albania": "principality of albania",
    "moldavia": "principality of moldavia",
    "wallachia": "principality of wallachia",
    "cretan": "cretan state",
    "malolos": "malolos republic",
    "boer": "boer republics",
    "natalia": "natalia republic",
    "stellaland": "stellaland",
    "goshen": "goshen",
    "lanfang": "lanfang republic",
    "aceh": "sultanate of aceh",
    "mahdist": "mahdist state",
    "sokoto": "sokoto caliphate",
    "toucouleur": "toucouleur empire",
    "wassoulou": "wassoulou empire",
    "entrerrian": "entrerrian republic",
    "tucuman": "republic of tucumán",
    "tucumán": "republic of tucumán",
    "cundinamarca": "republic of cundinamarca",
    "cartagena": "state of cartagena",
    "araucania": "kingdom of araucanía and patagonia",
    "araucanía": "kingdom of araucanía and patagonia",
    "sonora": "republic of sonora",
    "madawaska": "republic of madawaska",
    "muskogee": "state of muskogee",
    "fredonia": "republic of fredonia",
    "saskatchewan": "provisional government of saskatchewan",
    "manitobah": "republic of manitobah",
    "tavolara": "tavolara",
    "tuscan": "tuscan provisional government",
    "sicily": "kingdom of sicily",
    "abdelkader": "emirate of abdelkader",
    "zanzibar": "sultanate of zanzibar",
    "muscat": "sultanate of muscat and oman",
    "merina": "kingdom of merina",
    "witu": "sultanate of witu",
    "hobyo": "sultanate of hobyo",
    "majeerteen": "sultanate of majeerteen",
    "dervish": "dervish state",
    "aro": "aro confederacy",
    "benin": "kingdom of benin",
    "asante": "asante empire",
    "fante": "fante confederacy",
    "mankessim": "mankessim kingdom",
    "grebo": "grebo kingdom",
    "maryland": "republic of maryland",
    "swellendam": "republic of swellendam",
    "lydenburg": "lijdenburg republic",
    "ezo": "ezo republic",
    "taiping": "taiping heavenly kingdom",
    "sikkim": "kingdom of sikkim",
    "bhutan": "kingdom of bhutan",
    "afghanistan": "emirate of afghanistan",
    "bukhara": "emirate of bukhara",
    "khiva": "khanate of khiva",
    "kokand": "khanate of kokand",
    "alash": "alash autonomy",
    "caucasian": "caucasian imamate",
    "gumuldzhina": "republic of gumuljina",
    "strandzha": "strandzha commune",
    "krusevo": "kruševo republic",
    "usa": "united states",
    "us": "united states",
    "u.s.": "united states",
    "u.s.a.": "united states",
    "america": "united states",
    "american states": "united states",
    "haitian republic": "haiti",
    "empire of mexico": "mexico",
    "mexican empire": "mexico",
    "empire of brazil": "brazil",
    "brazilian empire": "brazil",
    "new granada": "colombia",
    "republic of colombia": "colombia",
    "argentine republic": "argentina",
    "republic of argentina": "argentina",
    "chilean republic": "chile",
    "republic of chile": "chile",
    "peruvian republic": "peru",
    "republic of peru": "peru",
    "bolivarian republic of venezuela": "venezuela",
    "hellas": "greece",
    "hellenic republic": "greece",
    "kingdom of hellas": "kingdom of greece",
    "ecuadorian republic": "ecuador",
    "oriental republic of uruguay": "uruguay",
    "republic of cuba": "cuba",
    "kingdom of belgium": "belgium",
    "kingdom of italy": "italy",
    "italian republic": "italy",
    "german empire": "germany",
    "kingdom of germany": "germany",
    "kingdom of romania": "romania",
    "romania kingdom": "romania",
    "kingdom of serbia": "serbia",
    "principality of serbia": "serbia",
    "kingdom of bulgaria": "bulgaria",
    "tsardom of bulgaria": "bulgaria",
    "costa rican republic": "costa rica",
    "el salvador republic": "el salvador",
    "guatemalan republic": "guatemala",
    "honduran republic": "honduras",
    "nicaraguan republic": "nicaragua",
    "provincia de guatemala": "united provinces of central america",
    "dominican republic": "dominican republic",
    "haitian dominican republic": "dominican republic",
    "republic of liberia": "liberia",
    "kingdom of montenegro": "montenegro",
    "principality of norway": "norway",
    "kingdom of norway": "norway",
    "grand duchy of luxembourg": "luxembourg",
    "abyssinia": "ethiopia",
    "ethiopian empire": "ethiopia",
    "oriental republic": "banda oriental",
    "banda oriental": "banda oriental",
    "uruguay republic": "cisplatine republic",
    "cispalatine province": "cisplatine republic",
    "peru-bolivia": "peru-bolivian confederation",
    "texas republic": "republic of texas",
    "bear flag republic": "california republic",
    "yucatan republic": "republic of yucatan",
    "yucatán republic": "republic of yucatan",
    "rio grande": "rio grande republic",
    "farroupilha republic": "riograndense republic",
    "piratini republic": "riograndense republic",
    "vermont": "vermont republic",
    "west florida": "republic of west florida",
    "east florida": "republic of east florida",
    "corsica": "corsican republic",
    "paoli corsica": "paoli's corsica",
    "batavia": "batavian republic",
    "switzerland 1798": "helvetic republic",
    "napoleonic italy": "cisalpine republic",
    "parthenopean": "parthenopean republic",
    "liguria": "ligurian republic",
    "belgian united states": "united states of belgium",
    "cracow": "republic of cracow",
    "free city of krakow": "free city of cracow",
    "albania": "principality of albania",
    "moldavia": "principality of moldavia",
    "wallachia": "principality of wallachia",
    "united principalities of moldavia and wallachia": "united principalities",
    "rumelia": "eastern rumelia",
    "crete": "cretan state",
    "taiwan republic": "republic of formosa",
    "formosa": "republic of formosa",
    "philippines": "first philippine republic",
    "malolos": "malolos republic",
    "boers": "boer republics",
    "south africa republic": "south african republic",
    "zuid-afrikaansche republiek": "south african republic",
    "transvaal republic": "transvaal",
    "orange republic": "orange free state",
    "natália republic": "natalia republic",
    "lan fang republic": "lanfang republic",
    "aceh": "sultanate of aceh",
    "mahdi state": "mahdist state",
    "sokoto": "sokoto caliphate",
    "tukolor empire": "toucouleur empire",
    "wassulu empire": "wassoulou empire",
    "new granada": "republic of new granada",
    "confederate states of new granada": "confederation of new granada",
    "united states of colombia": "united states of colombia",
    "buenos aires": "state of buenos aires",
    "argentine confederation": "argentine confederation",
    "entre rios": "republic of entre ríos",
    "entre-ríos": "republic of entre ríos",
    "tucuman": "republic of tucumán",
    "cundinamarca": "republic of cundinamarca",
    "cartagena": "state of cartagena",
    "provinces of new granada": "united provinces of new granada",
    "araucania": "kingdom of araucanía and patagonia",
    "republic of araucania": "republic of araucanía and patagonia",
    "rio grande republic": "republic of the rio grande",
    "sonora": "republic of sonora",
    "baja california": "republic of baja california",
    "altos": "los altos",
    "madawaska": "republic of madawaska",
    "indian stream": "republic of indian stream",
    "muskogee": "state of muskogee",
    "fredonia": "republic of fredonia",
    "canada": "republic of canada",
    "lower canada": "republic of lower canada",
    "upper canada": "republic of upper canada",
    "saskatchewan": "provisional government of saskatchewan",
    "manitobah": "republic of manitobah",
    "moresnet": "neutral moresnet",
    "kingdom of tavolara": "tavolara",
    "san marco": "republic of san marco",
    "venice": "venetian republic of 1848",
    "tuscany": "tuscan provisional government",
    "central italy": "united provinces of central italy",
    "sicily": "kingdom of sicily",
    "abdelkader": "emirate of abdelkader",
    "riff republic": "republic of the rif",
    "rif republic": "republic of the rif",
    "zanzibar": "sultanate of zanzibar",
    "muscat": "sultanate of muscat and oman",
    "muscat and oman": "sultanate of muscat and oman",
    "sultanate of johanna": "sultanate of johanna",
    "merina": "kingdom of merina",
    "witu": "sultanate of witu",
    "hobyo": "sultanate of hobyo",
    "majeerteen": "sultanate of majeerteen",
    "somali dervishes": "dervish state",
    "aro": "aro confederacy",
    "benin": "kingdom of benin",
    "benin empire": "kingdom of benin",
    "asante": "asante empire",
    "ashanti": "asante empire",
    "ashanti empire": "asante empire",
    "fante": "fante confederacy",
    "mankessim": "mankessim kingdom",
    "grebo": "grebo kingdom",
    "maryland colony": "republic of maryland",
    "liberian maryland": "maryland in liberia",
    "swellendam": "republic of swellendam",
    "graaff reinet": "republic of graaff-reinet",
    "klein vrijstaat": "klein vrystaat",
    "lydenburg": "lijdenburg republic",
    "utrecht": "republic of utrecht",
    "winburg": "republic of winburg",
    "potchefstroom": "republic of potchefstroom",
    "ezo": "ezo republic",
    "taiping": "taiping heavenly kingdom",
    "heavenly kingdom": "taiping heavenly kingdom",
    "sikkim": "kingdom of sikkim",
    "bhutan": "kingdom of bhutan",
    "afghanistan": "emirate of afghanistan",
    "bukhara": "emirate of bukhara",
    "khiva": "khanate of khiva",
    "kokand": "khanate of kokand",
    "alash ordа": "alash autonomy",
    "caucasian imamate": "caucasian imamate",
    "mountain republic": "mountainous republic",
    "gumuldzhina": "republic of gumuljina",
    "western thrace": "provisional government of western thrace",
    "thracia": "provisional government of western thrace",
    "strandja commune": "strandzha commune",
    "krusevo": "kruševo republic",
    "krushevo": "kruševo republic"
}

const questionBank = [
    {
        prompt: questionOne,
        planktons: questionOnePlanktons,
        schoolers: questionOneSchoolers,
        rares: questionOneRares,
        deepCuts: questionOneDeepCuts,
        krillions: questionOneKrillions,
        corrections: questionOneCorrections
    },
    {
        prompt: questionTwo,
        planktons: questionTwoPlanktons,
        schoolers: questionTwoSchoolers,
        rares: questionTwoRares,
        deepCuts: questionTwoDeepCuts,
        krillions: questionTwoKrillions,
        corrections: questionTwoCorrections
    },
    {
        prompt: questionThree,
        planktons: questionThreePlanktons,
        schoolers: questionThreeSchoolers,
        rares: questionThreeRares,
        deepCuts: questionThreeDeepCuts,
        krillions: questionThreeKrillions,
        corrections: questionThreeCorrections
    },
    {
        prompt: questionFour,
        planktons: questionFourPlanktons,
        schoolers: questionFourSchoolers,
        rares: questionFourRares,
        deepCuts: questionFourDeepCuts,
        krillions: questionFourKrillions,
        corrections: questionFourCorrections
    },
    {
        prompt: questionFive,
        planktons: questionFivePlanktons,
        schoolers: questionFiveSchoolers,
        rares: questionFiveRares,
        deepCuts: questionFiveDeepCuts,
        krillions: questionFiveKrillions,
        corrections: questionFiveCorrections
    },
    {
        prompt: questionSix,
        planktons: questionSixPlanktons,
        schoolers: questionSixSchoolers,
        rares: questionSixRares,
        deepCuts: questionSixDeepCuts,
        krillions: questionSixKrillions,
        corrections: questionSixCorrections
    },
    {
        prompt: questionSeven,
        planktons: questionSevenPlanktons,
        schoolers: questionSevenSchoolers,
        rares: questionSevenRares,
        deepCuts: questionSevenDeepCuts,
        krillions: questionSevenKrillions,
        corrections: questionSevenCorrections
    },
    {
        prompt: questionEight,
        planktons: questionEightPlanktons,
        schoolers: questionEightSchoolers,
        rares: questionEightRares,
        deepCuts: questionEightDeepCuts,
        krillions: questionEightKrillions,
        corrections: questionEightCorrections
    },
    {
        prompt: questionNine,
        planktons: questionNinePlanktons,
        schoolers: questionNineSchoolers,
        rares: questionNineRares,
        deepCuts: questionNineDeepCuts,
        krillions: questionNineKrillions,
        corrections: questionNineCorrections
    },
    {
        prompt: questionTen,
        planktons: questionTenPlanktons,
        schoolers: questionTenSchoolers,
        rares: questionTenRares,
        deepCuts: questionTenDeepCuts,
        krillions: questionTenKrillions,
        corrections: questionTenCorrections
    },
    {
        prompt: questionEleven,
        planktons: questionElevenPlanktons,
        schoolers: questionElevenSchoolers,
        rares: questionElevenRares,
        deepCuts: questionElevenDeepCuts,
        krillions: questionElevenKrillions,
        corrections: questionElevenCorrections
    },
    {
        prompt: questionTwelve,
        planktons: questionTwelvePlanktons,
        schoolers: questionTwelveSchoolers,
        rares: questionTwelveRares,
        deepCuts: questionTwelveDeepCuts,
        krillions: questionTwelveKrillions,
        corrections: questionTwelveCorrections
    },
    {
        prompt: questionThirteen,
        planktons: questionThirteenPlanktons,
        schoolers: questionThirteenSchoolers,
        rares: questionThirteenRares,
        deepCuts: questionThirteenDeepCuts,
        krillions: questionThirteenKrillions,
        corrections: questionThirteenCorrections
    },
    {
        prompt: questionFourteen,
        planktons: questionFourteenPlanktons,
        schoolers: questionFourteenSchoolers,
        rares: questionFourteenRares,
        deepCuts: questionFourteenDeepCuts,
        krillions: questionFourteenKrillions,
        corrections: questionFourteenCorrections
    },
    {
        prompt: questionFifteen,
        planktons: questionFifteenPlanktons,
        schoolers: questionFifteenSchoolers,
        rares: questionFifteenRares,
        deepCuts: questionFifteenDeepCuts,
        krillions: questionFifteenKrillions,
        corrections: questionFifteenCorrections
    },
    {
        prompt: questionSixteen,
        planktons: questionSixteenPlanktons,
        schoolers: questionSixteenSchoolers,
        rares: questionSixteenRares,
        deepCuts: questionSixteenDeepCuts,
        krillions: questionSixteenKrillions,
        corrections: questionSixteenCorrections
    },
    {
        prompt: questionSeventeen,
        planktons: questionSeventeenPlanktons,
        schoolers: questionSeventeenSchoolers,
        rares: questionSeventeenRares,
        deepCuts: questionSeventeenDeepCuts,
        krillions: questionSeventeenKrillions,
        corrections: questionSeventeenCorrections
    },
    {
        prompt: questionEighteen,
        planktons: questionEighteenPlanktons,
        schoolers: questionEighteenSchoolers,
        rares: questionEighteenRares,
        deepCuts: questionEighteenDeepCuts,
        krillions: questionEighteenKrillions,
        corrections: questionEighteenCorrections
    },
    {
        prompt: questionNineteen,
        planktons: questionNineteenPlanktons,
        schoolers: questionNineteenSchoolers,
        rares: questionNineteenRares,
        deepCuts: questionNineteenDeepCuts,
        krillions: questionNineteenKrillions,
        corrections: questionNineteenCorrections
    },
    {
        prompt: questionTwenty,
        planktons: questionTwentyPlanktons,
        schoolers: questionTwentySchoolers,
        rares: questionTwentyRares,
        deepCuts: questionTwentyDeepCuts,
        krillions: questionTwentyKrillions,
        corrections: questionTwentyCorrections
    },
    {
        prompt: questionTwentyOne,
        planktons: questionTwentyOnePlanktons,
        schoolers: questionTwentyOneSchoolers,
        rares: questionTwentyOneRares,
        deepCuts: questionTwentyOneDeepCuts,
        krillions: questionTwentyOneKrillions,
        corrections: questionTwentyOneCorrections
    }
];

const allQuestions = questionBank.map(question => question.prompt);

let dailyQuestions = [15, 16, 17, 18, 19, 20, 21];

let questionOrder = [];
