function showFlavour(name, desc) {
    document.getElementById("flavourTitle").innerText = name;
    document.getElementById("flavourDesc").innerText = desc;

    document.getElementById("flavourOverlay").style.display = "flex";  // 🔥 KEY CHANGE
}

function closeFlavour() {
    document.getElementById("flavourOverlay").style.display = "none";
}

function closePopup() {
    document.getElementById("flavourPopup").style.display = "none";
}

function goToLogin() {
    window.location.href = "login.html";
}

