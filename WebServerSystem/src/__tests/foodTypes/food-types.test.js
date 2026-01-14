const { findByName, types } = require("../../utilities/food-types");

describe("Test food types", () => {
    it("Should return the american food type", async () => {
        let type = findByName("american");
        expect(type).toMatchObject(types[0]);
    });
});
