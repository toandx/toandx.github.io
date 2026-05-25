var noteData = [];
var jwt = '';
var selectedNote = null;

$(document).ready(function() {
    addEventMapping();
    refresh();
});
function addEventMapping() {
    $("#btnPing").click(async function() {
        $.ajax({
            url: commonConfig.beUrl+"/api/hello",       // Target JSP to handle the request
            type: "GET",
            success: function(response) {
                console.log('Data received: '+ JSON.stringify(response));
                console.log('Ping OK');
            },
            error: function(error) {
                console.log('Wait for Backend prepare '+error);
            }
        });
    });
    $("#btnAdd").click(async function() {
        var titleVal = $("#title").val();
        var contentVal = $("#content").val();
        $.ajax({
                url: commonConfig.beUrl+"/api/note",       // Target JSP to handle the request
                type: "POST",
                contentType: "application/json; charset=utf-8",
                dataType: "json",
                headers: {"Authorization":"Bearer "+jwt},
                data: JSON.stringify({ // Use JSON.stringify for Request Body
                title: titleVal,
                content: contentVal
                }),
                success: function(response) {
                    console.log('Data received:'+ JSON.stringify(response));
                    refresh();
                },
                error: function(error) {
                    console.log('Error:'+JSON.stringify(error));
                }
        });
    });
    fn_configSocket();
}
function fn_configSocket() {
    const socket = new SockJS(commonConfig.beUrl+'/ws');
    const stompClient = Stomp.over(socket);
    stompClient.connect({}, function () {

        console.log("Connected");

        stompClient.subscribe('/topic/chat', function (message) {

            const data = JSON.parse(message.body);

            document.getElementById("price").innerHTML = data.from+':'+data.content;
        });
    });
}
function refresh() {
    jwt = sessionStorage.getItem('jwt');
    console.log('JWT: '+jwt);
    if (jwt == null) {
        alert('You need login');
        window.location.href = '/login';
    }
    let $listNote = $('#listNote');
    $listNote.empty();
    $("#title").val('');
    $("#content").val('');
    let html = '';
    $.ajax({
        url: commonConfig.beUrl+"/api/note",       // Target JSP to handle the request
        type: "GET",
        dataType: "json",
        headers: {"Authorization":"Bearer "+jwt},
        success: function(data) {
            noteData = data;
            for(let note of noteData) {
                html = '<li class="list-group-item" onclick="selectNote('+note.id+')">'+note.title+'</li>';
                $listNote.append(html);
            }
        },
        error: function(error) {
            alert('JWT expired');
            console.log('Error:'+JSON.stringify(error));
        }
    });    
}
function selectNote(id) {
    $.ajax({
        url: commonConfig.beUrl+"/api/noteId",       
        type: "GET",
        data: {
            id: id
        },
        headers: {"Authorization":"Bearer "+jwt},
        success: function(data) {
            selectedNote = data;
            $("#title").val(selectedNote.title);
            $('#content').val(selectedNote.content);
        },
        error: function(error) {
            console.log('Error:'+JSON.stringify(error));
        }
    });    
}
$("#btnUpdate").click(async function() {
  var titleVal = $("#title").val();
  var contentVal = $("#content").val();
  $.ajax({
        url: commonConfig.beUrl+"/api/noteId",       // Target JSP to handle the request
        type: "PUT",
        contentType: "application/json; charset=utf-8",
        headers: {"Authorization":"Bearer "+jwt},
        dataType: "json",
        data: JSON.stringify({ // Use JSON.stringify for Request Body
          id: selectedNote.id,
          title: titleVal,
          content: contentVal,
          createdBy: selectedNote.createdBy
        }),
        success: function(response) {
            refresh();
        },
        error: function(error) {
            console.log('Error:'+JSON.stringify(error));
        }
    });
});
$("#btnDel").click(async function() {
  $.ajax({
        url: commonConfig.beUrl+"/api/noteId",       // Target JSP to handle the request
        type: "DELETE",
        headers: {"Authorization":"Bearer "+jwt},
        data: {
            id: selectedNote.id
        },
        success: function(response) {
            refresh();
        },
        error: function(error) {
            console.log('Error:'+JSON.stringify(error));
        }
    });
});
$("#btnDelAll").click(async function() {
  $.ajax({
        url: commonConfig.beUrl+"/api/note",       // Target JSP to handle the request
        type: "DELETE",
        headers: {"Authorization":"Bearer "+jwt},
        success: function(response) {
            refresh();
        },
        error: function(error) {
            console.log('Error:'+JSON.stringify(error));
        }
    });
});
function fn_configSocket() {
    const socket = new SockJS(commonConfig.beUrl+'/ws');
    const stompClient = Stomp.over(socket);
    stompClient.connect({}, function () {

        console.log("Connected");

        stompClient.subscribe('/topic/chat', function (message) {

            const data = JSON.parse(message.body);

            document.getElementById("price").innerHTML = data.from+':'+data.content;
        });
    });
}