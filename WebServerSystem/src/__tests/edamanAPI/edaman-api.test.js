const EdamanAPI = require("../../external/recipesAPI/edaman-api");

describe("Test Edaman API request and response", () => {
    it("Should return response not null", async () => {
        let edamanAPI = new EdamanAPI();
        let response = edamanAPI.sendRequestToEdaman(edamanAPI.buildParams(["chicken", "egg"], 2));
        expect(response).toBeTruthy();
    }, 10000);

    it("Should return success code 200", async () => {
        let edamanAPI = new EdamanAPI();
        let response = await edamanAPI.sendRequestToEdaman(edamanAPI.buildParams(["chicken", "egg"], 2));
        expect(response.status).toBe(200);
    }, 10000);

    it("Should return some hits", async () => {
        let edamanAPI = new EdamanAPI();
        let response = await edamanAPI.sendRequestToEdaman(edamanAPI.buildParams(["chicken", "egg"], 10));
        expect(response.data.hits.length).toBeGreaterThan(0);
    }, 10000);

    it("Should return the recipes not null", async () => {
        let edamanAPI = new EdamanAPI();
        let recipes = await edamanAPI.findRecipes(["chicken", "egg"], 10);
        expect(recipes).toBeTruthy();
    }, 10000);

    it("Should return one or more recipes", async () => {
        let edamanAPI = new EdamanAPI();
        let recipes = await edamanAPI.findRecipes(["chicken", "egg"], 10);
        expect(recipes.length).toBeGreaterThan(0);
    }, 10000);

    it("Should return the name of the recipe not empty", async () => {
        let edamanAPI = new EdamanAPI();
        let recipes = await edamanAPI.findRecipes(["chicken", "egg"], 10);
        expect(recipes[0].name).toBeTruthy();
    }, 10000);

    it("Should return at least one recipe by URI", async () => {
        let edamanAPI = new EdamanAPI();
        let recipes = await edamanAPI.findRecipeByURI("http://www.edamam.com/ontologies/edamam.owl#recipe_db742742099859a8053b992dd3c1f452");
        expect(recipes.length).toBeGreaterThan(0);
    }, 10000);

    it("Should return the name of the recipe not empty", async () => {
        let edamanAPI = new EdamanAPI();
        let recipes = await edamanAPI.findRecipeByURI("http://www.edamam.com/ontologies/edamam.owl#recipe_db742742099859a8053b992dd3c1f452");
        expect(recipes[0].name).toBeTruthy();
    }, 10000);
});
