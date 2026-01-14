const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const { getControlPanelRecipes, kebabToTitleCase, isLoggedIn } = require("../public/helper");
const { logInUser, signUpUser } = require("../services/common-services");
const { deleteFavourite } = require("../logic/favourites");
const { getStoragesForUser } = require("../logic/storage");

// Initialize body parser middleware
router.use(bodyParser.urlencoded({ extended: false }));
router.use(session({ secret: "secret-key", resave: false, saveUninitialized: true }));

/**
 * purpose: render homepage
 * input: title of the page
 * output: render homepage
 */
router.get("/", (req, res) => {
    res.render("homepage", {
        title: "WHAT WILL WE EAT?"
    });
});

/**
 * purpose: render homepage
 * input: title of the page
 * output: render homepage
 */
router.get("/test", (req, res) => {
    res.json("test");
});

/**
 * purpose: for rendering login page
 * input: title of the page
 * output: shows login page with title "Sign In"
 */
router.get("/login", (req, res) => {
    res.render("login", {
        title: "Sign In"
    });
});

/**
 * purpose: for logging in user
 * input: none
 * output: checks user credentials and logs in the user
 */
router.post("/login-user", (req, res, next) => {
    logInUser(req, res, next);
});

/**
 * purpose:render signup page
 * input: none
 * output: render signup page
 */
router.get("/signup", (req, res) => {
    res.render("signup", {
        title: "Sign Up"
    });
});

/**
 * purpose: for signing up user
 * input: none
 * output: signs up the user and redirects to homepage
 */
router.post("/signup-user", (req, res, next) => {
    signUpUser(req, res, next);
});

/**
 * purpose: for logging out user
 * input: none
 * output: destroys the session and redirects to login page
 */
router.get("/logout", (req, res) => {
    req.session.destroy((err) => {
        if (err) {
            res.sendStatus(500);
        }
        res.redirect("/login");
    });
});

/**
 * purpose: render user's control panel
 * input: title of the page
 * output: render user's control panel
 */
router.get("/control-panel", isLoggedIn, (req, res) => {
    getControlPanelRecipes(req).then((data) => {
        res.render("control-panel", {
            title: "Control Panel",
            userName: req.session.user.forename,
            justForYou: data[0],
            favourites: data[1]
        });
    });
});

// TODO should probably be in a backend-only utility/helper file
async function constructProperties(pageName, req) {
    const titleCase = kebabToTitleCase(pageName);
    const userForename = req.session.user.forename;

    let pageProperties = {
        title: `Control-Panel - ${titleCase}`,
        sectionTitle: titleCase,
        userName: userForename
    };

    switch (pageName) {
        case "just-for-you":
            pageProperties.sectionTitle += `, ${userForename}`;
            pageProperties.justForYou = (await getControlPanelRecipes(req))[0];
            break;
        case "favourites":
            pageProperties.favourites = (await getControlPanelRecipes(req))[1];
            break;
        case "my-groceries":
            pageProperties.sectionTitle = "Your Storages"; //, "Ingredients Inside Your <%= storageName %>"];
            pageProperties.storageData = await getStoragesForUser(req.session.user.id);
            break;
    }

    return pageProperties;
}

router.get("/control-panel/:page", isLoggedIn, async (req, res) => {
    const pageName = req.params.page;
    const properties = await constructProperties(pageName, req);

    res.render("partials/control-panel/control-panel", {
        title: properties.title,
        sectionTitle: properties.sectionTitle,
        page: pageName,
        ...properties
    });
});

router.delete("/control-panel/deleteFav", isLoggedIn, (req, res) => {
    console.debug("Will delete favourite ".concat(req.query.userId, " ", req.query.recipeId));
    deleteFavourite(req.query.userId, req.query.recipeId).then((result) => {
        //Result contains the result of a get on the same object deleted, so if not retrieved then the deletion is successfull
        if (!result) {
            res.redirect("/control-panel/favourites");
        }
    });
});

/**
 * purpose: for rendering 404 page
 * input: none
 * output: renders 404 page
 */
router.get("*", function (req, res) {
    res.status(404).render("error404", {
        title: "Error 404"
    });
});

module.exports = router;
