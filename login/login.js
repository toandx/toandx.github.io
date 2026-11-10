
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
  $.ajax({
        url: commonConfig.beUrl+"/auth/login",
        type: "POST",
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