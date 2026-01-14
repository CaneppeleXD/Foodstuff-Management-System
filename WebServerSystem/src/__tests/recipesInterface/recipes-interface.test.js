const recipesInterface = require("../../external/recipesAPI/recipes-interface.js");
const { types } = require("../../utilities/food-types.js");

describe("Test Recipes Interface", () => {
    it("Should return some recipes when ingredients is undefined", async () => {
        let recipes = await recipesInterface.getRecipes();
        expect(recipes.length).toBeGreaterThan(0);
    }, 10000);

    it("Should return recipes filterd by ingredients", async () => {
        let ingredientsToFilterFor = ["chicken", "rice", "egg"];
        let recipes = await recipesInterface.getRecipes(ingredientsToFilterFor);
        expect(recipes.length).toBeGreaterThan(0);
    }, 10000);

    it("Should return at least one recipe with only chicken, rice, and egg", async () => {
        let ingredientsToFilterFor = ["chicken", "rice", "egg"];
        let recipes = await recipesInterface.getRecipes(ingredientsToFilterFor);
        let success = false;
        for (let recipe of recipes) {
            let validIngredients = true;
            // Formats the ingredients in the recipe so it suited for the test
            let formatedRecipeIngredients = recipe.ingredients
                .map((item) => item.food)
                .join(" ")
                .toLowerCase();
            // Loops over the expected ingredients to check if the recipe contain all of them
            for (let ingredient of ingredientsToFilterFor) {
                validIngredients = validIngredients && formatedRecipeIngredients.includes(ingredient);
            }
            success = success || validIngredients;
        }
        if (!success) console.log(recipes.map((recipe) => recipe.ingredients));
        expect(success).toBeTruthy();
    }, 10000);

    it("Should return only American meals", async () => {
        let recipes = await recipesInterface.getRecipes([], types[0].name);
        expect(recipes.length).toBeGreaterThan(0);
        for (let recipe of recipes) {
            expect(recipe.type).toBe(types[0].name.toLowerCase());
        }
    }, 10000);

    it("Should return at least one recipe by URI", async () => {
        let recipes = await recipesInterface.getRecipesByUri("http://www.edamam.com/ontologies/edamam.owl#recipe_db742742099859a8053b992dd3c1f452");
        expect(recipes.length).toBeGreaterThan(0);
    }, 10000);
});
