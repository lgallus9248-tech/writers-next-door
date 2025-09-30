const API_BASE = '/api'; // Vercel API routes

// Load saved files from server on page load
document.addEventListener('DOMContentLoaded', () => {
  loadFileList();
  // Import file listener (if you added export/import)
  const importFile = document.getElementById('importFile');
  if (importFile) {
    importFile.addEventListener('change', importFiles);
  }
});

async function saveFile() {
  const fileName = document.getElementById('fileName').value;
  const content = document.getElementById('editor').value;
  if (fileName && content) {
    const response = await fetch(`${API_BASE}/save`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ fileName, content })
    });
    if (response.ok) {
      document.getElementById('fileName').value = '';
      document.getElementById('editor').value = '';
      loadFileList();
    } else {
      alert('Save failed. Check console.');
    }
  } else {
    alert('Please enter a file name and some content.');
  }
}

function createNewFile() {
  document.getElementById('fileName').value = '';
  document.getElementById('editor').value = '';
}

async function loadFileList() {
  const response = await fetch(`${API_BASE}/files`);
  const files = await response.json();
  const fileList = document.getElementById('fileList');
  fileList.innerHTML = '';
  Object.keys(files).forEach(fileName => {
    const li = document.createElement('li');
    li.textContent = fileName;
    li.onclick = () => loadFile(fileName);
    fileList.appendChild(li);
  });
}

async function loadFile(fileName) {
  const response = await fetch(`${API_BASE}/load?fileName=${encodeURIComponent(fileName)}`);
  if (response.ok) {
    const data = await response.json();
    document.getElementById('fileName').value = fileName;
    document.getElementById('editor').value = data.content;
  } else {
    alert('Load failed.');
  }
}

function toggleFullScreen() {
  if (!document.fullscreenElement) {
    document.documentElement.requestFullscreen();
  } else if (document.exitFullscreen) {
    document.exitFullscreen();
  }
}

// Export/Import (optional, if you added buttons)
function exportFiles() {
  loadFileList(); // Refresh list first
  // Similar to before, but fetch from API
  fetch(`${API_BASE}/files`)
    .then(res => res.json())
    .then(files => {
      const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(files));
      const downloadAnchor = document.createElement('a');
      downloadAnchor.setAttribute('href', dataStr);
      downloadAnchor.setAttribute('download', 'writers_next_door_files.json');
      document.body.appendChild(downloadAnchor);
      downloadAnchor.click();
      document.body.removeChild(downloadAnchor);
    });
}

function importFiles(event) {
  // Similar to before, but save via API
  const file = event.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = function(e) {
    try {
      const files = JSON.parse(e.target.result);
      Object.entries(files).forEach(async ([fileName, content]) => {
        await fetch(`${API_BASE}/save`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ fileName, content })
        });
      });
      loadFileList();
      alert('Files imported successfully!');
    } catch (error) {
      alert('Error importing files: ' + error.message);
    }
  };
  reader.readAsText(file);
}
