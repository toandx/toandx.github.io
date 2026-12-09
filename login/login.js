
async function pingServer() { // Async function luôn trả ra Promise
    return new Promise((resolve, reject) => {
        $.ajax({
            url: commonConfig.beUrl+"/test/ping",
            type: "GET",
            async: true,
            success: function(response) {
                console.log('HealthCheck received: '+ JSON.stringify(response));
                resolve(response);
                // return response; await pingServer() != response; response is return value of callback success function, not return value of pingServer
            },
            error: function(error) {
                console.log('Wait for Backend prepare '+error);
                reject(error);
                //return error; await pingServer() != error; error is return value of callback error function, not return value of pingServer
            }
        });
    });
}
// Loading popup with stopwatch, shown only if login takes longer than 5 seconds
const LOGIN_SLOW_MS = 5000;
let slowLoginTimeout = null;
let stopwatchInterval = null;

function startSlowLoginTimer() {
    stopSlowLoginTimer();
    slowLoginTimeout = setTimeout(function() {
        const startTime = Date.now();
        $('body').append(
            '<div id="loading-popup" style="position:fixed;inset:0;background:rgba(0,0,0,.5);' +
            'display:flex;align-items:center;justify-content:center;z-index:2000;">' +
            '<div style="background:#fff;padding:24px 40px;border-radius:8px;text-align:center;">' +
            '<div class="spinner-border text-primary mb-2" role="status"></div>' +
            '<div class="fw-bold">Loading...</div>' +
            '<div id="loading-stopwatch" class="fs-4">00:00</div>' +
            '</div></div>'
        );
        stopwatchInterval = setInterval(function() {
            const s = Math.floor((Date.now() - startTime) / 1000);
            const mm = String(Math.floor(s / 60)).padStart(2, '0');
            const ss = String(s % 60).padStart(2, '0');
            $('#loading-stopwatch').text(mm + ':' + ss);
        }, 250);
    }, LOGIN_SLOW_MS);
}

function stopSlowLoginTimer() {
    clearTimeout(slowLoginTimeout);
    clearInterval(stopwatchInterval);
    slowLoginTimeout = stopwatchInterval = null;
    $('#loading-popup').remove();
}

$("#btn-login").click(async function() {
    /*const res = await pingServer();
    console.log(res);
    if (res != 'OK!') {
        console.log('Server is not ready');
        return;
    }*/
    // Demo code, tách biệt validate và gửi data
  var user = $('#txt-user').val();
  var pass = $('#txt-pass').val();
  startSlowLoginTimer();
  $.ajax({
        url: commonConfig.beUrl+"/auth/login",
        type: "POST",
        complete: stopSlowLoginTimer,
        contentType:"application/json; charset=utf-8",
        dataType:"json",
        data:JSON.stringify({
          username:user,
          password:pass
        }),
        success: function(response) {
            console.log('Data received: '+ JSON.stringify(response));
            window.location.href = '/';
            sessionStorage.setItem('jwt',response.accessToken);
        },
        error: function(error) {
            console.log('Wait for Backend prepare '+error);
        }
    });
});

$("#btn-signup").click(async function() {
  var user = $('#txt-user').val();
  var pass = $('#txt-pass').val();
  $.ajax({
        url: commonConfig.beUrl+"/auth/register",
        type: "POST",
        contentType:"application/json; charset=utf-8",
        data:JSON.stringify({
          username:user,
          password:pass
        }),
        success: function(response) {
            alert('Create user successfully');
            console.log('Data received: '+ JSON.stringify(response));
            window.location.href = '/';
        },
        error: function(error) {
            console.log('Wait for Backend prepare '+JSON.stringify(error));
        }
    });
});