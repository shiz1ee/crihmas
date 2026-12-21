const treeArea = document.getElementById("treeArea");
const hangButton = document.getElementById("hangButton");
const cancelButton = document.getElementById("cancelButton");
const hint = document.getElementById("hint");

let placing = false;

function setPlacementMode(active) {
    placing = active;

    hint.hidden = !active;
    cancelButton.hidden = !active;
    hangButton.hidden = active;

    treeArea.classList.toggle("placing", active);
}

hangButton.addEventListener("click", () => {
    setPlacementMode(true);
});
cancelButton.addEventListener("click", () => {
    setPlacementMode(false);
});