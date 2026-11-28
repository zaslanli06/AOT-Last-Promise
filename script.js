
const characters = {
    eren: {
        name: "EREN YEAGER",
        title: "THE ATTACK TITAN",
        description: "A determined soldier fighting for freedom.",
        status: "ACTIVE",
        division: "SURVEY CORPS",
        image: "images/eren.png",
        fullImage: "images/eren-full.png"
    },
    levi: {
        name: "LEVI ACKERMAN",
        title: "HUMANITY'S STRONGEST SOLDIER",
        description: "Humanity's strongest soldier. Calm, precise and deadly.",
        status: "ACTIVE",
        division: "SPECIAL OPERATIONS"
        ,
        image: "images/levi.png",
        fullImage: "images/levi-full.png"
    },
    mikasa: {
        name: "MIKASA ACKERMAN",
        title: "ELITE SOLDIER",
        description: "An exceptional fighter with incredible combat skills.",
        status: "ACTIVE",
        division: "SURVEY CORPS",
        image: "images/mikasa.png",
        fullImage: "images/mikasa-full.png"
    },
    armin: {
        name: "ARMIN ARLERT",
        title: "THE STRATEGIST",
        description: "A brilliant mind capable of changing the battlefield.",
        status: "ACTIVE",
        division: "SURVEY CORPS",
        image: "images/armin.png",
        fullImage: "images/armin-full.png"
    },
    sasha: {
        name: "SASHA BRAUS",
        title: "POTATO GIRL",
        description: "A skilled soldier with excellent instincts.",
        status: "ACTIVE",
        division: "SURVEY CORPS",
        image: "images/sasha.png",
        fullImage: "images/sasha-full.png"
    },
    erwin: {
        name: "ERWIN SMITH",
        title: "THE COMMANDER",
        description: "A fearless leader who carries humanity's hopes.",
        status: "ACTIVE",
        division: "SURVEY CORPS",
        image: "images/erwin.png",
        fullImage: "images/erwin-full.png"
    }
};

const $ = id => document.getElementById(id);

const mainMenu = $("mainMenu");
const characterMenu = $("characterMenu");
const profileScreen = $("profileScreen");
const battleScreen = $("battleScreen");
const resultScreen = $("resultScreen");
const giftScreen = $("giftScreen");

const screens = document.querySelectorAll(".screen");

let selectedCharacter = null;
let playerHP = 100;
let titanHP = 100;
let playerPosition = 12;
let titanPosition = 76;
let isJumping = false;
let isAttacking = false;
let battleRunning = false;

let titanMoveTimer = null;
let titanAttackTimer = null;

let lastJumpTime = 0;
let lastAttackTime = 0;

function showScreen(screen) {
    screens.forEach(s => s.classList.remove("active"));
    screen.classList.add("active");
}

function startGame() {
    showScreen(characterMenu);
}

function backToMenu() {
    showScreen(mainMenu);
}

function selectCharacter(key) {
    selectedCharacter = characters[key];

    if (!selectedCharacter) return;

    $("profileImage").src = selectedCharacter.fullImage;
    $("profileName").textContent = selectedCharacter.name;
    $("profileTitle").textContent = selectedCharacter.title;
    $("profileDescription").textContent = selectedCharacter.description;
    $("profileStatus").textContent = selectedCharacter.status;
    $("profileDivision").textContent = selectedCharacter.division;

    showScreen(profileScreen);
}

function startBattle() {
    if (!selectedCharacter) return;

    clearTimers();

    playerHP = 100;
    titanHP = 100;
    playerPosition = 12;
    titanPosition = 76;

    isJumping = false;
    isAttacking = false;
    battleRunning = true;

    $("battlePlayerImage").src = selectedCharacter.fullImage;
    $("battlePlayerName").textContent = selectedCharacter.name;
    $("playerLabel").textContent = selectedCharacter.name;
    $("titanImage").src = "images/titan.png";

    updateHealth();
    updatePositions();

    $("battleMessage").textContent = "The Titan is approaching. Defeat it!";

    showScreen(battleScreen);

    titanMoveTimer = setInterval(moveTitan, 120);
    titanAttackTimer = setInterval(titanAttack, 2100);
}

function clearTimers() {
    clearInterval(titanMoveTimer);
    clearInterval(titanAttackTimer);
}

function updateHealth() {
    $("playerHealthBar").style.width = playerHP + "%";
    $("titanHealthBar").style.width = titanHP + "%";

    $("playerHealthText").textContent = playerHP + " HP";
    $("titanHealthText").textContent = titanHP + " HP";
}

function updatePositions() {
    $("player").style.left = playerPosition + "%";
    $("titan").style.left = titanPosition + "%";
}

function movePlayer(direction) {
    if (!battleRunning) return;

    if (direction === "left") playerPosition -= 4;
    if (direction === "right") playerPosition += 4;

    playerPosition = Math.max(2, Math.min(62, playerPosition));

    updatePositions();
}

function moveTitan() {
    if (!battleRunning) return;

    if (titanPosition - playerPosition > 21) {
        titanPosition -= titanHP <= 50 ? 0.85 : 0.48;
        titanPosition = Math.max(playerPosition + 18, titanPosition);
        updatePositions();
    }
}

function jump() {
    if (!battleRunning || isJumping) return;

    if (Date.now() - lastJumpTime < 850) return;

    lastJumpTime = Date.now();
    isJumping = true;

    $("player").classList.add("jumping");
    $("jumpEffect").classList.add("show");

    setTimeout(() => {
        $("jumpEffect").classList.remove("show");
    }, 650);

    setTimeout(() => {
        isJumping = false;
        $("player").classList.remove("jumping");
    }, 650);
}

function attack() {
    if (!battleRunning || isAttacking) return;

    if (Date.now() - lastAttackTime < 550) return;

    lastAttackTime = Date.now();
    isAttacking = true;

    $("player").classList.add("attacking");

    if (titanPosition - playerPosition <= 34) {
        titanHP = Math.max(0, titanHP - 25);
        updateHealth();

        $("titan").classList.add("hit");
        $("hitEffect").classList.add("show");

        setTimeout(() => {
            $("titan").classList.remove("hit");
            $("hitEffect").classList.remove("show");
        }, 450);

        if (titanHP <= 0) {
            setTimeout(() => finishBattle(true), 500);
        }
    }

    setTimeout(() => {
        isAttacking = false;
        $("player").classList.remove("attacking");
    }, 450);
}

function titanAttack() {
    if (!battleRunning) return;

    if (titanPosition - playerPosition > 32) return;

    $("titan").classList.add("attacking");

    setTimeout(() => {
        $("titan").classList.remove("attacking");

        if (!battleRunning || isJumping) return;

        playerHP = Math.max(0, playerHP - 15);
        updateHealth();

        $("player").classList.add("hurt");

        setTimeout(() => {
            $("player").classList.remove("hurt");
        }, 400);

        if (playerHP <= 0) {
            finishBattle(false);
        }
    }, 350);
}

function finishBattle(won) {
    if (!battleRunning) return;

    battleRunning = false;
    clearTimers();

    $("resultTitle").textContent = won ? "VICTORY!" : "MISSION FAILED";

    $("resultSubtitle").textContent = won
        ? "THE TITAN HAS BEEN DEFEATED"
        : "HUMANITY IS COUNTING ON YOU";

    $("resultDescription").textContent = won
        ? "You survived the battle. Humanity is one step closer to freedom."
        : "The mission failed. But the fight is not over.";

    showScreen(resultScreen);
}

function showMeme() {
    showScreen(giftScreen);
}

function retryBattle() {
    startBattle();
}

function quitMission() {
    battleRunning = false;
    clearTimers();
    showScreen(characterMenu);
}

// BUTTON CONNECTIONS

$("startButton").addEventListener("click", startGame);

$("backButton").addEventListener("click", backToMenu);

document.querySelectorAll(".character-card").forEach(card => {
    card.addEventListener("click", () => {
        selectCharacter(card.dataset.character);
    });
});

$("profileBackButton").addEventListener("click", () => {
    showScreen(characterMenu);
});

$("confirmButton").addEventListener("click", startBattle);

$("leftButton").addEventListener("click", () => movePlayer("left"));
$("rightButton").addEventListener("click", () => movePlayer("right"));
$("jumpButton").addEventListener("click", jump);
$("attackButton").addEventListener("click", attack);

$("leaveBattleButton").addEventListener("click", quitMission);

$("giftButton").addEventListener("click", showMeme);

// KEYBOARD CONTROLS

document.addEventListener("keydown", event => {
    if (!battleRunning) return;

    if (event.key.toLowerCase() === "a" || event.key === "ArrowLeft") {
        movePlayer("left");
    }

    if (event.key.toLowerCase() === "d" || event.key === "ArrowRight") {
        movePlayer("right");
    }

    if (event.key.toLowerCase() === "w" || event.key === "ArrowUp") {
        jump();
    }

    if (event.code === "Space") {
        event.preventDefault();
        attack();
    }
});
