/*==================== MENU SHOW Y HIDDEN ====================*/
const navMenu = document.getElementById("nav-menu"),
    navToggle = document.getElementById("nav-toggle"),
    navClose = document.getElementById("nav-close");

/*===== MENU SHOW =====*/
/* Validate if constant exists */
if (navToggle) {
    navToggle.addEventListener("click", () => {
        navMenu.classList.add("show-menu");
    });
}
/*===== MENU HIDDEN =====*/
/* Validate if constant exists */
if (navClose) {
    navClose.addEventListener("click", () => {
        navMenu.classList.remove("show-menu");
    });
}
/*==================== REMOVE MENU MOBILE ====================*/
const navLink = document.querySelectorAll(".nav__link");

function linkAction() {
    const navMenu = document.getElementById("nav-menu");
    // When we click on each nav__link, we remove the show-menu class
    navMenu.classList.remove("show-menu");
}
navLink.forEach((n) => n.addEventListener("click", linkAction));
/*==================== ACCORDION SKILLS ====================*/
const skillsContent = document.getElementsByClassName("skills__content"),
    skillsHeader = document.querySelectorAll(".skills__header");

function toggleSkills() {
    let itemClass = this.parentNode.className;

    for (i = 0; i < skillsContent.length; i++) {
        skillsContent[i].className = "skills__content skills__close";
    }
    if (itemClass === "skills__content skills__close") {
        this.parentNode.className = "skills__content skills__open";
    }
}

skillsHeader.forEach((el) => {
    el.addEventListener("click", toggleSkills);
});

/*==================== SCROLL SECTIONS ACTIVE LINK ====================*/
const sections = document.querySelectorAll("section[id]");

function scrollActive() {
    const scrollY = window.pageYOffset;

    sections.forEach((current) => {
        const sectionHeight = current.offsetHeight;
        const sectionTop = current.offsetTop - 50;
        sectionId = current.getAttribute("id");

        if (scrollY > sectionTop && scrollY <= sectionTop + sectionHeight) {
            document.querySelector(".nav__menu a[href*=" + sectionId + "]").classList.add("active-link");
        } else {
            document.querySelector(".nav__menu a[href*=" + sectionId + "]").classList.remove("active-link");
        }
    });
}
window.addEventListener("scroll", scrollActive);
/*==================== CHANGE BACKGROUND HEADER ====================*/
function scrollHeader() {
    const nav = document.getElementById("header");
    // When the scroll is greater than 200 viewport height, add the scroll-header class to the header tag
    if (this.scrollY >= 80) nav.classList.add("scroll-header");
    else nav.classList.remove("scroll-header");
}
window.addEventListener("scroll", scrollHeader);
/*==================== SHOW SCROLL UP ====================*/
function scrollUp() {
    const scrollUp = document.getElementById("scroll-up");
    // When the scroll is higher than 560 viewport height, add the show-scroll class to the a tag with the scroll-top class
    if (this.scrollY >= 560) scrollUp.classList.add("show-scroll");
    else scrollUp.classList.remove("show-scroll");
}
window.addEventListener("scroll", scrollUp);
/*==================== DARK LIGHT THEME ====================*/
const themeButton = document.getElementById("theme-button");
const darkTheme = "dark-theme";
const iconTheme = "uil-sun";

// Previously selected topic (if user selected)
const selectedTheme = localStorage.getItem("selected-theme");
const selectedIcon = localStorage.getItem("selected-icon");

// We obtain the current theme that the interface has by validating the dark-theme class
const getCurrentTheme = () => (document.body.classList.contains(darkTheme) ? "dark" : "light");
const getCurrentIcon = () => (themeButton.classList.contains(iconTheme) ? "uil-moon" : "uil-sun");

// We validate if the user previously chose a topic
if (selectedTheme) {
    // If the validation is fulfilled, we ask what the issue was to know if we activated or deactivated the dark
    document.body.classList[selectedTheme === "dark" ? "add" : "remove"](darkTheme);
    themeButton.classList[selectedIcon === "uil-moon" ? "add" : "remove"](iconTheme);
}

// Activate / deactivate the theme manually with the button
themeButton.addEventListener("click", () => {
    // Add or remove the dark / icon theme
    document.body.classList.toggle(darkTheme);
    themeButton.classList.toggle(iconTheme);
    // We save the theme and the current icon that the user chose
    localStorage.setItem("selected-theme", getCurrentTheme());
    localStorage.setItem("selected-icon", getCurrentIcon());
});

/*==================== START MEAL CREATE ====================*/
const startMealCreateBackButton = document.querySelector(".startMC__main form button.back-button");
const startMealCreateNextButton = document.querySelector(".startMC__main form button.next-button");
const startMealCreateFieldSets = document.querySelectorAll(".startMC__main form fieldset");
const addIngredientButton = document.querySelector("#addNewIngredient button");
const addIngredientInput = document.querySelector("#addNewIngredient input");
const ingredientsDiv = document.querySelector("#ingredientsSet #ingredientsToSelect");

if (startMealCreateBackButton && startMealCreateNextButton && startMealCreateFieldSets && addIngredientButton) {
    let currentStartMealCreateFieldSet = 0;
    startMealCreateFieldSets[currentStartMealCreateFieldSet].classList.remove("hidden");
    startMealCreateBackButton.addEventListener("click", (e) => {
        e.preventDefault();
        if (currentStartMealCreateFieldSet - 1 >= 0) {
            startMealCreateFieldSets[currentStartMealCreateFieldSet].classList.add("hidden");
            // CHANGES THE BUTTON'S TEXT TO DEFAULT WHEN USER HAS COME BACK FROM THE LAST STEP
            if (currentStartMealCreateFieldSet == startMealCreateFieldSets.length - 1) startMealCreateNextButton.innerHTML = "Next";
            currentStartMealCreateFieldSet--;
            startMealCreateFieldSets[currentStartMealCreateFieldSet].classList.remove("hidden");
        } // IF BACK WAS CLICKED IN THE FIRST PAGE, RETURN TO THE LAST PAGE VISITED
        else window.history.go(-1);
    });
    startMealCreateNextButton.addEventListener("click", (e) => {
        if (currentStartMealCreateFieldSet + 1 < startMealCreateFieldSets.length) {
            e.preventDefault();
            startMealCreateFieldSets[currentStartMealCreateFieldSet].classList.add("hidden");
            currentStartMealCreateFieldSet++;
            // CHANGES THE BUTTON'S TEXT WHEN IN THE LAST STEP
            if (currentStartMealCreateFieldSet == startMealCreateFieldSets.length - 1) e.target.innerHTML = "Show Recipes";
            startMealCreateFieldSets[currentStartMealCreateFieldSet].classList.remove("hidden");
        }
    });

    addIngredientButton.addEventListener("click", (e) => {
        const value = addIngredientInput.value;
        if (!value) return;
        ingredientsDiv.innerHTML += `
        <div class="startMC__divList">
            <label>
                ${value}
                <input type="checkbox" id="tomato" name="ingredients[]" value="${value}" checked>
            </label>
        </div>
        `;
        addIngredientInput.value = "";
    });
}

/*==================== RECIPE ====================*/
function getCookie(cookieName) {
    let cookies = document.cookie;
    let cookieArray = cookies.split("; ");

    for (let i = 0; i < cookieArray.length; i++) {
        let cookie = cookieArray[i];
        let [name, value] = cookie.split("=");

        if (name === cookieName) {
            return decodeURIComponent(value);
        }
    }

    return null;
}

function recipeAddFavourite(recipeUri) {
    console.debug("adding favourite id: ".concat(recipeUri));
    const opts = {
        method: "POST",
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        },
        credentials: "include"
    };

    fetch(
        "/recipe/add/favourite/from/api?".concat(
            new URLSearchParams({
                recipeId: recipeUri
            }).toString()
        ),
        opts
    )
        .then(() => {
            document.querySelector(".recipe__favourite").innerHTML = `
            <p><strong>Remove from Favourites</strong></p>
            <span class="fa fa-star contP__rating-checked"></span>
            `;
            document.querySelector(".recipe__favourite").onclick = () => {
                recipeRemoveFavourite(recipeUri);
            };
        })
        .catch(console.error);
}

function recipeRemoveFavourite(recipeUri) {
    console.debug("removing favourite id: ".concat(recipeUri));
    const opts = {
        method: "DELETE",
        headers: {
            "Content-type": "application/json; charset=UTF-8"
        },
        credential: "include"
    };

    fetch(
        "/recipe/remove/favourite/from/api?".concat(
            new URLSearchParams({
                recipeId: recipeUri
            }).toString()
        ),
        opts
    )
        .then(() => {
            document.querySelector(".recipe__favourite").innerHTML = `
            <p><strong>Add to Favourites</strong></p>
            <span class="fa fa-star"></span>
            `;
            document.querySelector(".recipe__favourite").onclick = () => {
                recipeAddFavourite(recipeUri);
            };
        })
        .catch(console.error);
}
