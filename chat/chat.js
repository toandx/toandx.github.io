let messages = [];
let user='';
$(document).ready(function() {
    addEventMapping();
    refreshJwt();
});
function addEventMapping() {
    fn_configSocket();
    $("#messageInput").on("keydown", function(e) {
        if (e.key === "Enter" && !e.shiftKey && !e.originalEvent.isComposing) {
            e.preventDefault();
            sendMessage();
        }
    }).focus();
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
            showToast(data);
        });
    });
}
function escapeHtml(str){
    return $("<div>").text(str == null ? "" : str).html();
}
function renderMessage(message){
    const mine = message.from === user;
    return `
        <div class="message-row ${mine ? "mine" : "other"}">
            ${mine ? "" : `<div class="sender-name">${escapeHtml(message.from)}</div>`}
            <div class="bubble">${escapeHtml(message.content)}</div>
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
    const list = $("#messageList")[0];
    list.scrollTop = list.scrollHeight;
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
function showToast(message){
    const el = $(`
        <div class="toast" role="alert" aria-live="assertive" aria-atomic="true">
          <div class="toast-header">
            <strong class="me-auto"></strong>
            <small>now</small>
            <button type="button" class="btn-close" data-bs-dismiss="toast" aria-label="Close"></button>
          </div>
          <div class="toast-body"></div>
        </div>
    `);
    el.find("strong").text(message.from === user ? "You" : message.from);
    el.find(".toast-body").text(message.content);
    $("#toastContainer").append(el);
    el.on("hidden.bs.toast", function(){ el.remove(); });
    new bootstrap.Toast(el[0], { delay: 3000 }).show();
}
