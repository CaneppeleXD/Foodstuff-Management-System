const bcrypt = require("bcrypt");

const SALTROUNDS = 10;

/**
 * this function is used to sign up a user
 * hashes the password and inserts the user into the database
 */
const signUpUser = (req, res, next) => {
    // hash the password using bcrypt and then insert into the database
    bcrypt.hash(req.body.password, SALTROUNDS, function (err, hash) {
        query = "INSERT INTO Users (forename, surname, email, password) VALUES(?, ?, ?, ?);";

        query_parameters = [req.body.forename, req.body.surname, req.body.email_address, hash];

        global.db.run(query, query_parameters, function (err) {
            if (err) {
                console.log("Error in signing up user");
                next(err);
            } else {
                console.log("Successfully signed up user");
                res.redirect("/login");
            }
        });
    });
};

/**
 * this function is used to login a user
 * compares the password with the hashed password in the database
 * saves the user_id, email_address and password in the session
 * so that the user can be authenticated
 */
const logInUser = (req, res, next) => {
    query = "SELECT * FROM Users WHERE email = ? OR password = ?;";
    query_parameters = [req.body.email_address, req.body.password];

    global.db.get(query, query_parameters, function (err, row) {
        if (err) {
            next(err);
        } else if (row) {
            bcrypt.compare(req.body.password, row.password, function (err, result) {
                if (result) {
                    const { password, ...userData } = row;
                    req.session.user = userData;
                    req.session.password = password;

                    console.log("Successfully logged in!");
                    res.redirect("/");
                } else {
                    console.log("Incorrect password");
                    res.redirect("/login");
                }
            });
        } else {
            console.log("User not found");
            res.redirect("/login");
        }
    });
};

module.exports = {
    signUpUser,
    logInUser
};
