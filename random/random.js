const COLORS = ['#ff6b6b', '#feca57', '#48dbfb', '#1dd1a1', '#5f27cd', '#ff9ff3', '#54a0ff', '#ee5253'];
let items = [];
let rotation = 0;
let spinning = false;

$(document).ready(function () {
    $("#options").val("Option 1\nOption 2\nOption 3\nOption 4").on("input", function () {
        if (!spinning) { readItems(); drawWheel(); }
    });
    $("#spinBtn").on("click", spin);
    readItems();
    drawWheel();
});

function readItems() {
    items = $("#options").val().split("\n").map(s => s.trim()).filter(s => s !== "");
}

function drawWheel() {
    const canvas = document.getElementById("wheel");
    const ctx = canvas.getContext("2d");
    const size = canvas.width, c = size / 2;
    ctx.clearRect(0, 0, size, size);
    if (items.length === 0) {
        ctx.fillStyle = "#ddd";
        ctx.beginPath(); ctx.arc(c, c, c, 0, 2 * Math.PI); ctx.fill();
        return;
    }
    const arc = 2 * Math.PI / items.length;
    items.forEach((text, i) => {
        // segment 0 starts at the top (12 o'clock) and goes clockwise
        const start = -Math.PI / 2 + i * arc;
        ctx.fillStyle = COLORS[i % COLORS.length];
        ctx.beginPath(); ctx.moveTo(c, c); ctx.arc(c, c, c, start, start + arc); ctx.closePath(); ctx.fill();
        ctx.save();
        ctx.translate(c, c);
        ctx.rotate(start + arc / 2);
        ctx.fillStyle = "#222";
        ctx.font = "bold 36px Arial";
        ctx.textAlign = "right";
        ctx.textBaseline = "middle";
        let label = text.length > 14 ? text.slice(0, 13) + "…" : text;
        ctx.fillText(label, c - 30, 0);
        ctx.restore();
    });
}

function spin() {
    if (spinning) return;
    readItems();
    if (items.length < 2) {
        alert("Please enter at least 2 options (one per line).");
        return;
    }
    drawWheel();
    const n = items.length;
    const winner = Math.floor(Math.random() * n);
    const arcDeg = 360 / n;
    // pick a random point inside the winning segment, then rotate so it lands under the top pointer
    const targetInSeg = winner * arcDeg + arcDeg * (0.1 + Math.random() * 0.8);
    const current = ((rotation % 360) + 360) % 360;
    const delta = (360 - targetInSeg - current + 360) % 360;
    rotation += 360 * 5 + delta;

    spinning = true;
    $("#spinBtn, #options").prop("disabled", true);
    const wheel = document.getElementById("wheel");
    wheel.style.transform = `rotate(${rotation}deg)`;
    wheel.addEventListener("transitionend", function done() {
        wheel.removeEventListener("transitionend", done);
        spinning = false;
        $("#spinBtn, #options").prop("disabled", false);
        $("#resultText").text(items[winner]);
        bootstrap.Modal.getOrCreateInstance(document.getElementById("resultModal")).show();
    });
}
