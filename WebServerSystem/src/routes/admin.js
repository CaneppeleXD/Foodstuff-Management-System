const express = require("express");
const router = express.Router();
const session = require("express-session");
const bodyParser = require("body-parser");
const { isAuthorized } = require("../public/helper");
const { getStorageData } = require("../services/admin-services");

// Initialize body parser middleware
router.use(bodyParser.urlencoded({ extended: false }));
router.use(session({ secret: "secret-key", resave: false, saveUninitialized: true }));

/**
 * purpose: render admin page
 * input: settings and posts
 * output: render admin page with settings and posts and a boolean isAdmin for conditional rendering the posts
 */
router.get(
    "/storage", // private route
    isAuthorized, // authorization middleware **** comment/uncomment -> activate/deactivate ****
    async (req, res) => {
        const result = await getStorageData();

        try {
            res.send(result);
        } catch (error) {
            res.send(error.message);
        }
    }
);

module.exports = router;
