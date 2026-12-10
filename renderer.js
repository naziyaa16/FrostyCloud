// ==========================
// AUTH (LOGIN / SIGNUP)
// ==========================

// Electron file system (keep only one)
const fs = require('fs');

/* FORM TOGGLE (keep only one) */
function showForm(type) {
    let login = document.getElementById("loginForm");
    let signup = document.getElementById("signupForm");

    if (login && signup) {
        login.classList.add("hidden");
        signup.classList.add("hidden");

        document.getElementById(type + "Form").classList.remove("hidden");
    }
}

/* SIGN UP */
function signUp() {
    if (!fs) return;

    let user = document.getElementById("su_user")?.value;
    let email = document.getElementById("su_email")?.value;
    let pass = document.getElementById("su_pass")?.value;
    let phone = document.getElementById("su_phone")?.value;
    let dob = document.getElementById("su_dob")?.value;

    if (!user || !email || !pass || !phone || !dob) {
        document.getElementById("signupMsg").innerHTML = "All fields required!";
        return;
    }

    // ==========================
    // 🔥 ADDED VALIDATION
    // ==========================

    // EMAIL VALIDATION
    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailPattern.test(email)) {
        document.getElementById("signupMsg").innerHTML = "Invalid email format!";
        return;
    }

    

    phone = phone.trim();   // 🔥 IMPORTANT

    let phonePattern = /^[0-9]{10}$/;

    if (!phonePattern.test(phone)) {
        showError("su_phone", "Enter valid 10-digit phone!");
        return;
    }

    // PASSWORD VALIDATION (strong)
    // Use same logic as strength bar
    let strength = 0;

if (pass.length >= 6) strength++;   // use 6 to allow medium
if (/[A-Z]/.test(pass)) strength++;
if (/[a-z]/.test(pass)) strength++;
if (/[0-9]/.test(pass)) strength++;
if (/[@$!%*?&]/.test(pass)) strength++;

// ❌ reject only weak
if (strength <= 2) {
    showError("su_pass", "Password too weak!");
    return;
}
    // DOB VALIDATION (NO FUTURE DATE)
    let today = new Date().toISOString().split("T")[0];

    if (dob > today) {
        showError("su_dob", "DOB must be before today!");
        return;
    }

    // ==========================

    // ==========================
// SAFE WRITE BLOCK (FIXED)
// ==========================

let data = "";

try {
    data = fs.readFileSync("users.txt", "utf-8");
} catch (e) {
    fs.writeFileSync("users.txt", "");
    data = "";
}

let users = data.split("\n").filter(u => u.trim() !== "");

for (let u of users) {
    let parts = u.split(",");
    if (parts[0] === user) {
        document.getElementById("signupMsg").innerHTML = "Username already exists!";
        return;
    }
}

// DEBUG
console.log("Writing to file...");

// WRITE
try {
    fs.appendFileSync("users.txt", `${user},${email},${pass},${phone},${dob}\n`);
    document.getElementById("signupMsg").innerHTML = "Signup successful!";
} catch (e) {
    console.error("Write error:", e);
    document.getElementById("signupMsg").innerHTML = "Error saving data!";
    return;
}

setTimeout(() => showForm('login'), 1500);
}
/* SIGN IN (keep only one) */
function signIn() {
    if (!fs) return;

    let user = document.getElementById("loginUser")?.value;
    let pass = document.getElementById("loginPass")?.value;

    let data = fs.readFileSync("users.txt", "utf-8") || "";

    for (let u of data.split("\n")) {
        let parts = u.split(",");
        if (parts[0] === user && parts[2] === pass) {
            document.getElementById("loginMsg").innerHTML = "Login successful!";

            setTimeout(() => {
                window.location.href = "index.html";
            }, 1000);

            return;
        }
    }

    document.getElementById("loginMsg").innerHTML = "Invalid username or password!";
}

// ==========================
// NAVIGATION
// ==========================
function showPage(page) {
    document.querySelectorAll("section").forEach(sec => {
        sec.classList.remove("active");
    });

    document.getElementById("page-" + page).classList.add("active");
}

// ==========================
// CONTACT VALIDATION
// ==========================
function validateContact() {
    let name = document.getElementById("name").value;
    let email = document.getElementById("email").value;

    if (!name || !email) {
        document.getElementById("contactMsg").innerHTML = "All fields required!";
    } else {
        document.getElementById("contactMsg").innerHTML = "Message sent successfully!";
    }
}

// ==========================
// CANVAS SETUP
// ==========================
let canvas = document.getElementById("iceCreamCanvas");
let ctx = canvas ? canvas.getContext("2d") : null;

// ==========================
// DATA STORAGE
// ==========================
let scoops = [];
let toppings = [];
let base = null;

let orderList = [];
let total = 0;

// ==========================
// SET BASE
// ==========================
function setBase(type, price) {
    base = type;
    document.getElementById("orderMsg").innerHTML = "";
    // reset everything
    scoops = [];
    toppings = [];
    orderList = [];

    total = price;

    // 🔥 ADD BASE TO ORDER LIST
    orderList.push({
        name: type === "cone" ? "Cone" : "Cup",
        price: price,
        type: "base"
    });

    updateOrderList();
}

// ==========================
// ADD SCOOP
// ==========================
function addScoop(color, name) {
    if (!base) {
    document.getElementById("orderMsg").innerHTML = "Please choose Cone or Cup first!";
    return;
}

// clear message if valid
document.getElementById("orderMsg").innerHTML = "";
    let scoopObj = {
        y: 0,
        color: color
    };

    scoops.push(scoopObj);

    orderList.push({
        name: name,
        price: 40,
        type: "scoop",
        ref: scoopObj   // 🔥 link
    });

    total += 40;
    updateOrderList();
}
// ==========================
// ADD TOPPING
// ==========================

    function addTopping(name, color) {

    // 🚨 BLOCK IF NO BASE
    if (!base) {
    document.getElementById("orderMsg").innerHTML = "Please choose Cone or Cup first!";
    return;
}

document.getElementById("orderMsg").innerHTML = "";
    let toppingObj = {
        name: name,
        color: color
    };

    toppings.push(toppingObj);

    orderList.push({
        name: name,
        price: 15,
        type: "topping",
        ref: toppingObj   // 🔥 link
    });

    total += 15;
    updateOrderList();
}

// ==========================
// UPDATE ORDER LIST
// ==========================
function updateOrderList() {
    let list = document.getElementById("orderItems");
    list.innerHTML = "";

    orderList.forEach((item, index) => {
        list.innerHTML += `
            <li>
                ${item.name} - ₹${item.price}
                <button onclick="removeItem(${index})">❌</button>
            </li>
        `;
    });
}


//=============
//remove fnc
//==========
function removeItem(index) {

    let item = orderList[index];

    total -= item.price;

    // REMOVE EXACT MATCH
    if (item.type === "scoop") {
        scoops = scoops.filter(s => s !== item.ref);
    }

    if (item.type === "topping") {
        toppings = toppings.filter(t => t !== item.ref);
    }

    if (item.type === "base") {
    base = null;
    scoops = [];
    toppings = [];
    orderList = [];
    total = 0;
    updateOrderList();
    return;
}
    // remove from order list
    orderList.splice(index, 1);

    updateOrderList();
}

// ==========================
// DRAW ICE CREAM
// ==========================
function draw() {
    if (!ctx) return;

    ctx.clearRect(0, 0, 500, 500);

    if (base === "cone") {
        ctx.fillStyle = "#d2691e";
        ctx.beginPath();
        ctx.moveTo(250, 450);
        ctx.lineTo(200, 350);
        ctx.lineTo(300, 350);
        ctx.fill();
    }

    if (base === "cup") {
        ctx.fillStyle = "pink";
        ctx.fillRect(200, 350, 100, 80);
    }

    scoops.forEach((s, index) => {
        let targetY = 350 - (index * 40);

        if (s.y < targetY) {
            s.y += 5;
        }

        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(250, s.y, 30, 0, Math.PI * 2);
        ctx.fill();
    });

    if (scoops.length > 0) {
        let topY = 350 - ((scoops.length - 1) * 40);

        toppings.forEach((t, i) => {
            ctx.fillStyle = t.color;
            ctx.fillRect(240 + (i * 8), topY - 20, 6, 6);
        });
    }
}

// ==========================
// ANIMATION LOOP
// ==========================
function animate() {
    requestAnimationFrame(animate);
    draw();
}
animate();

// ==========================
// GENERATE BILL
// ==========================
function generateBill() {

    // 🚨 BLOCK EMPTY ORDER
    if (orderList.length === 0 || total === 0) {
        alert("Please add items before generating bill!");
        return;
    }

    let tbody = document.getElementById("billBody");
    tbody.innerHTML = "";

    orderList.forEach(item => {
        let row = `
            <tr>
                <td>${item.name}</td>
                <td>₹${item.price}</td>
            </tr>
        `;
        tbody.innerHTML += row;
    });

    document.getElementById("totalPrice").innerHTML = "₹" + total;
    document.getElementById("billArea").style.display = "block";

    // 🔥 HANDLE BUTTON STATE
    let btn = document.getElementById("placeOrderBtn");

    if (total === 0) {
        btn.disabled = true;
        btn.style.opacity = "0.5";
    } else {
        btn.disabled = false;
        btn.style.opacity = "1";
    }

    btn.style.display = "block";
}

function placeOrder() {

    let overlay = document.getElementById("successOverlay");

    overlay.style.display = "flex";

    setTimeout(() => {
        window.location.href = "index.html";
    }, 2500);
}

// ==========================
// EXTRA UI FEATURES (already present)
// ==========================

function togglePassword(id) {
    let field = document.getElementById(id);

    if (field.type === "password") {
        field.type = "text";
    } else {
        field.type = "password";
    }
}

function checkPasswordStrength() {
    let input = document.getElementById("su_pass");
    let pass = input.value;
    let strength = 0;

    if (pass.length >= 8) strength++;
    if (/[A-Z]/.test(pass)) strength++;
    if (/[a-z]/.test(pass)) strength++;
    if (/[0-9]/.test(pass)) strength++;
    if (/[@$!%*?&]/.test(pass)) strength++;

    let bar = document.getElementById("strengthFill");
let msg = document.getElementById("passMsg");
    if (!bar || !msg) return;
    if (strength <= 2) {
        bar.style.width = "30%";
        bar.style.background = "red";
        msg.innerHTML = "Weak password";
        input.classList.add("invalid");
    }
    else if (strength <= 4) {
        bar.style.width = "70%";
        bar.style.background = "orange";
        msg.innerHTML = "Medium password";
        su_pass.classList.remove("invalid");
    }
    else {
        bar.style.width = "100%";
        bar.style.background = "green";
        msg.innerHTML = "Strong password";
        su_pass.classList.add("valid");
    }
}

function validateEmail(input) {
    let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (pattern.test(input.value)) {
        input.classList.add("valid");
        input.classList.remove("invalid");
    } else {
        input.classList.add("invalid");
    }
}

function validatePhone(input) {
    let pattern = /^[0-9]{10}$/;

    if (pattern.test(input.value)) {
        input.classList.add("valid");
        input.classList.remove("invalid");
    } else {
        input.classList.add("invalid");
    }
}

// ==========================
// DOB LIMIT (ADDED)
// ==========================
window.addEventListener("DOMContentLoaded", () => {
    let dobInput = document.getElementById("su_dob");

    if (dobInput) {
        let today = new Date().toISOString().split("T")[0];
        dobInput.max = today;
    }
});

function showError(inputId, message) {
    let input = document.getElementById(inputId);

    document.getElementById("signupMsg").innerHTML = message;

    input.classList.add("invalid");
    input.focus();   // 👈 move cursor here
}

// ==========================
// LIVE VALIDATION FOR ALL INPUTS
// ==========================

window.addEventListener("DOMContentLoaded", () => {

    let user = document.getElementById("su_user");
    let email = document.getElementById("su_email");
    let phone = document.getElementById("su_phone");

    // USERNAME
    if (user) {
    user.oninput = function () {
        if (this.value.length >= 3) {
            this.classList.add("valid");
            this.classList.remove("invalid");
        } else {
            this.classList.add("invalid");
        }
    };
}

    // EMAIL
    if (email){
        email.oninput = function () {
        let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (pattern.test(this.value)) {
            this.classList.add("valid");
            this.classList.remove("invalid");
        } else {
            this.classList.add("invalid");
        }
    }};

    // PHONE
    if (phone){
        phone.oninput = function () {

    // allow only numbers
    this.value = this.value.replace(/[^0-9]/g, '');

    let value = this.value.trim();
    let pattern = /^[0-9]{10}$/;

    clearError(this);   // optional but good UX

    if (pattern.test(value)) {
        this.classList.add("valid");
        this.classList.remove("invalid");
    } else {
        this.classList.add("invalid");
    }
}};

});




// ==========================
// SAFE ADDITIONS (NO EXISTING CODE TOUCHED)
// ==========================

// Fix: show error and focus field
function showError(inputId, message) {
    let input = document.getElementById(inputId);
    let msgBox = document.getElementById("signupMsg");

    if (msgBox) msgBox.innerHTML = message;
    if (input) {
        input.classList.add("invalid");
        input.focus();
    }
}

// Fix: remove red when typing
function clearError(input) {
    if (input) input.classList.remove("invalid");
}

// Improve existing validation without touching original logic
window.addEventListener("DOMContentLoaded", () => {

    let user = document.getElementById("su_user");
    let email = document.getElementById("su_email");
    let phone = document.getElementById("su_phone");
    let pass = document.getElementById("su_pass");
    let dob = document.getElementById("su_dob");

    // USERNAME
    if (user) {
        user.addEventListener("input", function () {
            clearError(this);
            if (this.value.length >= 3) {
                this.classList.add("valid");
            } else {
                this.classList.add("invalid");
            }
        });
    }

    // EMAIL
    if (email) {
        email.addEventListener("input", function () {
            clearError(this);
            let pattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

            if (pattern.test(this.value)) {
                this.classList.add("valid");
            } else {
                this.classList.add("invalid");
            }
        });
    }

    // PHONE
    if (phone) {
        phone.addEventListener("input", function () {
            clearError(this);
            let pattern = /^[0-9]{10}$/;

            if (pattern.test(this.value)) {
                this.classList.add("valid");
            } else {
                this.classList.add("invalid");
            }
        });
    }

    // PASSWORD (sync with strength bar)
    if (pass) {
        pass.addEventListener("input", function () {
            clearError(this);

            let strength = 0;

            if (this.value.length >= 6) strength++;
            if (/[A-Z]/.test(this.value)) strength++;
            if (/[a-z]/.test(this.value)) strength++;
            if (/[0-9]/.test(this.value)) strength++;
            if (/[@$!%*?&]/.test(this.value)) strength++;

            if (strength <= 2) {
                this.classList.add("invalid");
            } else {
                this.classList.add("valid");
            }
        });
    }

    // DOB LIMIT (prevent future date)
    if (dob) {
        let today = new Date().toISOString().split("T")[0];
        dob.setAttribute("max", today);

        dob.addEventListener("change", function () {
            if (this.value > today) {
                showError("su_dob", "DOB cannot be in future!");
                this.value = "";
            }
        });
    }

});

function clearMessage() {
    let msg = document.getElementById("signupMsg");
    if (msg) msg.innerHTML = "";
}

function submitMessage() {
    const fs = require('fs');

    let name = document.getElementById("custName").value;
    let email = document.getElementById("custEmail").value;
    let msg = document.getElementById("custMsg").value;

    if (!name || !email || !msg) {
        document.getElementById("contactMsg").innerHTML = "All fields required!";
        return;
    }

    let emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        document.getElementById("contactMsg").innerHTML = "Invalid email!";
        return;
    }

    let entry = `Name: ${name}
Email: ${email}
Rating: ${rating}/5
Message: ${msg}
-----------------\n`;

    try {
        fs.appendFileSync("messages.txt", entry);
        document.getElementById("contactMsg").innerHTML = "Message submitted successfully!";

        // clear fields
        document.getElementById("custName").value = "";
        document.getElementById("custEmail").value = "";
        document.getElementById("custMsg").value = "";
    } catch (e) {
        document.getElementById("contactMsg").innerHTML = "Error saving message!";
    }
    if (rating === 0) {
    document.getElementById("contactMsg").innerHTML = "Please give a rating!";
    return;
}
}


let rating = 0;

function setRating(value) {
    rating = value;

    let stars = document.querySelectorAll("#ratingBox span");

    stars.forEach((star, index) => {
        if (index < value) {
            star.classList.add("active");
        } else {
            star.classList.remove("active");
        }
    });

    document.getElementById("ratingText").innerHTML = "Rating: " + value;
}

function logout() {
    window.location.href = "home.html";
}