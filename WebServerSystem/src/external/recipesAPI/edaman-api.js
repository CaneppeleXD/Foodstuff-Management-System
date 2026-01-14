const axios = require("axios");
const Recipe = require("./recipe.js");

// The structure for this needs to be reviewed, I believe object oriented is not a good way to do this perhaps
module.exports = class EdamanAPI {
    constructor() {
        this.id = "834553f0";
        this.key = "259f75ff57d78a4a78311f743648909a";
        this.url = "https://api.edamam.com/api/recipes/v2";
        this.byUriEndPoint = "/by-uri";
    }

    async findRecipes(ingredients, max, type) {
        const response = await this.sendRequestToEdaman(this.buildParams(ingredients, max, type));
        return this.parseResponse(response);
    }

    async findRecipeByURI(URIs) {
        let params = new ParamObject(this.id, this.key);
        params.uri = URIs;
        const response = await this.sendRequestToEdaman(params, this.byUriEndPoint);
        return this.parseResponse(response);
    }

    async sendRequestToEdaman(params, endPoint) {
        try {
            return await axios.get(endPoint ? this.url + endPoint : this.url, { params: params });
        } catch (error) {
            console.error("Error when sending request to Edaman:" + error);
            if (error.response) return error.response;
            else throw error;
        }
    }

    buildParams(ingredients, max, type) {
        let paramObject = new ParamObject(this.id, this.key);
        this.buildIngredientsParam(paramObject, ingredients, max);
        paramObject.cuisineType = type?.edamanApiId;
        return paramObject;
    }

    buildIngredientsParam(paramObject, ingredients, max) {
        if (ingredients && ingredients.length > 0) {
            paramObject.q = ingredients.join("+");
            paramObject.ingr = max;
        } else {
            paramObject.random = "true";
            paramObject.ingr = 100;
        }
    }

    parseResponse(response) {
        if (response.status == 200) {
            let recipes = [];
            for (let hit of response.data.hits) {
                let edamanRecipe = hit.recipe;
                if (!edamanRecipe.ingredients) continue;
                recipes.push(
                    new Recipe(
                        edamanRecipe.label,
                        edamanRecipe.uri,
                        edamanRecipe.image,
                        edamanRecipe.ingredients.map((ingredient) => {
                            return {
                                text: ingredient.text,
                                amount: ingredient.quantity,
                                food: ingredient.food,
                                measure: ingredient.measure
                            };
                        }),
                        edamanRecipe.yield,
                        edamanRecipe.cuisineType ? edamanRecipe.cuisineType[0] : undefined,
                        edamanRecipe.url,
                        edamanRecipe.images?.LARGE?.url
                    )
                );
            }
            return recipes;
        } else {
            throw new Error("Edaman API Error Status: " + response.status);
        }
    }
};

class ParamObject {
    constructor(app_id, app_key) {
        this.app_id = app_id; // Id to access the API
        this.app_key = app_key; // Key to access the API
        this.type = "public";
        this.q; // Query text
        this.ingr; // Number of ingredients
        this.uri;
        this.cuisineType;
        this.random;
    }
}
