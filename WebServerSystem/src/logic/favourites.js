const { getAllQuery, getQuery, insertQuery, deleteQuery } = require("../utilities/database-helper");

const condition = "WHERE user_id = ? AND recipe_id = ? AND recipe_class_id <> 0";

/**
 * Get favourites list
 * @param {number} userId The target user id
 * @returns {object|undefined} Returns the favourites object or undefined if none was found
 */
async function getAllFavourites(userId) {
    return await getAllQuery("favourites", "WHERE user_id = ?", [userId]);
}

/**
 * Get single favourite
 * @param {number} userId The target user id
 * @param {number} recipeId The uid of the recipe
 * @returns {object|undefined} Returns the favourite object or undefined if none was found
 */
async function getFavourite(userId, recipeId) {
    return await getQuery("favourites", condition, [userId, recipeId]);
}

/**
 * Links a recipeId to the userId as favourite recipe
 * @param {number} userId The target user id
 * @param {number} recipeId The uid of the recipe
 * @returns {boolean} true or false based on the outcome
 */
async function addFavourite(userId, recipeId, recipeClassId = 0) {
    const recipe = await getFavourite(userId, recipeId);

    if (recipe === undefined) {
        const id = await insertQuery("favourites", { user_id: userId, recipe_id: recipeId, recipe_class_id: recipeClassId });
        return (await getQuery("favourites", "WHERE user_id = ? AND recipe_id = ?", [userId, recipeId])) != undefined;
    } else {
        // The recipe is already saved in favourites
        return true;
    }
}

/**
 * Unlinks a favourite from a user
 * @param {number} userId The target user id
 * @param {number} recipeId The uid of the recipe
 * @returns {boolean} true or false based on the outcome
 */
async function deleteFavourite(userId, recipeId) {
    let favourite = await getFavourite(userId, recipeId);

    if (favourite === undefined) {
        return undefined;
    }

    const deleted = await deleteQuery("favourites", "WHERE user_id = ? AND recipe_id = ?", [userId, recipeId]);
    console.debug("Deleted ".concat(deleted, " rows"));
    return (await getQuery("favourites", "WHERE user_id = ? AND recipe_id = ?", [userId, recipeId])) != undefined;
}

module.exports = {
    addFavourite,
    getFavourite,
    getAllFavourites,
    deleteFavourite
};
