const sqlite3 = require("sqlite3").verbose();

/**
 * Create a new database file if none exists or opens an existing one as the variable global.db
 * @param {string} databasePath A string to the relative path of the database file
 * @returns {void}
 */
function createDatabase(databasePath) {
    global.db = new sqlite3.Database(databasePath, function (err) {
        if (err) {
            console.error(err);
            process.exit(1); // Close the app if there's a problem
        } else {
            // Turn foreign keys to on
            global.db.run("PRAGMA foreign_keys=ON");
        }
    });
}

/**
 * Run queries in bulk
 * @param {string[]} queries An array of SQL queries to be run in order
 * @returns {void}
 */
function runQueries(queries) {
    global.db.serialize(() => {
        queries.forEach((query) => {
            global.db.run(query);
        });
    });
}

/**
 * Run any SQL query
 * @param {string} query An SQL query
 * @param {string[]} [params] Parameters to replace the placeholders (?) within the query
 * @returns {object} Returns an object containing the lastID and the number of affected rows
 */
async function runQuery(query, params = []) {
    return new Promise((resolve, reject) => {
        global.db.run(query, params, function (err) {
            if (err) reject(err);
            resolve({ lastID: this.lastID, changes: this.changes });
        });
    });
}

/**
 * Run an SQL insert query
 * @param {string} table The target table name
 * @param {object} data An object containing the data to insert
 * @example insertQuery("table name", { sql_property: newValue, sql_property2: anotherValue })
 * @returns {number} The id of the newly inserted data
 */
async function insertQuery(table, data) {
    const columns = Object.keys(data).join(", ");
    const values = Object.values(data);
    const placeholders = Object.keys(data)
        .map(() => "?")
        .join(", ");

    const query = `INSERT INTO ${table} (${columns}) VALUES (${placeholders})`;

    return new Promise((resolve, reject) => {
        global.db.run(query, values, function (err) {
            if (err) reject(err);
            resolve(this.lastID);
        });
    });
}

/**
 * Run an SQL select query to retrieve a single data entry that matches your requirements
 * @param {string} table The target table name
 * @param {string} [conditions] The database conditions such as a JOIN or WHERE clause
 * @param {string[]} [params] Parameters to replace the placeholders (?) within the conditions
 * @param {string} [selectors="*"] What properties you want to select from the retrieved data
 * @example getQuery("table name")
 *          getQuery("table name", "WHERE property_name = ?", [property_value])
 *          getQuery("table name", "WHERE property_name = ?", [property_value], "property_1, property_2")
 * @returns {object|undefined} The retrieved object or undefined if none was found
 */
async function getQuery(table, conditions = "", params = [], selectors = "*") {
    const query = `SELECT ${selectors} FROM ${table} ${conditions}`;
    return new Promise((resolve, reject) => {
        global.db.get(query, params, function (err, row) {
            if (err) reject(err);
            resolve(row);
        });
    });
}

/**
 * Run an SQL select query to retrieve all data entries that match your requirements
 * @param {string} table The target table name
 * @param {string} [conditions] The database conditions such as a JOIN or WHERE clause
 * @param {string[]} [params] Parameters to replace the placeholders (?) within the conditions
 * @param {string} [selectors="*"] What properties you want to select from the retrieved data
 * @example getAllQuery("table name")
 *          getAllQuery("table name", "WHERE property_name = ?", [property_value])
 *          getAllQuery("table name", "WHERE property_name = ?", [property_value], "property_1, property_2")
 * @returns {object[]|undefined} An array of retrieved objects or undefined if none was found
 */
async function getAllQuery(table, conditions = "", params = [], selectors = "*") {
    const query = `SELECT ${selectors} FROM ${table} ${conditions}`;
    return new Promise((resolve, reject) => {
        global.db.all(query, params, function (err, rows) {
            if (err) reject(err);
            resolve(rows);
        });
    });
}

/**
 * Run an SQL update query
 * @param {string} table The target table name
 * @param {object} data An object containing the data to update
 * @param {string} [conditions] The database conditions such as a JOIN or WHERE clause
 * @param {string[]} [params] Parameters to replace the placeholders (?) within the conditions
 * @example updateQuery("table name", { property_name: propertyValue, another_property: anotherValue })
 *          updateQuery("table name", { property_name: propertyValue, another_property: anotherValue },"WHERE property_name = ?", [property_value])
 * @returns {number} The id of the newly updated data
 */
async function updateQuery(table, data, conditions = "", params = []) {
    const values = [...Object.values(data), ...params];
    const setClause = Object.keys(data)
        .map((key) => `${key} = ?`)
        .join(", ");

    const query = `UPDATE ${table} SET ${setClause} ${conditions}`;

    return new Promise((resolve, reject) => {
        global.db.run(query, values, function (err) {
            if (err) reject(err);
            resolve(this.lastID);
        });
    });
}

/**
 * Run an SQL delete from query
 * @param {string} table The target table name
 * @param {string} [conditions] The database conditions such as a JOIN or WHERE clause
 * @param {string[]} [params] Parameters to replace the placeholders (?) within the conditions
 * @returns {number} The number of affected rows
 */
async function deleteQuery(table, conditions = "", params = []) {
    const query = `DELETE FROM ${table} ${conditions}`;

    return new Promise((resolve, reject) => {
        global.db.run(query, params, function (err) {
            if (err) reject(err);
            resolve(this.changes);
        });
    });
}

module.exports = {
    createDatabase,
    runQueries,
    runQuery,
    insertQuery,
    getQuery,
    getAllQuery,
    updateQuery,
    deleteQuery
};
