const form = document.getElementById("searchForm");
const input = document.getElementById("wordInput");
const result = document.getElementById("result");
const errorDiv = document.getElementById("error");
const favoritesList = document.getElementById("favoritesList");

let favorites = JSON.parse(localStorage.getItem("neoWords")) || [];

renderFavorites();

// SEARCH ON ENTER
form.addEventListener("submit", (e) => {
  e.preventDefault();
  fetchWord(input.value.trim());
});

// FETCH WORD
async function fetchWord(word) {
  if (!word) return;
  try {
    errorDiv.textContent = "";
    result.innerHTML = "Loading...";
    const res = await fetch(`https://api.dictionaryapi.dev/api/v2/entries/en/${word}`);
    if (!res.ok) throw new Error();
    const data = await res.json();
    renderWord(data[0]);
  } catch {
    errorDiv.textContent = "Word not found.";
    result.innerHTML = `<p class="empty-state">Try another word</p>`;
  }
}

// RENDER WORD
function renderWord(data) {
  const audio = data.phonetics.find(p => p.audio)?.audio || "";
  let defs = "";
  data.meanings.forEach(m => {
    defs += `
      <div class="definition">
        <h4>${m.partOfSpeech}</h4>
        <p>${m.definitions[0].definition}</p>
        <div class="synonyms">
          ${(m.synonyms || []).slice(0,5).map(s => `<span>${s}</span>`).join("")}
        </div>
      </div>
    `;
  });
  result.innerHTML = `
    <div class="word-title">${data.word}</div>
    <div class="phonetic">${data.phonetic || ""}</div>
    ${defs}
    <div class="actions">
      ${audio ? `<button class="listen" onclick="playAudio('${audio}')">🔊</button>` : ""}
      <button class="save" onclick="saveWord('${data.word}')">Save</button>
    </div>
  `;
}

// AUDIO
function playAudio(url) {
  new Audio(url).play();
}

// SAVE
function saveWord(word) {
  if (!favorites.includes(word)) {
    favorites.push(word);
    localStorage.setItem("neoWords", JSON.stringify(favorites));
    renderFavorites();
  }
}

// FAVORITES
function renderFavorites() {
  favoritesList.innerHTML = "";
  favorites.forEach(word => {
    const li = document.createElement("li");
    li.textContent = word;
    li.onclick = () => {
      input.value = word;
      fetchWord(word);
    };
    favoritesList.appendChild(li);
  });
}