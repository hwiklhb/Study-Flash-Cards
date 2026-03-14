
// Minimal flashcards logic + persistence. Expand with TODOs 
const DEFAULTS = {decks: [
  {id:'deck1', title:'Spanish Basics', description:'Basic Spanish vocabulary for beginners', cards:[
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
    el.innerHTML = `<strong>${d.title}</strong> (${d.cards.length})`;
    if(d.description) el.innerHTML += `<br><small>${d.description}</small>`;
    el.onclick = ()=> openDeck(d.id);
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

document.getElementById('createDeckBtn').onclick = ()=>{
  document.getElementById('createDeckForm').style.display = 'block';
  document.getElementById('deckTitle').focus();
};

document.getElementById('deckForm').onsubmit = (e)=>{
  e.preventDefault();
  const title = document.getElementById('deckTitle').value.trim();
  const description = document.getElementById('deckDescription').value.trim();
  if(!title) return;
  const id = 'deck' + Date.now();
  data.decks.push({id, title, description: description || undefined, cards:[]});
  saveData(data); renderDecks();
  document.getElementById('deckForm').reset();
  document.getElementById('createDeckForm').style.display = 'none';
};

document.getElementById('cancelCreate').onclick = ()=>{
  document.getElementById('deckForm').reset();
  document.getElementById('createDeckForm').style.display = 'none';
};

renderDecks();

// TODOs for participants:
// - Create UI to add/edit/delete cards within a deck. (Deck creation UI implemented)
// - Implement "Due today" filter using card.nextReview.
// - Implement SM-2 scheduling and session scoring.
// - Add import/export (JSON) and card tags/search.

// - Improve UI/UX with better styles and animations.
// - Add error handling and edge case management (e.g., empty decks).
