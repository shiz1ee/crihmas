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



let placing = false;
let selectedGift = 1;
let position = null;
let preview = null;

const gifts = [];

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

function openGift(gift) {
    if (placing) return;

    readMessage.textContent = gift.message;
    readSender.textContent = `-${gift.sender}`;

    readDialog.showModal();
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

messageForm.addEventListener("submit", event => {
    event.preventDefault();

    if (!position) return;

    const name = sender.value.trim();
    const text = message.value.trim();

    if (!name || !text) {
        alert("fill everything in silly!");
        return;
    }

    const gift = {
        design: selectedGift,
        x: position.x,
        y: position.y,
        sender: name,
        message: text
    };

    gifts.push(gift);

    renderGift(gift);
    updateCount();

    messageDialog.close();
    messageForm.reset();

    charCount.textContent = "0 / 500";

    setPlacementMode(false);
});