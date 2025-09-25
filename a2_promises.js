// This function simulates fetching a user from a database with a delay.
// It uses the "callback" pattern: the last argument is a function to call when it's done.
// The callback receives (error, data).
function getUserCB(id, cb) {
    setTimeout(() => cb(null, { id, name: "User" + id }), 200);
}

// This simulates fetching a user's orders. It can randomly result in success,
// an empty list of orders, or a database error.
function getOrdersCB(userId, cb) {
    setTimeout(() => {
        const chance = Math.random();
        // ~30% empty orders to drive the business-rule error
        if (chance < 0.3) return cb(null, []);
        // ~10% real error to prove error propagation still works
        if (chance < 0.4) return cb(new Error("DB failure"));
        cb(null, ["o1", "o2"]);
    }, 250);
}

// This simulates fetching recommendations for a user.
function getRecsCB(userId, cb) {
    setTimeout(() => cb(null, ["r1", "r2", "r3"]), 180);
}


// TODO: use promisify
// This is a powerful utility function.
// It takes a function that uses the (err, data) callback style (like the ones above)...
function promisify(fn) {
    // ...and returns a NEW function that returns a Promise.
    return function (...args) {
      // It returns a new Promise.
      return new Promise((resolve, reject) => {
        // Inside the promise, we call the original function.
        // We pass along all the original arguments (...args).
        // And for the final argument (the callback), we provide our own function.
        fn(...args, (err, data) => {
            // If the original function calls back with an error, we reject the promise.
            // Otherwise, we resolve it with the data.
            err ? reject(err) : resolve(data);
        });
      });
    };
}


// TODO: create wrappers using promisify
// Now we use our 'promisify' utility to convert our callback functions into promise-based functions.
const getUserP   = promisify(getUserCB);
const getOrdersP = promisify(getOrdersCB);
const getRecsP   = promisify(getRecsCB);

/* ──────────────────────────────────────────────────────────────────────────
   - After fetching user and orders, INSERT a step that rejects with
     new Error("No orders") if orders.length === 0.
   - Catch all errors ONCE at the end (one .catch).
   - Always log "Done (sequential)" in a .finally().
────────────────────────────────────────────────────────────────────────── */
function runSequential() {
    console.log("— SEQUENTIAL —");
    // This function runs the async operations one after another.
    return getUserP(1)
        .then(user => {
            // .then() is called when the previous promise (getUserP) successfully resolves.
            console.log("user:", user);
            // We start the next async operation here and return its promise.
            // This is how we chain them together.
            return getOrdersP(user.id);
        })
        .then(orders => {
            // This .then() is for when getOrdersP resolves.
            // TODO: business-rule failure here
            // This is a business rule check. If a user has no orders, we consider it an error.
            if (orders.length === 0) {
                // We 'throw' an error to stop the success chain and jump to the .catch() block.
                throw new Error("No orders");
            }
            // If the check passes, we return the data to be used in the next .then().
            // We don't have recommendations yet, so we just pass what we have.
            return { orders };
        })
        .then(({ orders }) => {
            // This part of the chain was expecting recommendations, but for the sequential task,
            // we only have user and orders. Let's log what we have.
            console.log("final (sequential):", { orders });
        })
        .catch(err => {
            // .catch() will execute if ANY of the preceding promises in the chain are rejected
            // or if an error is thrown inside a .then().
            console.error("Caught (sequential):", err.message);
        })
        .finally(() => {
            // .finally() ALWAYS runs, whether the promise chain succeeded or failed.
            // It's perfect for cleanup or logging that should always happen.
            console.log("Done (sequential)");
        });
}

/* ──────────────────────────────────────────────────────────────────────────
   - First getUserP(2).
   - Then, in a single .then, kick off Promise.all([getOrdersP(id), getRecsP(id)]).
   - Log the combined results structure: { user, orders, recommendations }.
   - Use a single .catch and .finally (like above).
────────────────────────────────────────────────────────────────────────── */
function runParallel() {
    console.log("— PARALLEL —");
    // This function runs some operations at the same time.
    return getUserP(2)
        .then(user => {
            // After we have the user, we need to get their orders AND recommendations.
            // These two operations don't depend on each other, so we can run them in parallel.
            console.log("user:", user);
            // Promise.all takes an array of promises and waits for ALL of them to complete.
            return Promise.all([
                getOrdersP(user.id),      // Start fetching orders
                getRecsP(user.id)         // Start fetching recommendations AT THE SAME TIME
            ]).then(([orders, recommendations]) => {
                // When BOTH are done, this .then() is called.
                // The results come in an array, in the same order as the promises.
                // We then combine all our data (user, orders, recs) into one object.
                return { user, orders, recommendations };
            });
        })
        .then(({ user, orders, recommendations }) => {
            // This .then() receives the combined result object.
            console.log("final (parallel):", { user, orders, recommendations });
        })
        .catch(err => {
            // Just like before, this catches any error from getUserP or from Promise.all.
            // If EITHER getOrdersP or getRecsP fails, Promise.all will reject immediately.
            console.error("Caught (parallel):", err.message);
        })
        .finally(() => {
            // And this always runs at the end.
            console.log("Done (parallel)");
        });
}

/* ──────────────────────────────────────────────────────────────────────────
Optional -- Promise.race demo
   - Race two simple promises with different delays; log the winner.
   - Keep it tiny; focus remains on the above tasks.
────────────────────────────────────────────────────────────────────────── */
function runRaceOptional() {
    console.log("— RACE (optional) —");
    // p2 will resolve faster (60ms) than p1 (120ms).
    const p1 = new Promise(res => setTimeout(() => res("p1"), 120));
    const p2 = new Promise(res => setTimeout(() => res("p2"), 60));

    // Promise.race also takes an array of promises.
    // However, it resolves or rejects as soon as the FIRST promise in the array resolves or rejects.
    // It doesn't wait for the others. The "winner" is the one that finishes first.
    Promise.race([p1, p2]).then(winner => {
        // In this case, p2 will win.
        console.log("race winner:", winner);
    });
}

/* ──────────────────────────────────────────────────────────────────────────
   ENTRY POINT for the HTML button
────────────────────────────────────────────────────────────────────────── */
function runA2() {
    console.clear();
    console.log("Running A2 — Promises");

    // Run sequential first (re-run a few times to trigger empty orders / DB failure paths)
    runSequential()
        .then(() => runParallel())
        .then(() => runRaceOptional());
}

// Expose for index.html button
window.runA2 = runA2;