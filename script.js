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
    const deckDiv = document.createElement('div'); 
    deckDiv.className='deck';
    
    const titleSpan = document.createElement('span'); 
    titleSpan.textContent = `${d.title} (${d.cards.length})`;
    titleSpan.onclick = ()=> openDeck(d.id);
    titleSpan.style.cursor = 'pointer';
    titleSpan.style.flexGrow = '1';
    
    const editBtn = document.createElement('button'); 
    editBtn.textContent = 'Edit'; 
    editBtn.className = 'btn small';
    editBtn.onclick = (e)=> { e.stopPropagation(); editDeck(d.id); };
    
    const deleteBtn = document.createElement('button'); 
    deleteBtn.textContent = 'Delete'; 
    deleteBtn.className = 'btn small muted';
    deleteBtn.onclick = (e)=> { e.stopPropagation(); deleteDeck(d.id); };
    
    deckDiv.appendChild(titleSpan);
    deckDiv.appendChild(editBtn);
    deckDiv.appendChild(deleteBtn);
    deckList.appendChild(deckDiv);
  });
}

function editDeck(id){
  const deck = data.decks.find(d=>d.id===id);
  const newTitle = prompt('New deck title:', deck.title);
  if(newTitle && newTitle.trim() !== '' && newTitle !== deck.title){
    deck.title = newTitle.trim();
    saveData(data);
    renderDecks();
    if(currentDeck && currentDeck.id === id){
      deckTitle.textContent = newTitle.trim();
    }
  }
}

function deleteDeck(id){
  const deck = data.decks.find(d=>d.id===id);
  if(confirm(`Are you sure you want to delete the deck "${deck.title}" and all its cards?`)){
    data.decks = data.decks.filter(d=>d.id !== id);
    saveData(data);
    renderDecks();
    if(currentDeck && currentDeck.id === id){
      document.getElementById('backToDecks').click();
    }
  }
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