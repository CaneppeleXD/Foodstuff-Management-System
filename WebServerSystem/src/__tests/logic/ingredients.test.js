const { addIngredient, getIngredient, removeIngredient, deleteIngredient } = require("../../logic/ingredients.js");
const { runQuery, getAllQuery } = require("../../utilities/database-helper.js");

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

describe("Ingredients Tests", () => {
    let ingredientId;

    const mockIngredientName = "Frozen Pizza";
    const userId = res.locals.user.id;

    const expectedItem = {
        name: mockIngredientName,
        id: null,
        amount: 0,
        user_id: userId,
        storage_id: null
    };

    // addIngredient(userId, ingredient); // Create a new entry for that ingredient because it doesn't exist yet
    it("New entry for the ingredient should be added to the database", async () => {
        const ingredient = await addIngredient(userId, mockIngredientName);

        ingredientId = ingredient.id;
        expectedItem.id = ingredient.id;
        expectedItem.amount += 1;

        const ingredients = await getAllQuery("ingredients", "WHERE user_id = ?", [userId]);
        expect(ingredient).toEqual(expectedItem);
        expect(ingredients).toContainEqual(expectedItem);
    });

    // addIngredient(userId, ingredient, 3); // Add 3 of that ingredient to the amount property
    it("Two ingredients should be added to the existing ingredient entry in the database", async () => {
        const amount = 3;
        expectedItem.amount += amount;

        const ingredient = await addIngredient(userId, mockIngredientName, amount);
        const ingredients = await getAllQuery("ingredients", "WHERE user_id = ?", [userId]);

        expect(ingredient).toEqual(expectedItem);
        expect(ingredients).toContainEqual(expectedItem);
    });

    // getIngredient(userId, ingredientName); // Return the ingredient object which includes the amount
    it("Should return the ingredient from the database", async () => {
        const ingredient = await getIngredient(userId, mockIngredientName);
        expect(ingredient).toEqual(expectedItem);
    });

    // removeIngredient(userId, ingredient) // Removes 1 ingredient
    it("Should remove one ingredient from the database", async () => {
        expectedItem.amount -= 1;

        const ingredient = await removeIngredient(userId, mockIngredientName);
        const ingredients = await getAllQuery("ingredients", "WHERE user_id = ?", [userId]);

        // expect(ingredient.amount).toBe(3);
        expect(ingredients).toContainEqual(expectedItem);
    });

    // removeIngredient(userId, ingredient, 2) // Removes the remaining 2 ingredients but doesn't delete the ingredient entry
    it("Should remove the remaining ingredients amount", async () => {
        const ingredient = await removeIngredient(userId, mockIngredientName, expectedItem.amount);
        const ingredients = await getAllQuery("ingredients", "WHERE user_id = ?", [userId]);

        expectedItem.amount = 0;

        expect(ingredient.amount).toBe(0);
        expect(ingredients).toContainEqual(expectedItem);
    });

    // getIngredient(userId, ingredientName) // Returns the ingredient object which includes the amount
    it("Should return 0 amount of this ingredient", async () => {
        const ingredient = await getIngredient(userId, mockIngredientName);
        expect(ingredient).toEqual(expectedItem);
    });

    // deleteIngredient(userId, ingredientName) // Deletes the ingredient entry from the database
    it("Should delete the ingredient", async () => {
        await deleteIngredient(userId, mockIngredientName);

        const ingredients = await getAllQuery("ingredients", "WHERE user_id = ?", [userId]);
        expect(ingredients).not.toContainEqual(expectedItem);
    });

    // deleteIngredient(userId, ingredientName) // Deletes the ingredient entry from the database
    it("Should say that this ingredient is already deleted (undefined)", async () => {
        const err = await deleteIngredient(userId, mockIngredientName);
        expect(err).toBeUndefined();
    });

    // removeIngredient(userId, ingredientName) // As the ingredient no longer exists, it'll return null
    it("Should say that this ingredient doesn't exist to be removed (undefined)", async () => {
        const err = await removeIngredient(userId, mockIngredientName);
        expect(err).toBeUndefined();
    });

    // getIngredient(userId, ingredientName) // As the ingredient no longer exists, it'll return null
    it("Should say that this ingredient doesn't exist to be fetched (undefined)", async () => {
        const err = await getIngredient(userId, mockIngredientName);
        expect(err).toBeUndefined();
    });
});
