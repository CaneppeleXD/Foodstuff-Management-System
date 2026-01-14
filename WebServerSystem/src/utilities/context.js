const asyncHooks = require("async_hooks");

const store = new Map();

const asyncHook = asyncHooks
    .createHook({
        init(asyncId, type, triggerAsyncId) {
            if (store.has(triggerAsyncId)) {
                store.set(asyncId, store.get(triggerAsyncId));
            }
        },
        destroy(asyncId) {
            store.delete(asyncId);
        }
    })
    .enable();

function setUser(user) {
    store.set(asyncHooks.executionAsyncId(), user);
}

function getUser() {
    return store.get(asyncHooks.executionAsyncId());
}

function userContext(req, res, next) {
    if (req.session && req.session.user) {
        setUser(req.session.user);
    }
    next();
}

module.exports = { setUser, getUser, userContext };
