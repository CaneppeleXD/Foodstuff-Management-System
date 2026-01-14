const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const { isLoggedIn } = require("../public/helper");
const recipesInterface = require("../external/recipesAPI/recipes-interface");
const ingredientsLogic = require("../logic/ingredients");

/**
 * purpose: render the start meal page
 * input: none
 * output: the start meal page rendered with option to see recipes with the ingredients on storage or a custom meal
 */
router.get(
    "/",
    isLoggedIn, // private route
    async (req, res) => {
        let recipesFound = await recipesInterface.getRecipes();
        res.render("recipes", {
            title: "Recipes",
            recipes: recipesFound
        });
    }
);

router.post(
    "/",
    isLoggedIn, // private route
    async (req, res) => {
        let recipesFound = await recipesInterface.getRecipes(req.body.ingredients, req.body.type, req.body.yield, true);
        res.render("recipes", {
            title: "Recipes",
            recipes: recipesFound
        });
    }
);

module.exports = router;
