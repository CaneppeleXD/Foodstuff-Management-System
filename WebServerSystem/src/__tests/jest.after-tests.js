// This function runs after all unit tests are complete
module.exports = () => {
    // Deletes everything in the database as the test database is stored in RAM, so closing it deletes it
    global.db.close();
};
