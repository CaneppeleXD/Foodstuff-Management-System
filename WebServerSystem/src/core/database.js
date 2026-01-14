const { createDatabase } = require("../utilities/database-helper");

// Use the production database file instead of the test one
createDatabase("./database.db");
