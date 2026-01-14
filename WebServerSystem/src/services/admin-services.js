const getUserRole = async (email) => {
    const query = "SELECT role FROM Users WHERE email = ?;";
    const query_parameters = [email];

    try {
        const row = await global.db.get(query, query_parameters);
        return row?.role || null;
    } catch (err) {
        console.log("Error in getting user role:", err);
        return null;
    }
};

const getStorageData = async () => {
    const result = await new Promise((resolve, reject) => {
        global.db.all("SELECT * FROM Storage", (err, row) => {
            if (err) {
                console.log("Error retrieving Storage data");
                reject(err);
            } else {
                resolve(row);
            }
        });
    });
    return result;
};

module.exports = {
    getUserRole,
    getStorageData
};
