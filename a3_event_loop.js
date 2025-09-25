// A3 — Event Loop, reproduce the exact output order
//
// Goal:
//   Fill in the TODO lines so that the console output is EXACTLY:
//
//   1) 1 sync start
//   2) 2 sync end
//   3) 3 microtask: promise.then
//   4) 4 microtask: queueMicrotask
//   5) 5 microtask: nested
//   6) 6 timeout
//
// Rules & Hints:
//   - Use ONLY: console.log, setTimeout(..., 0), Promise.resolve().then(...), queueMicrotask(...)
//   - Microtasks (then/queueMicrotask) run BEFORE the next macrotask (setTimeout).
//   - Microtasks run FIFO (First-In, First-Out). If a microtask enqueues another, the new one runs AFTER the ones already queued.

function runA3(){
    console.clear();
    console.log("Running A3 — Event Loop (homework)");

    // This array holds the correct order of messages we want to see.
    const EXPECTED = [
        "1 sync start",
        "2 sync end",
        "3 microtask: promise.then",
        "4 microtask: queueMicrotask",
        "5 microtask: nested",
        "6 timeout",
    ];

    const seen = []; // We will store our actual message order here.
    // A helper function to both log the message and store it.
    const log = (msg) => { console.log(msg); seen.push(msg); };

    // ─────────────────────────────────────────────────────────────
    // TODO: Write code that produces EXACTLY the EXPECTED order.

    // This runs immediately. It's synchronous code, part of the main script execution.
    log("1 sync start");

    // Schedule a macrotask (should be LAST overall):
    // setTimeout schedules a 'macrotask'. The event loop will only process macrotasks
    // after the current script is finished AND the microtask queue is empty.
    // That's why this will run last, even with a 0ms delay.
    setTimeout(() => {
        log("6 timeout");
    }, 0);

    // Schedule a microtask via Promise.then:
    // .then() on a resolved promise schedules a 'microtask'. Microtasks always run
    // immediately after the current synchronous script finishes, but BEFORE any macrotasks.
    Promise.resolve().then(() => {
        log("3 microtask: promise.then");
        //   Inside that microtask, also enqueue ANOTHER microtask that logs "5 microtask: nested"
        // Because we are scheduling this microtask from WITHIN another microtask,
        // it gets added to the END of the microtask queue. It will run after #4.
        queueMicrotask(() => {
            log("5 microtask: nested");
        });
    });


    // Schedule a queueMicrotask that logs "4 microtask: queueMicrotask"
    // queueMicrotask is another way to schedule a microtask.
    // Since this is scheduled after the Promise.then in the synchronous code,
    // it will be placed in the microtask queue right after the promise's microtask.
    queueMicrotask(() => {
        log("4 microtask: queueMicrotask");
    });

    // End of synchronous section:
    // This also runs immediately. It's the last piece of synchronous code.
    log("2 sync end");
    // ─────────────────────────────────────────────────────────────
    // HOW IT RUNS:
    // 1. All synchronous code runs: "1 sync start", then "2 sync end".
    //    - During this, a macrotask ("6") and two microtasks ("3", "4") are scheduled.
    // 2. The script finishes. The JavaScript engine checks the microtask queue.
    // 3. It finds two tasks. It runs the first one: "3 microtask: promise.then".
    //    - This task schedules a NEW microtask ("5").
    // 4. The engine runs the next task in the queue: "4 microtask: queueMicrotask".
    // 5. The engine checks the microtask queue again. It's not empty! It finds "5".
    // 6. It runs the task for "5": "5 microtask: nested".
    // 7. The microtask queue is now empty. The engine checks the macrotask queue.
    // 8. It finds the setTimeout task and runs it: "6 timeout".


    // Tiny checker (non-blocking)
    setTimeout(() => {
        const pass = EXPECTED.length === seen.length && EXPECTED.every((v, i) => v === seen[i]);
        console.log("---");
        console.log(pass ? " Order matches EXACTLY" : " Order does not match");
        if (!pass) {
            console.log("Expected:", EXPECTED);
            console.log("Got     :", seen);
        }
    }, 100); // Increased timeout to make sure it runs after all other logs
}

// Expose for HTML button
window.runA3 = runA3;