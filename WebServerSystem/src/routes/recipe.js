const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const { isLoggedIn } = require("../public/helper");
const recipesInterface = require("../external/recipesAPI/recipes-interface");
const { getUser } = require("../utilities/context");
const { addFavourite, deleteFavourite, getFavourite } = require("../logic/favourites");

/**
 * purpose: render the start meal page
 * input: none
 * output: the start meal page rendered with option to see recipes with the ingredients on storage or a custom meal
 */
router.get(
    "/from/api",
    isLoggedIn, // private route
    async (req, res) => {
        let recipesFound = await recipesInterface.getRecipesByUri(req.query.uri);
        if (recipesFound && recipesFound.length > 0) {
            let favourite = await getFavourite(getUser().id, recipesFound[0].uri);
            recipesFound[0].favourite = favourite ? true : false;
            res.render("recipe", {
                title: "Recipe",
                recipe: recipesFound[0]
            });
        } else {
            res.send("Error, Recipe not found");
        }
    }
);

router.delete("/remove/favourite/from/api/", isLoggedIn, (req, res) => {
    let userId = req.query.userId;
    if (!userId) userId = getUser().id;
    deleteFavourite(userId, req.query.recipeId);
    res.send("success");
});

router.post("/add/favourite/from/api/", isLoggedIn, (req, res) => {
    let userId = req.query.userId;
    if (!userId) userId = getUser().id;
    addFavourite(userId, req.query.recipeId, 1);
    res.send("success");
});

module.exports = router;
