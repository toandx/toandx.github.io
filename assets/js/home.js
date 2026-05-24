class MyTable {
  constructor(name) {
    this.name = name;
  }
  render() {
      let html = '<table>';
      html +='<tr><th>Name</th></tr>';
      html +='<tr><td>ToanDX</td></tr>';
      html +='</table>';
      return html;
  }
  getNote() {
    let html = '<table>';
    html +='<tr><th>title</th><th>content</th></tr>';
    $.ajax({
        url: "https://demobackend-htic.onrender.com/api/note",       // Target JSP to handle the request
        type: "GET",
        success: function(response) {
            console.log('Data received:', response);
            for(let i = 0; i < response.length; ++i) {
                console.log('i '+JSON.stringify(response[i]));
                html +='<tr><td>'+response[i].title+'</td><td>'+response[i].content+'</td></tr>';
            }
            $('#helloTxt').html('Data received:'+ JSON.stringify(response));
        },
        error: function(error) {
            console.error('Error:', error);
            $('#helloTxt').html('Error:'+JSON.stringify(error));
        }
    });
    html +='</table>';
    return html;
  }
  greet() {
    console.log(`Hello, ${this.name}`);
  }
}
$(document).ready(function() {
    console.log('Document ready');
    // Cookie only work in Live Server, not work with static HTML local
    $('#msg').val(Cookies.get('txt'));
    fn_configSocket();
});
$("#send").click(function() {
    sendPost();
});
$("#btn-alert").click(async function() {
    await showAlert("", "Happy new year!");
});
$("#popupBtn").click(async function() {
    console.log('Click button');
    await showAlertLink('#dataPopup');
});
$("#genTable").click(function() {
    const myTable = new MyTable('Toan');
    console.log(myTable.render());
    // $('#newTable').html(myTable.render());
    $('#newTable').html(myTable.getNote());
});
$("#addClassBtn").click(function() {
    const hello = document.getElementById("hello");
    hello.classList.add("hidden");
});
$('#msg').on('input', function() {
    Cookies.set('txt',$('#msg').val(),{ expires: 7, path: '/' });
    console.log('Cookie:', Cookies.get('txt'));
});
$("#genTable").click(function() {
    const myTable = new MyTable('Toan');
    console.log(myTable.render());
    // $('#newTable').html(myTable.render());
    $('#newTable').html(myTable.getNote());
});
function fn_configSocket() {
    const socket = new SockJS('http://localhost:8083/ws');
    const stompClient = Stomp.over(socket);
    stompClient.connect({}, function () {

        console.log("Connected");

        stompClient.subscribe('/topic/prices', function (message) {

            const data = JSON.parse(message.body);

            document.getElementById("price").innerHTML = data.product+':'+data.price;
        });
    });

}
function sendPost() {
    $.ajax({
        url: "https://demobackend-htic.onrender.com/api/hello",       // Target JSP to handle the request
        type: "GET",
        success: function(response) {
            console.log('Data received:', response);
            $('#helloTxt').html('Data received:'+ JSON.stringify(response));
        },
        error: function(error) {
            console.error('Error:', error);
            $('#helloTxt').html('Error:'+JSON.stringify(error));
        }
    });
}
function showAlert(message, title) {
  const alertBox = $('#customAlert');
  const msg = alertBox.find('.alert-message');
  const alertTitle = alertBox.find('.alert-title');
  
  msg.text(message);
  alertTitle.text(title);
  alertBox.removeClass("hidden");

  // Wait for user to click OK
  return new Promise(resolve => {
    $("#alertOkBtn").click(function() {
      alertBox.addClass("hidden");
      resolve(); // allow async/await usage
    })
  });
}

function showAlertLink(id) {
  const alertBox = $(id);
  alertBox.removeClass("hidden");

  // Wait for user to click OK
  return new Promise(resolve => {
    $("#btn-close").click(function() {
      alertBox.addClass("hidden");
      resolve(); // allow async/await usage
    })
  });
}