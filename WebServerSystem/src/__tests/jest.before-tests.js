const { createDatabase, runQueries } = require("../utilities/database-helper.js");
const testSetupQueries = require("./setup-queries.js");

module.exports = async () => {
    createDatabase(":memory:");
    await runQueries(testSetupQueries);
};
