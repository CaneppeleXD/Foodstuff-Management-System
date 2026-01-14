const { getQuery, insertQuery, updateQuery, deleteQuery, getAllQuery } = require("../utilities/database-helper");

const condition = "WHERE user_id = ? AND name = ? AND storage_id IS NULL";

/**
 * Get all ingredients from all storages of a user
 * @param {number} userId The target user id
 * @returns {object[]} An array of ingredient objects
 */
async function getAllIngredients(userId) {
    return await getAllQuery("ingredients", "WHERE user_id = ?", [userId]);
}

/**
 * Get ingredient from anywhere
 * @param {number} userId The target user id
 * @param {string} ingredientName The ingredient name
 * @returns {object|undefined} Returns the ingredient object or undefined if none was found
 */
async function getIngredient(userId, ingredientName) {
    return await getQuery("ingredients", condition, [userId, ingredientName]);
}

/**
 * Add an ingredient(s), not assigned to any storage
 * @param {number} userId The target user id
 * @param {string} ingredientName The ingredient name
 * @param {number} [amount=1] (optional) The amount to add
 * @returns {object} The ingredient object that was just modified/added for the first time
 */
async function addIngredient(userId, ingredientName, amount = 1) {
    const ingredient = await getIngredient(userId, ingredientName);
    if (ingredient === undefined) {
        const id = await insertQuery("ingredients", { user_id: userId, name: ingredientName, amount: amount });
        return await getQuery("ingredients", "WHERE id = ? AND storage_id IS NULL", [id]);
    }

    await updateQuery("ingredients", { amount: ingredient.amount + amount }, condition, [userId, ingredientName]);
    return await getQuery("ingredients", "WHERE id = ? AND storage_id IS NULL", [ingredient.id]);
}

/**
 * Remove an ingredient(s), not assigned to any storage
 * @param {number} userId The target user id
 * @param {string} ingredientName The ingredient name
 * @param {number} [amount=1] (optional) The amount to remove
 * @returns {object|undefined} The ingredient object that was just modified or undefined if none was found with that name
 */
async function removeIngredient(userId, ingredientName, amount = 1) {
    let ingredient = await getIngredient(userId, ingredientName);

    if (ingredient === undefined) {
        return undefined;
    }

    const newAmount = ingredient.amount - amount < 0 ? 0 : ingredient.amount - amount;
    const id = await updateQuery("ingredients", { amount: newAmount }, "WHERE user_id = ? AND name = ? AND storage_id IS NULL", [userId, ingredientName]);
    return await getQuery("ingredients", "WHERE id = ? AND storage_id IS NULL", [id]);
}

/**
 * Delete an ingredient permanently from the database that is not assigned to a storage
 * @param {number} userId The target user id
 * @param {string} ingredientName The ingredient name
 * @returns {void|undefined} returns undefined only if the ingredient is not allocated to a storage
 */
async function deleteIngredient(userId, ingredientName) {
    let ingredient = await getIngredient(userId, ingredientName);

    if (ingredient === undefined) {
        return undefined;
    }

    await deleteQuery("ingredients", condition, [userId, ingredientName]);
}

module.exports = {
    addIngredient,
    getIngredient,
    getAllIngredients,
    removeIngredient,
    deleteIngredient
};
