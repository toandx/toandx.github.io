let names = [];
let racing = false;

$(document).ready(function () {
    $("#names").val("Donald\nDaisy\nDonny\nQuacky\nPuddles").on("input", function () {
        if (!racing) buildTrack();
    });
    $("#startBtn").on("click", startRace);
    $(window).on("resize", function () { if (!racing) buildTrack(); });
    buildTrack();
});

function readNames() {
    names = $("#names").val().split("\n").map(s => s.trim()).filter(s => s !== "");
}

function buildTrack() {
    readNames();
    const track = $("#track").empty();
    if (names.length === 0) {
        track.append('<div class="p-4 text-white text-center">Enter at least 2 duck names</div>');
        return;
    }
    names.forEach((n, i) => {
        const lane = $('<div class="lane"></div>');
        const duck = $('<div class="duck" data-i="' + i + '"><span class="name"></span><span class="emoji">&#129414;</span></div>');
        duck.find(".name").text(n);
        lane.append(duck, '<div class="finish"></div>');
        track.append(lane);
    });
}

function startRace() {
    if (racing) return;
    readNames();
    if (names.length < 2) {
        alert("Please enter at least 2 duck names (one per line).");
        return;
    }
    buildTrack();
    racing = true;
    $("#startBtn, #names").prop("disabled", true);

    const lanes = $(".lane");
    const ducks = lanes.find(".duck").toArray();
    // distance each duck can travel: lane width - finish line - duck width
    const maxX = ducks.map(d => lanes[0].clientWidth - 14 - d.offsetWidth);
    const pos = names.map(() => 0);
    // each duck has its own base speed that changes randomly over time (bursts and slowdowns)
    const base = names.map(() => 0.6 + Math.random() * 0.8);
    const speed = base.slice();
    let last = performance.now(), winner = -1, sinceChange = 0;

    function frame(now) {
        const dt = Math.min((now - last) / 1000, 0.05);
        last = now;
        sinceChange += dt;
        const change = sinceChange > 0.4;
        if (change) sinceChange = 0;
        for (let i = 0; i < ducks.length; i++) {
            if (change) speed[i] = base[i] * (0.4 + Math.random() * 1.4);
            pos[i] += speed[i] * dt * maxX[i] / 7; // roughly 7 seconds average
            if (pos[i] >= maxX[i]) { pos[i] = maxX[i]; if (winner < 0) winner = i; }
            ducks[i].style.transform = "translateX(" + pos[i] + "px)";
        }
        if (winner >= 0) { finish(winner); return; }
        requestAnimationFrame(frame);
    }
    requestAnimationFrame(frame);
}

function finish(winner) {
    racing = false;
    $("#startBtn, #names").prop("disabled", false);
    $(".lane").eq(winner).addClass("winner");
    $("#resultText").text(names[winner]);
    bootstrap.Modal.getOrCreateInstance(document.getElementById("resultModal")).show();
}
