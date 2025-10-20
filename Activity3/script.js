function toggleDarkMode() {
    document.body.classList.toggle("dark-mode");
    const text = document.getElementById("output");
    if (document.body.classList.contains("dark-mode")) {
        text.innerText = "HI THERE!";
    } else {
        text.innerText = "BABYEE!!";
    }
}