const {
    createStorage,
    getStorageById,
    addToStorage,
    getAllFromStorage,
    getFromStorage,
    removeFromStorage,
    deleteFromStorage,
    deleteStorage,
    getStoragesForUser
} = require("../../logic/storage.js");
const { runQuery, getAllQuery, getQuery } = require("../../utilities/database-helper.js");

let res = {
    locals: {
        user: {
            id: 2
        }
    }
};

beforeAll(async () => {
    res.locals.user = await runQuery("SELECT * FROM users WHERE id = ?", 2);
});

describe("Virtual Storage Tests", () => {
    let storageId;
    const userId = res.locals.user.id;
    const mockIngredientName = "Chicken";

    // createStorage(name, userId) // Creates a new storage and adds it to the DB, also returns it as a JS object so it can be used right away
    it("New entry for the storage should be added to the database", async () => {
        storageId = await createStorage("Fridge", userId);
        const storage = await getStorageById(storageId);

        const storageLocations = await getAllQuery("storage", "WHERE user_id = ?", [userId]);
        expect(storageLocations).toContainEqual(storage);
    });

    // getStorageById(storageId)
    it("Returns a storage JS object", async () => {
        const storage = await getStorageById(storageId);
        const storageLocations = await getAllQuery("storage", "WHERE user_id = ?", [userId]);
        expect(storageLocations).toContainEqual(storage);
    });

    // getStoragesForUser(userId)
    it("Returns a storage JS object", async () => {
        const storages = await getStoragesForUser(userId);
        const storageLocations = await getAllQuery("storage", "WHERE user_id = ?", [userId]);
        expect(storageLocations).toEqual(storages);
    });

    // getStorageById(storageId) should return -1 when nothing is found
    it("Trying to return an invalid storageId should return undefined", async () => {
        const storage = await getStorageById(9999999);
        expect(storage).toBeUndefined();
    });

    // getAllFromStorage(storageId) should return an empty array
    it("Should return an empty array if nothing is in the storage", async () => {
        const contents = await getAllFromStorage(storageId);
        expect(contents).toEqual([]);
    });

    // addToStorage(storageId, ingredientName) - adds one to storage
    it("Should add one ingredient to this storage", async () => {
        const ingredientId = await addToStorage(storageId, userId, mockIngredientName);
        const retrievedViaName = await getQuery("ingredients", "WHERE storage_id = ? AND name = ?", [storageId, mockIngredientName]);

        const retrievedViaId = await getQuery("ingredients", "WHERE id = ?", [ingredientId]);
        expect(retrievedViaName).toEqual(retrievedViaId);
    });

    // addToStorage(storageId, ingredientName, amount) // Add multiple of this ingredient
    it("Should add multiple ingredient to this storage", async () => {
        const amount = 3;

        const ingredientId = await addToStorage(storageId, userId, mockIngredientName, amount);
        const ingredient = await getQuery("ingredients", "WHERE id = ?", [ingredientId]);

        expect(ingredient.amount).toBe(amount + 1);
    });

    // getAllFromStorage(storageId)
    it("Should return a list of ingredients, this time not empty", async () => {
        const contents = await getAllFromStorage(storageId);
        expect(contents).not.toEqual([]);
    });

    // getFromStorage(storageId, ingredientName)
    it("Should return the ingredient from the storage", async () => {
        const expectedItem = {
            name: mockIngredientName,
            amount: 4,
            user_id: userId,
            storage_id: storageId
        };

        const { id, ...ingredient } = await getFromStorage(storageId, mockIngredientName);
        expect(ingredient).toEqual(expectedItem);
    });

    // removeFromStorage(storageId, ingredientName, amount)
    it("Ingredient should be removed from the storage space", async () => {
        const id = await removeFromStorage(storageId, mockIngredientName, 4);

        const ingredient = await getFromStorage(id);
        expect(ingredient.amount).toBe(0);
    });

    // removeFromStorage(storageId, ingredientName, amount) // Will error because this user has no more "amount" left to remove
    it("The amount of an ingredient being removed should not go below 0", async () => {
        const id = await removeFromStorage(storageId, mockIngredientName, 4);

        const ingredient = await getFromStorage(id);
        expect(ingredient.amount).toBe(0);
    });

    // deleteFromStorage(storageId, ingredientName)
    it("Should remove an ingredient entirely from a storage", async () => {
        await deleteFromStorage(storageId, mockIngredientName);
        const ingredient = await getFromStorage(storageId, mockIngredientName);
        expect(ingredient).toBeUndefined();
    });

    // deleteFromStorage(storageId, ingredientName)
    it("Should removing the same ingredient because its already deleted", async () => {
        const success = await deleteFromStorage(storageId, mockIngredientName);
        expect(success).toBeFalsy();
    });

    // removeFromStorage(storageId, ingredientName, amount) // Will error because this user has no more "amount" left to remove
    it("Should return undefined when removing from a storage if the ingredient exist", async () => {
        const id = await removeFromStorage(storageId, mockIngredientName, 5);
        expect(id).toBeUndefined();
    });

    // deleteStorage(storageId) // Deletes this storage from the DB
    it("Should delete this entry from the DB", async () => {
        const success = await deleteStorage(storageId);
        expect(success).toBeTruthy();
    });

    // deleteStorage(storageId) // Deletes this storage from the DB
    it("Should return false as the storage is already deleted", async () => {
        const success = await deleteStorage(storageId);
        expect(success).toBeFalsy();
    });

    it("Should return undefined as the storage no longer exists", async () => {
        const storage = await getStorageById(storageId);
        expect(storage).toBeUndefined();
    });
});
