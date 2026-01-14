const { insertQuery, getQuery, getAllQuery, updateQuery, deleteQuery } = require("../utilities/database-helper");

/**
 * Creates a new storage location for a user
 * @param {string} storageName The name of the new storage location
 * @param {number} userId The target users id
 * @returns {number} The id of the newly created storage
 */
async function createStorage(storageName, userId) {
    return await insertQuery("storage", { user_id: userId, name: storageName });
}

/**
 * Get a storage via its ID as a user can have multiple storages with the same name
 * @param {number} storageId The target storage id
 * @returns {object|undefined} The storage object OR undefined if none was found
 */
async function getStorageById(storageId) {
    return await getQuery("storage", "WHERE id = ?", [storageId]);
}

/**
 * Get all storages for a particular user
 * @param {number} userId The target users id
 * @returns {object[]|undefined} An array of all storage objects from this suer or undefined if none was found
 */
async function getStoragesForUser(userId) {
    return await getAllQuery("storage", "WHERE user_id = ?", [userId]);
}

/**
 * Delete a storage permanently from the database via id as a user can have multiple storages with the same name
 * @param {number} storageId The target storage id
 * @returns {undefined} Returns undefined if the storage doesn't exist as nothing can be deleted
 */
async function deleteStorage(storageId) {
    return await deleteQuery("storage", "WHERE id = ?", [storageId]);
}

/**
 * Get all ingredients from a storage via id as a user can have multiple storages with the same name
 * @param {number} storageId The target storage id
 * @returns {object[]|undefined} An array of all ingredient objects from within this storage or undefined if none was found
 */
async function getAllFromStorage(storageId) {
    return await getAllQuery("ingredients", "WHERE storage_id = ?", [storageId]);
}

/**
 * Get an ingredient from a storage (undefined if none found)
 * @param {number} id Can either be a storage or ingredient id
 * @param {string} ingredientName Only provide if the id you gave was a storage id
 * @returns {object|undefined} The ingredient object or undefined if none was found
 */
async function getFromStorage(id, ingredientName) {
    if (ingredientName === undefined) {
        return await getQuery("ingredients", "WHERE id = ?", [id]);
    }

    return await getQuery("ingredients", "WHERE storage_id = ? AND name = ?", [id, ingredientName]);
}

/**
 * Add an ingredient(s) to a storage
 * @param {number} storageId The target storage id
 * @param {number} userId The target users id
 * @param {string} ingredientName The ingredient name
 * @param {number} [amount=1] (optional) specify the amount to add
 * @returns {number} The id of the added ingredient
 */
async function addToStorage(storageId, userId, ingredientName, amount = 1) {
    const ingredient = await getFromStorage(storageId, ingredientName);

    if (ingredient === undefined) {
        return await insertQuery("ingredients", { user_id: userId, storage_id: storageId, name: ingredientName, amount: amount });
    }

    return await updateQuery("ingredients", { amount: ingredient.amount + amount }, "WHERE id = ?", [ingredient.id]);
}

/**
 * Remove an ingredient(s) from a storage
 * @param {number} storageId The target storage id
 * @param {string} ingredientName The ingredient name
 * @param {number} [amount=1] (optional) specify the amount to remove
 * @returns {number|undefined} The id of the removed ingredient or undefined if ingredient not found
 */
async function removeFromStorage(storageId, ingredientName, amount = 1) {
    const ingredient = await getFromStorage(storageId, ingredientName);

    if (ingredient === undefined) {
        return undefined;
    }

    const newAmount = ingredient.amount - amount < 0 ? 0 : ingredient.amount - amount;
    return await updateQuery("ingredients", { amount: newAmount }, "WHERE id = ?", [ingredient.id]);
}

/**
 * Delete an ingredient permanently from the database
 * @param {number} storageId The target storage id
 * @param {string} ingredientName The ingredient name
 * @returns {undefined} undefined if the storage or ingredient was not found
 */
async function deleteFromStorage(storageId, ingredientName) {
    return await deleteQuery("ingredients", "WHERE storage_id = ? AND name = ?", [storageId, ingredientName]);
}

module.exports = {
    createStorage,
    getStorageById,
    getStoragesForUser,
    deleteStorage,
    getAllFromStorage,
    getFromStorage,
    addToStorage,
    removeFromStorage,
    deleteFromStorage
};
