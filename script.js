
// Minimal flashcards logic + persistence. Expand with TODOs 
const DEFAULTS = {decks: [
  {id:'deck1', title:'Spanish Basics', cards:[
    {id:'c1', front:'Hola', back:'Hello', box:1, nextReview: Date.now()},
    {id:'c2', front:'Gracias', back:'Thank you', box:1, nextReview: Date.now()}
  ]}
]};

function loadData(){ return JSON.parse(localStorage.getItem('flash-data') || JSON.stringify(DEFAULTS)); }
function saveData(d){ localStorage.setItem('flash-data', JSON.stringify(d)); }

let data = loadData();
const deckList = document.getElementById('deckList');
const cardView = document.getElementById('cardView');
const deckTitle = document.getElementById('deckTitle');
const flashcardEl = document.getElementById('flashcard');

function renderDecks(){
  deckList.innerHTML = '';
  data.decks.forEach(d=>{
    const el = document.createElement('div'); el.className='deck';
    const titleEl = document.createElement('span'); titleEl.textContent = `${d.title} (${d.cards.length})`;
    titleEl.onclick = ()=> openDeck(d.id);
    const exportBtn = document.createElement('button'); exportBtn.textContent = 'Export'; exportBtn.className = 'btn small';
    exportBtn.onclick = (e)=> { e.stopPropagation(); exportDeck(d); };
    el.appendChild(titleEl); el.appendChild(exportBtn);
    deckList.appendChild(el);
  });
}
let currentDeck = null, currentCardIndex = 0, showingFront = true;

function openDeck(id){
  currentDeck = data.decks.find(x=>x.id===id);
  deckTitle.textContent = currentDeck.title;
  cardView.style.display = '';
  deckList.parentElement.style.display = 'none';
  currentCardIndex = 0; showingFront = true;
  renderCard();
}

function renderCard(){
  if(!currentDeck) return;
  const card = currentDeck.cards[currentCardIndex];
  flashcardEl.textContent = card ? (showingFront ? card.front : card.back) : 'No more cards in this session';
}

flashcardEl.onclick = ()=>{ showingFront = !showingFront; renderCard(); }

document.getElementById('knownBtn').onclick = ()=>{
  const card = currentDeck.cards[currentCardIndex];
  if(card){ card.box = Math.min((card.box||1)+1, 5); card.nextReview = Date.now() + (card.box * 86400000); saveData(data); }
  currentCardIndex++; showingFront = true; renderCard();
};

document.getElementById('unknownBtn').onclick = ()=>{
  const card = currentDeck.cards[currentCardIndex];
  if(card){ card.box = 1; card.nextReview = Date.now() + 3600000; saveData(data); }
  currentCardIndex++; showingFront = true; renderCard();
};

document.getElementById('backToDecks').onclick = ()=>{
  cardView.style.display = 'none'; deckList.parentElement.style.display = ''; currentDeck = null;
};

function exportDeck(deck){
  const dataStr = JSON.stringify(deck, null, 2);
  const blob = new Blob([dataStr], {type: 'application/json'});
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `${deck.title.replace(/[^a-z0-9]/gi, '_').toLowerCase()}.json`;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

function validateDeck(deck){
  if (!deck || typeof deck !== 'object') return 'Invalid JSON structure';
  if (!deck.id || typeof deck.id !== 'string') return 'Missing or invalid deck id';
  if (!deck.title || typeof deck.title !== 'string') return 'Missing or invalid deck title';
  if (!Array.isArray(deck.cards)) return 'Missing or invalid cards array';
  for (let card of deck.cards) {
    if (!card.id || typeof card.id !== 'string') return 'Card missing id';
    if (!card.front || typeof card.front !== 'string') return 'Card missing front';
    if (!card.back || typeof card.back !== 'string') return 'Card missing back';
    if (typeof card.box !== 'number' || card.box < 1 || card.box > 5) return 'Card has invalid box';
    if (typeof card.nextReview !== 'number') return 'Card has invalid nextReview';
  }
  return null; // valid
}

document.getElementById('importDeckBtn').onclick = ()=>{
  document.getElementById('importFile').click();
};

document.getElementById('importFile').onchange = (e)=>{
  const file = e.target.files[0];
  if (!file) return;
  const reader = new FileReader();
  reader.onload = (event)=>{
    try {
      const deck = JSON.parse(event.target.result);
      const error = validateDeck(deck);
      if (error) {
        alert(`Import failed: ${error}`);
        return;
      }
      // Check if deck with same id exists, replace or add
      const existingIndex = data.decks.findIndex(d => d.id === deck.id);
      if (existingIndex >= 0) {
        data.decks[existingIndex] = deck;
      } else {
        data.decks.push(deck);
      }
      saveData(data);
      renderDecks();
      alert('Deck imported successfully');
    } catch (err) {
      alert('Import failed: Invalid JSON file');
    }
  };
  reader.readAsText(file);
  e.target.value = ''; // reset
};

document.getElementById('createDeckBtn').onclick = ()=>{
  const title = prompt('Deck title:'); if(!title) return;
  const id = 'deck' + Date.now();
  data.decks.push({id, title, cards:[]});
  saveData(data); renderDecks();
};

renderDecks();

// TODOs for participants:
// - Create UI to add/edit/delete cards within a deck.
// - Implement "Due today" filter using card.nextReview.
// - Implement SM-2 scheduling and session scoring.
// - Add import/export (JSON) and card tags/search.

// - Improve UI/UX with better styles and animations.
// - Add error handling and edge case management (e.g., empty decks).
