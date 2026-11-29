
// JANUS Alpha 0.1
// Main application logic

console.log("JANUS initialized successfully.");

document.addEventListener("DOMContentLoaded", () => {

    const exploreButton = document.querySelector(".button");

    if (exploreButton) {
        exploreButton.addEventListener("click", () => {
            console.log("JANUS research section opened.");
        });
    }

});
