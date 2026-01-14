// Use the production database file instead of the test one
require("./database.js");

const app = require("./app.js");
const port = 3000;

const server = app.listen(port, () => {
    console.log(`Example app listening on port ${port}`);
});

module.exports = server;
