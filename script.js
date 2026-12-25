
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

    const fuzzyMatch = findClosestAnswer(questionData, userAnswer);
    if (fuzzyMatch) {
        pendingSpellcheck = {
            answer: fuzzyMatch.answer,
            applied: false
        };
        setAnswerFeedback(
            `Did you mean "${fuzzyMatch.answer}"? Press DIVE.`,
            "spellcheck"
        );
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
    "mediterranean sea",
    "caribbean sea"
]

const questionEightSchoolers = [
    "red sea",
    "black sea",
    "arabian sea",
    "south china sea",
    "persian gulf"
]

const questionEightRares = [
    "baltic sea",
    "caspian sea",
    "north sea",
    "bay of bengal",
    "gulf of mexico",
    "gulf of guinea",
    "sea of japan",
    "adriatic sea"
]

const questionEightDeepCuts = [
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
    "sugarcane",
    "tobacco",
    "cotton"
]

const questionNineSchoolers = [
    "coffee",
    "tea",
    "cacao",
    "cocoa",
    "indigo",
    "rice"
]

const questionNineRares = [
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
    "venice",
    "constantinople",
    "istanbul",
    "baghdad",
    "timbuktu",
    
]

const questionTenSchoolers = [
    "beijing",
    "cairo",
    "london",
    "paris",
    "rome",
    "moscow",
    "delhi",
]

const questionTenRares = [
    "samarkand",
    "kashgar",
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
    "acapulco"
]

const questionTenDeepCuts = [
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
    "cuzco"
]

const questionTenKrillions = [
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
    "qing dynasty",
    "qing",
    "russian empire",
    "russia",
    "ming dynasty",
    "ming",
    "spanish empire",
    "spain",
    "british empire",
    "britain",
    "england",
    "french empire",
    "france"
]

const questionElevenSchoolers = [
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

const questionElevenRares = [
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
    "mughal-maratha"
]

const questionElevenDeepCuts = [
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
    "mataram"
]

const questionElevenKrillions = [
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
    "tariff",
    "tariffs",
    
]

const questionTwelveSchoolers = [
    "import tax",
    "export tax",
    "customs duty",
    "customs",
    "toll",
    "tolls",
    "tribute",
    "navigation acts",
    "molasses act",
    
]

const questionTwelveRares = [
    "mit'a",
    "mita",
    "excise tax",
    "excise",
    "labor",
    "jizya",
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
    "port duty"
]

const questionTwelveDeepCuts = [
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
    "almojarifazgo"
]

const questionTwelveKrillions = [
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
    "oligarchy",
    "aristocracy",
    "tyranny",
    "anarchy",
    "dictatorship"
]

const questionThirteenSchoolers = [
    "absolute monarchy",
    "theocracy",
    "feudalism",
    "caliphate",
    "sultanate",
    "shogunate",
    "khanate",
    "city-state",
    "imperialism",
    "direct democracy"
]

const questionThirteenRares = [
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
    "maritime republic"
]

const questionThirteenDeepCuts = [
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
    }
];

const allQuestions = questionBank.map(question => question.prompt);

let dailyQuestions = [8, 9, 10, 11, 12, 13, 14];

let questionOrder = [];
