const EdamanAPI = require("./edaman-api.js");
const { findByName } = require("../../utilities/food-types.js");
const { getUser } = require("../../utilities/context.js");
const { getAllIngredients } = require("../../logic/ingredients.js");

module.exports = class recipesInterface {
    /**
     * Get 6 raw recipes, unfiltered, used to fill Just For You section
     * @returns {object|undefined} Returns the ingredient object or undefined if none was found
     */
    static async getJFURecipes() {
        let recipes = await this.getAPIInstance().findRecipes();

        return recipes.slice(0, 6);
    }

    /**
     * Get recipes filtered by ingredients, type (region) and portions (yield)
     * @param {Array} ingredients The ingredients to search for, if none, then returns random recipes
     * @param {string} foodTypeName The food's type name, e.g. american, mexican...
     * @param {number} yield_ How many people will eat the meal
     * @param {Boolean} searchMore Will search for more recipes even though they might not fit 100% in the desired filters (ingredients, type, yield)
     * @returns {object|undefined} Returns the ingredient object or undefined if none was found
     */
    static async getRecipes(ingredients, foodTypeName, yield_, searchMore) {
        let type = findByName(foodTypeName);
        let recipes = await this.getAPIInstance().findRecipes(ingredients, ingredients?.length, type);
        if (searchMore) {
            let newRecipes = await this.getAPIInstance().findRecipes(ingredients, 100, type);
            newRecipes.forEach((newRecipe) => recipes.push(newRecipe));
        }
        if (!recipes) return;

        if (ingredients) recipes = this.rankRecipesByIngredients(recipes, ingredients);

        let userIngr;
        if (getUser()) {
            userIngr = await getAllIngredients(getUser().id);
        }
        recipes.forEach((recipe) => {
            this.markIfMissingIngredients(recipe, userIngr);
        });

        recipes.sort((a, b) => {
            let result = b?.ingrRank - a?.ingrRank;
            if (result === 0)
                // If recipes have equal rank, then sort them by the yield that is closer to the desired yield (yield_)
                result = Math.abs(a.yield - yield_) - Math.abs(b.yield - yield_);

            return result;
        });

        return recipes.slice(0, 5);
    }

    /**
     * Rank the recipes accordindly to the ingredients, recipes with the filtered ingredients will rank higher
     * @param {Array|Recipe} recipes The recipes to rank
     * @param {Array|string} ingredients Ingredients filtered
     * @returns {Array|Recipe} Returns the recipes on a different order and ranked
     */
    static rankRecipesByIngredients(recipes, ingredients) {
        // Ranks the recipes found. Recipes with the ingredients to filter rank higher
        for (let i = 0; i < recipes.length; i++) {
            let recipe = recipes[i];
            recipe.ingrRank = 0;
            for (let recipeIngr of recipe.ingredients) {
                for (let filterIngr of ingredients) {
                    if (recipeIngr.food.toLowerCase().includes(filterIngr.toLowerCase())) recipe.ingrRank++;
                }
            }
            /** If the amount of ingredients to filter is equal to the equal ingredients
             *  compared between between the recipe and the filter, then it must rank a lot higher */
            if (recipe.ingredients.length == ingredients.length) recipe.ingrRank *= 10;
        }

        return recipes;
    }

    /**
     * Sets the property missing to true if the user is missing some ingredient from the recipe
     * @param {Array|Recipe} recipes The recipe to mark if user misses some ingredient
     * @param {Array|Object} userIngredients The ingredients the user has
     */
    static markIfMissingIngredients(recipe, userIngredients) {
        if (!userIngredients) return;
        for (let ingredient of recipe.ingredients) {
            let found = false;
            for (let userIngredient of userIngredients) {
                found =
                    found || ingredient.food.toLowerCase().includes(userIngredient.name.toLowerCase()) || userIngredient.name.toLowerCase().includes(ingredient.food.toLowerCase());
            }
            if (!found) {
                recipe.missing = true;
                break;
            }
        }
    }

    static async getRecipesByUri(uris) {
        let recipes = await this.getAPIInstance().findRecipeByURI(uris);
        return recipes;
    }

    static getAPIInstance() {
        return new EdamanAPI();
    }
};
