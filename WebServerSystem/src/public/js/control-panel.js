const favouritesLink = document.getElementById("aFavourites");
const myGroceriesLink = document.getElementById("aMyGroceries");

const justForYouItems = document.getElementsByName("justforyou");
const storageItems = document.getElementsByName("storages");
const favouriteItems = document.getElementsByName("favourite");

const allItems = [...justForYouItems, ...storageItems, ...favouriteItems];
const sectionTitle = document.getElementById("h1SectionTitle");

// Hide items
function hideItems(items, additionalAction = () => {}) {
    items.forEach((element) => (element.style.display = "none"));
    additionalAction();
}

// Unhide items
function showItems(items, additionalAction = () => {}) {
    items.forEach((element) => (element.style.display = "block"));
    additionalAction();
}

const newStorageButton = document.getElementById("new-storage-button");
const newIngredientButton = document.getElementById("new-ingredient-button");

const darkOverlay = document.getElementById("dark-overlay");
const addStoragePopup = document.getElementById("add-storage-popup");
const addIngredientPopup = document.getElementById("add-ingredient-popup");

const popupList = [];

if (newStorageButton) {
    newStorageButton.addEventListener("click", () => {
        showItems(addStoragePopup, () => (darkOverlay.style.display = "block"));
    });

    popupList.push(addStoragePopup);
}

if (newIngredientButton) {
    newIngredientButton.addEventListener("click", () => {
        showItems(addIngredientPopup, () => (darkOverlay.style.display = "block"));
    });

    popupList.push(addIngredientPopup);
}

darkOverlay.addEventListener("click", (event) => {
    hideItems(popupList, () => (darkOverlay.style.display = "none"));
    event.stopPropagation();
});

function controlPanelRemoveFavourite(userId, recipeId) {
    console.debug("removing favourite id: ".concat(recipeId, " for user: ", userId));
    const opts = {
        method: "DELETE",
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        }
    };

    fetch(
        "/control-panel/deleteFav?".concat(
            new URLSearchParams({
                userId: userId,
                recipeId: recipeId
            }).toString()
        ),
        opts
    )
        .then((result) => {
            console.log(result);
            if (result) {
                window.location.reload();
            }
        })
        .catch(console.error);
}
