let messages = [];
let user='';
$(document).ready(function() {
    addEventMapping();
    refreshJwt();
});
function addEventMapping() {
    fn_configSocket();
}
function fn_configSocket() {
    const socket = new SockJS(commonConfig.beUrl+'/ws');
    const stompClient = Stomp.over(socket);
    stompClient.connect({}, function () {
        console.log("Connected");
        stompClient.subscribe('/topic/chat', function (message) {
            const data = JSON.parse(message.body);
            messages.push(data);
            renderMessages();
        });
    });
}
function renderMessage(message){
    const cssClass = message.from === user ? "my-message" : "other-message";
    return `
        <div class="message ${cssClass}">
            <div>${message.from}</div>
            <div>${message.content}</div>
        </div>
    `;
}
function refreshJwt() {
    const jwt = sessionStorage.getItem('jwt');
    console.log('JWT: '+jwt);
    if (jwt == null) {
        alert('You need login');
        window.location.href = '/login';
    } else {
        const subject = commonView.base64ToUtf8(jwt.split('.')[1]);        
        user = JSON.parse(subject).sub;
        console.log('User '+user);
    }
}
function renderMessages(){
    $("#messageList").html("");
    messages.forEach(msg => {
        $("#messageList").append(
            renderMessage(msg)
        );
    });
}
function sendMessage(){
    let text = $("#messageInput").val();
    if(text.trim() === ""){
        return;
    }
    let message = {
        from: user,
        content: text
    };
    $.ajax({
        url: commonConfig.beUrl+"/test/chat",       // Target JSP to handle the request
        type: "POST",
        contentType: "application/json; charset=utf-8",
        data: JSON.stringify({ // Use JSON.stringify for Request Body
            from: user,
            content: text
        }),
        success: function(response) {
            console.log('Data received:'+ response);
        },
        error: function(error) {
            console.log('Error:'+error);
        }
    });
    $("#messageInput").val("");
    // send websocket here
}
