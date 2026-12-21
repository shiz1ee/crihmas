import {
    saveGift,
    watchGifts,
    getMessage,
    login,
    logout,
    isOwner,
    watchOwner
} from "./firebase.js";

const treeArea = document.getElementById("treeArea");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
const hint = document.getElementById("hint");
const giftLayer = document.getElementById("giftLayer");
const giftPicker = document.getElementById("giftPicker");
const confirmButton = document.getElementById("confirmButton");
const giftOptions = document.querySelectorAll(".giftOption");
const count = document.getElementById("count");
const treeImg = document.getElementById("treeImg");
const messageDialog = document.getElementById("messageDialog");
const messageForm = document.getElementById("messageForm");
const sender = document.getElementById("sender");
const message = document.getElementById("message");
const charCount = document.getElementById("charCount");
const backButton = document.getElementById("backButton");

const readDialog = document.getElementById("readDialog");
const readMessage = document.getElementById("readMessage");
const readSender = document.getElementById("readSender");
const closeButton = document.getElementById("closeButton");

const ownerButton = document.getElementById("ownerButton");
const loginDialog = document.getElementById("loginDialog");
const loginForm = document.getElementById("loginForm");
const cancelLogin = document.getElementById("cancelLogin");
const email = document.getElementById("email");
const password = document.getElementById("password");



let placing = false;
let selectedGift = 1;
let position = null;
let preview = null;

let gifts = [];

function setPlacementMode(active) {
    placing = active;

    hint.hidden = !active;
    cancelButton.hidden = !active;
    hangButton.hidden = active;

    giftPicker.hidden = !active;
    confirmButton.hidden = true;

    treeArea.classList.toggle("placing", active);

    if (active) {
        selectGift(1);
        hint.textContent = "tap the tree where u want your gift!";
    } else {
        preview?.remove();
        preview = null;
        position = null;
        messageForm.reset();
        charCount.textContent = "0 / 500";
    }
}

hangButton.addEventListener("click", () => {
    setPlacementMode(true);
});
cancelButton.addEventListener("click", () => {
    setPlacementMode(false);
});

function selectGift(id) {
    selectedGift = id;

    giftOptions.forEach(option => {
        const giftId = Number(option.dataset.gift);

        option.classList.toggle("selected", giftId === id);
    });

    if (preview) {
        preview.src =  `gift${id}.png`;
    }
}

giftOptions.forEach(option => {
    option.addEventListener("click", () => {
        selectGift(Number(option.dataset.gift));
    });
});

const canvas = document.createElement("canvas");
const ctx = canvas.getContext("2d", {
    willReadFrequently: true
});

function prepareTree() {
    canvas.width = treeImg.naturalWidth;
    canvas.height = treeImg.naturalHeight;

    ctx.drawImage(treeImg, 0, 0);
}

if (treeImg.complete && treeImg.naturalWidth) {
    prepareTree();
} else {
    treeImg.addEventListener("load", prepareTree);
}

function isOnTree(x, y) {
    const pixelX = Math.floor(x * canvas.width);
    const pixelY = Math.floor(y * canvas.height);

    const pixel = ctx.getImageData(
        pixelX,
        pixelY,
        1,
        1
    ).data;

    return pixel[3] > 100;
}

function createGift(id, x, y) {
    const gift = document.createElement("img");

    gift.src = `gift${id}.png`;
    gift.alt = "christmas gift";
    gift.className = "gift";
    gift.draggable = false;

    gift.style.left = `${x * 100}%`;
    gift.style.top = `${y * 100}%`;

    giftLayer.appendChild(gift);

    return gift;
}

treeArea.addEventListener("click", event => {
    if (!placing) return;

    const rect = treeArea.getBoundingClientRect();

    const x = (event.clientX - rect.left) / rect.width;
    const y = (event.clientY - rect.top) / rect.height;

    if (!isOnTree(x, y)) {
        hint.textContent = "on the tree silly!";
        return;
    }

    const occupied = gifts.some(gift => {
        const dx = Math.abs(gift.x - x);
        const dy = Math.abs(gift.y - y);

        return dx < 0.12 && dy < 0.08;
    });

    if (occupied) {
        notify("someone already took that spot!");
        return;
    }

    position = { x, y };

    preview?.remove();

    preview = createGift(selectedGift, x, y);
    preview.classList.add("preview");

    confirmButton.hidden = false;

    hint.textContent = "tap somewhere else to move it!";
});
confirmButton.addEventListener("click", () => {
    if (!position) return;

    messageDialog.showModal();
});
message.addEventListener("input", () => {
    charCount.textContent = `${message.value.length} / 500`;
});
backButton.addEventListener("click", () => {
    messageDialog.close();
});
closeButton.addEventListener("click", () => {
    readDialog.close();
});

 async function openGift(gift) {
    if (placing) return;

    if (!isOwner()) {
        notify("only the tree owner can open this gift!");
        return;
    }

    try {
        const data = await getMessage(gift.id);

        if (!data || !isOwner()) return;

        readMessage.textContent = data.message;
        readSender.textContent = `-${data.sender}`;

        if (!readDialog.open) {
            readDialog.showModal();
        }
    } catch (error) {
        console.error(error);
        notify("couldn't open this gift!");
    }
    
}

function renderGift(gift) {
    const element = createGift(
        gift.design,
        gift.x,
        gift.y
    );

    element.tabIndex = 0;
    element.setAttribute("role", "button");
    element.alt = "open christmas gift";

    element.addEventListener("click", () => {
        openGift(gift);
    });

    element.addEventListener("keydown", event =>  {
        if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            openGift(gift);
        }
    });
}

function updateCount() {
    const total = gifts.length;

    count.textContent = `${total} ${
        total === 1 ? "gift" : "gifts"
    }!`;
}

messageForm.addEventListener("submit", async event => {
    event.preventDefault();

    if (!position) return;

    const name = sender.value.trim();
    const text = message.value.trim();

    if (!name || !text) {
        notify("fill everything in silly!");
        return;
    }

    const gift = {
        design: selectedGift,
        x: position.x,
        y: position.y,
        sender: name,
        message: text
    };

    const button = messageForm.querySelector(
        'button[type="submit"]'
    );

    if (button.disabled) return;

    button.disabled = true;
    backButton.disabled = true;
    button.textContent = "sending...";

    try {
        await saveGift(gift);

        messageDialog.close();
        setPlacementMode(false);
        notify("your gift is on the tree!");
    } catch (error) {
        console.error(error);
        notify("couldn't send your gift, try again!");
    } finally {
        button.disabled = false;
        backButton.disabled = false;
        button.textContent = "send gift!";
    }
});

messageDialog.addEventListener("cancel", event => {
    if (backButton.disabled) event.preventDefault();
});

watchGifts(data => {
    gifts = data;

    giftLayer.querySelectorAll(".gift:not(.preview)")
        .forEach(element => element.remove());

    gifts.forEach(renderGift);

    updateCount();
});

ownerButton.addEventListener("click", async () => {
    if (isOwner()) {
        await logout();
        return;
    }

    loginDialog.showModal();
});

cancelLogin.addEventListener("click", () => {
    loginDialog.close();
});

loginDialog.addEventListener("close", () => {
    loginForm.reset();
});

loginForm.addEventListener("submit", async event => {
    event.preventDefault();

    try {
        await login(email.value.trim(), password.value);
    } catch (error) {
        console.error(error);
        notify("login failed!");
        return;
    }

    loginDialog.close();
    notify("welcome back!");
});

watchOwner(owner => {
    ownerButton.textContent = owner ? "logout" : "owner";

    if (!owner) {
        readDialog.close();
        readMessage.textContent = "";
        readSender.textContent = "";
    }
});

const toast = document.getElementById("toast");

let toastTimer;

function notify(text) {
    clearTimeout(toastTimer);

    const parent = document.querySelector("dialog[open]")
        || document.body;

    parent.appendChild(toast);

    toast.textContent = text;
    toast.hidden = false;

    toastTimer = setTimeout(() => {
        toast.hidden = true;
    }, 2500);
}