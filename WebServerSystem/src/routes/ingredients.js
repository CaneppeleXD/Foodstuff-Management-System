const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const { isLoggedIn } = require("../public/helper");
const recipesInterface = require("../external/recipesAPI/recipes-interface");
const { getUser } = require("../utilities/context");
const { addFavourite, deleteFavourite, getFavourite } = require("../logic/favourites");
const { insertQuery, getQuery, updateQuery } = require("../utilities/database-helper");
const { addIngredient, getIngredient } = require("../logic/ingredients");

/**
 * purpose: render the start meal page
 * input: none
 * output: the start meal page rendered with option to see recipes with the ingredients on storage or a custom meal
 */
// router.get(
//     "/from/api",
//     isLoggedIn, // private route
//     async (req, res) => {
//         let recipesFound = await recipesInterface.getRecipesByUri(req.query.uri);
//         if (recipesFound && recipesFound.length > 0) {
//             let favourite = await getFavourite(getUser().id, recipesFound[0].uri);
//             recipesFound[0].favourite = favourite ? true : false;
//             res.render("recipe", {
//                 title: "Recipe",
//                 recipe: recipesFound[0]
//             });
//         } else {
//             res.send("Error, Recipe not found");
//         }
//     }
// );

// router.delete("/remove/favourite/from/api/", isLoggedIn, (req, res) => {
//     let userId = req.query.userId;
//     if (!userId) userId = getUser().id;
//     deleteFavourite(userId, req.query.recipeId);
//     res.send("success");
// });

const closeExpiration = async (days) => {
    const rangeInSeconds = daysToSeconds(days);
    console.log(Date.now() / 1000 + rangeInSeconds);
    const itemCloseToExpiration = await getQuery("tag_ingredient", "WHERE date_added+expiration_seconds < ? and in_fridge = true ORDER BY date_added+expiration_seconds ASC", [Date.now() / 1000 + rangeInSeconds]);
    if (itemCloseToExpiration) {
        const ingredient = await getQuery("ingredients", "WHERE id = ?", [itemCloseToExpiration.ingredient_id]);
        return ingredient && ingredient.name ? [ingredient.name, secondsToDays(itemCloseToExpiration.expiration_seconds+itemCloseToExpiration.date_added-Date.now()/1000)] : [];
    }
    else
        return [];
}

router.post("/register/tag", async (req, res) => {
    const userId = 4;
    const itemName = req.body.itemName;
    const tagId = req.body.tagId;
    console.log(`itemName: ${itemName}  tagId: ${tagId}`);
    const tagDB = await getQuery("tag_ingredient", "WHERE tag_id = ?", [tagId]);
    if (tagDB) {
        const ingredient = await getQuery("ingredients", "WHERE id = ?", [tagDB.ingredient_id]);
        res.json(ingredient);
    } else {
        const ingredient = await addIngredient(userId, itemName, 0);
        insertQuery("tag_ingredient", { tag_id: tagId, ingredient_id: ingredient.id, in_fridge: false });
        res.json({ success: true });
    }
});

router.get("/tag/detected/:tagId", async (req, res) => {
    const tagId = req.params.tagId;
    const daysExpiration = req.query.daysExpiration;
    console.log(daysExpiration);
    const userId = 4;
    const tagIngredient = await getQuery("tag_ingredient", "WHERE tag_id = ?", [tagId]);
    console.log(tagId);
    if (!tagIngredient) {
        res.status(404);
        res.send("Tag not Registered");
        return;
    }

    updateQuery(
        "tag_ingredient",
        {
            in_fridge: !tagIngredient.in_fridge,
            expiration_seconds: daysExpiration > 0 ? daysToSeconds(daysExpiration) : tagIngredient.expiration_seconds,
            date_added: daysExpiration > 0 ? Date.now() / 1000 : tagIngredient.date_added
        },
        "WHERE id = ?",
        [tagIngredient.id]
    );
    const amount = tagIngredient.in_fridge ? -1 : 1;
    const ingredient = await getQuery("ingredients", "WHERE id = ?", [tagIngredient.ingredient_id]);
    await addIngredient(userId, ingredient.name, amount);
    res.status(200);
    res.send(`Item ${tagIngredient.in_fridge ? "removed" : "added"}`);
    return;
});

router.get("/close/expiration", async (req, res) => {
    const range = req.query.range;
    const closeExpirationItem = await closeExpiration(range);
    res.send(closeExpirationItem.length > 0 ? closeExpirationItem[0] : "");
});

router.get("/infridge/:tagId", async (req, res) => {
    const tagId = req.params.tagId;
    const tagIngredient = await getQuery("tag_ingredient", "WHERE tag_id = ?", [tagId]);
    console.log(tagIngredient);
    if (tagIngredient && tagIngredient.in_fridge)
        res.send("true");
    else
        res.send("false");
});

router.post("/alexa", async (req, res) => {
    console.log(req.body);
    const itemExpiringSoon = await closeExpiration(5);
    res.json({
        version: "1.0",
        response: {
            outputSpeech: {
                type: "PlainText",
                text: itemExpiringSoon.length > 0 ? `${itemExpiringSoon[0]} is close to its expiration date and will expire in ${itemExpiringSoon[1]} days` : "No product is close to its expiration date"
            },
            shouldEndSession: true
        }
    });
});

function daysToSeconds(days) {
    return days * 24 * 60 * 60;
}

function secondsToDays(seconds) {
    return Math.ceil(seconds / 60 / 60 / 24);
}

module.exports = router;
