var noteData = [];
var jwt = '';
var selectedNote = null;
var editing = false;
var noteModal;
var LZ_PREFIX = 'abc:'; // Fake encoder Prefix
var B64_PREFIX = 'enc:'; // legacy Base64 format, decode only
// Compress + encode text with LZ-String before sending to the server
var timer = null;

async function refreshJwt() {
    jwt = sessionStorage.getItem('jwt');
    $.ajax({
      url: commonConfig.beUrl+"/auth/refresh",
      type: "POST",
      headers: {"Authorization":"Bearer "+jwt},
      async: true,
      success: function(response) {
          console.log('New Jwt received: '+ JSON.stringify(response));
          sessionStorage.setItem('jwt',response.accessToken);
      },
      error: function(error) {
          console.log('Wait for Backend prepare '+error);
      }
    })
  }
function startCheck() {
    this.refreshJwt();
    this.timer = setInterval(() => {
        this.refreshJwt();
    }, (15*60-10)* 1000);
}
function stopCheck() {
    clearInterval(this.timer);
    timer = null;
}
function encodeMsg(text) {
    if (!text) return '';
    return LZ_PREFIX + LZString.compressToEncodedURIComponent(text);
}
// Decode text read from the server; legacy Base64 / plain text still readable
function decodeMsg(text) {
    if (typeof text !== 'string') return text;
    if (text.indexOf(LZ_PREFIX) === 0) { // Encode by LZ Encoder
        var out = LZString.decompressFromEncodedURIComponent(text.substring(LZ_PREFIX.length));
        return out === null ? text : out;
    }
    if (text.indexOf(B64_PREFIX) === 0) {
        try {
            var bin = atob(text.substring(B64_PREFIX.length));
            return new TextDecoder().decode(Uint8Array.from(bin, function(c) { return c.charCodeAt(0); }));
        } catch (e) { return text; }
    }
    return text;
}
function decodeNote(n) {
    if (n) { n.title = decodeMsg(n.title); n.content = decodeMsg(n.content); }
    return n;
}

$(document).ready(function() {
    noteModal = new bootstrap.Modal(document.getElementById('noteModal'));
    addEventMapping();
    refresh();
    startCheck();
});
function addEventMapping() {
    $("#btnAdd").click(function() {
        editing = false;
        $("#noteModalTitle").text('New note');
        $("#title").val('');
        $("#content").val('');
        noteModal.show();
    });
    $("#btnSave").click(saveNote);
    $("#search").on("input", renderList);
    $("#btnDelAll").click(function() {
        if (!confirm('Delete ALL notes?')) return;
        $.ajax({
            url: commonConfig.beUrl+"/api/note",
            type: "DELETE",
            headers: {"Authorization":"Bearer "+jwt},
            success: function() { selectedNote = null; refresh(); },
            error: function(error) { console.log('Error:'+JSON.stringify(error)); }
        });
    });
    $('#noteModal').on('shown.bs.modal', function() { $("#title").focus(); });
}
function saveNote() {
    var titleVal = $("#title").val().trim();
    var contentVal = $("#content").val();
    if (titleVal === '') { $("#title").focus(); return; }
    titleVal = encodeMsg(titleVal);
    contentVal = encodeMsg(contentVal);
    var req = editing ? {
        url: commonConfig.beUrl+"/api/noteId",
        type: "PUT",
        data: JSON.stringify({ id: selectedNote.id, title: titleVal, content: contentVal, createdBy: selectedNote.createdBy })
    } : {
        url: commonConfig.beUrl+"/api/note",
        type: "POST",
        data: JSON.stringify({ title: titleVal, content: contentVal })
    };
    $.ajax($.extend(req, {
        contentType: "application/json; charset=utf-8",
        dataType: "json",
        headers: {"Authorization":"Bearer "+jwt},
        success: function(response) {
            noteModal.hide();
            var id = editing ? selectedNote.id : (response && response.id);
            refresh(id);
        },
        error: function(error) { console.log('Error:'+JSON.stringify(error)); }
    }));
}
function refresh(selectId) {
    jwt = sessionStorage.getItem('jwt');
    if (jwt == null) {
        alert('You need login');
        window.location.href = '/login';
        return;
    }
    $.ajax({
        url: commonConfig.beUrl+"/api/note",
        type: "GET",
        dataType: "json",
        headers: {"Authorization":"Bearer "+jwt},
        success: function(data) {
            noteData = (data || []).map(decodeNote);
            renderList();
            if (selectId) selectNote(selectId); else showEmpty();
        },
        error: function(error) {
            alert('JWT expired');
            console.log('Error:'+JSON.stringify(error));
        }
    });
}
function renderList() {
    var q = $("#search").val().trim().toLowerCase();
    var $list = $('#listNote').empty();
    var shown = noteData.filter(function(n) { return (n.title || '').toLowerCase().indexOf(q) !== -1; });
    if (shown.length === 0) {
        $list.append($('<div class="p-4 text-center text-muted"></div>').text(noteData.length ? 'No match' : 'No notes yet'));
        return;
    }
    shown.forEach(function(note) {
        var $item = $('<div class="note-item"><div class="t"></div></div>').attr('data-id', note.id);
        $item.find('.t').text(note.title);
        if (selectedNote && selectedNote.id === note.id) $item.addClass('active');
        $item.click(function() { selectNote(note.id); });
        $list.append($item);
    });
}
function showEmpty() {
    selectedNote = null;
    $('#viewer').html('<div class="empty"><div class="icon">&#128196;</div><div>Select a note to view its content</div></div>');
    $('.note-item').removeClass('active');
}
function selectNote(id) {
    $.ajax({
        url: commonConfig.beUrl+"/api/noteId",
        type: "GET",
        data: { id: id },
        headers: {"Authorization":"Bearer "+jwt},
        success: function(data) {
            selectedNote = decodeNote(data);
            showNote(selectedNote);
            $('.note-item').removeClass('active').filter('[data-id="'+selectedNote.id+'"]').addClass('active');
        },
        error: function(error) { console.log('Error:'+JSON.stringify(error)); }
    });
}
function showNote(note) {
    var $v = $('#viewer').empty();
    var $head = $('<div class="viewer-head"><h4></h4>' +
        '<button type="button" class="btn btn-outline-secondary btn-sm" id="btnCopy">Copy</button>' +
        '<button type="button" class="btn btn-outline-primary btn-sm" id="btnEdit">Edit</button>' +
        '<button type="button" class="btn btn-outline-danger btn-sm" id="btnDel">Delete</button></div>');
    $head.find('h4').text(note.title);
    var $body = $('<div class="viewer-body"></div>').text(note.content || '');
    $v.append($head, $body);
    $('#btnCopy').click(function() {
        navigator.clipboard.writeText(selectedNote.content || '');
        $(this).text('Copied!');
        setTimeout(() => $('#btnCopy').text('Copy'), 1500);
    });
    $('#btnEdit').click(function() {
        editing = true;
        $("#noteModalTitle").text('Edit note');
        $("#title").val(selectedNote.title);
        $("#content").val(selectedNote.content);
        noteModal.show();
    });
    $('#btnDel').click(function() {
        if (!confirm('Delete this note?')) return;
        $.ajax({
            url: commonConfig.beUrl+"/api/noteId",
            type: "DELETE",
            headers: {"Authorization":"Bearer "+jwt},
            data: { id: selectedNote.id },
            success: function() { selectedNote = null; refresh(); },
            error: function(error) { console.log('Error:'+JSON.stringify(error)); }
        });
    });
}