const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const { isLoggedIn } = require("../public/helper");
const recipesInterface = require("../external/recipesAPI/recipes-interface");
const ingredientsLogic = require("../logic/ingredients");
const { types } = require("../utilities/food-types");

/**
 * purpose: render the start meal page
 * input: none
 * output: the start meal page rendered with option to see recipes with the ingredients on storage or a custom meal
 */
router.get(
    "/",
    isLoggedIn, // private route
    (req, res) => {
        res.render("startMeal", {
            title: "Start Meal"
        });
    }
);

/**
 * purpose: render the steps to create a fine meal for the user
 * input: the query parameter "ingredients" controls the program must render the screen with the user's storage ingredients or not
 * output: a series of steps for the user to go through
 */
router.get(
    "/create",
    isLoggedIn, // private route
    async (req, res) => {
        let ingredients = [];
        if (req.query.ingredients && req.session.user) ingredients = await ingredientsLogic.getAllIngredients(req.session.user.id);
        res.render("startMealCreate", {
            title: "Start Meal Create",
            types: types,
            ingredients: ingredients
        });
    }
);

module.exports = router;
