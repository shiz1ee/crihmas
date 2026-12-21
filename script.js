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
        selectedGift(1);
        hint.textContent = "tap the tree where u want your gift!";
    } else {
        preview?.remove();
        preview = null;
        position = null;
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
    gift.style.top = `${y * 1000}%`;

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

    const gift = {
        design: selectedGift,
        x: position.x,
        y: position.y
    };

    gifts.push(gift);

    createGift(gift.design, gift.x, gift.y);

    count.textContent = `${gifts.length} ${
        gifts.length === 1 ? "gift" : "gifts"
    }!`;

    setPlacementMode(false);
});