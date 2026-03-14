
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
    const el = document.createElement('div'); el.className='deck'; el.textContent = `${d.title} (${d.cards.length})`;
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
  const title = prompt('Deck title:'); if(!title) return;
  const id = 'deck' + Date.now();
  data.decks.push({id, title, cards:[]});
  saveData(data); renderDecks();
};

// Add card functionality
document.getElementById('addCardBtn').onclick = ()=>{
  document.getElementById('addCardForm').style.display = '';
  document.getElementById('addCardBtn').style.display = 'none';
  document.getElementById('frontText').focus();
};

document.getElementById('cancelCardBtn').onclick = ()=>{
  hideAddCardForm();
};

document.getElementById('saveCardBtn').onclick = ()=>{
  const frontText = document.getElementById('frontText').value.trim();
  const backText = document.getElementById('backText').value.trim();
  const errorMessage = document.getElementById('errorMessage');
  
  if (!frontText || !backText) {
    errorMessage.textContent = 'Both front and back text are required.';
    errorMessage.style.display = '';
    return;
  }
  
  // Create new card
  const cardId = 'c' + Date.now();
  const newCard = {
    id: cardId,
    front: frontText,
    back: backText,
    box: 1,
    nextReview: Date.now()
  };
  
  currentDeck.cards.push(newCard);
  saveData(data);
  renderDecks(); // Update deck count
  hideAddCardForm();
};

function hideAddCardForm() {
  document.getElementById('addCardForm').style.display = 'none';
  document.getElementById('addCardBtn').style.display = '';
  document.getElementById('frontText').value = '';
  document.getElementById('backText').value = '';
  document.getElementById('errorMessage').style.display = 'none';
}

renderDecks();

// TODOs for participants:
// - Create UI to add/edit/delete cards within a deck.
// - Implement "Due today" filter using card.nextReview.
// - Implement SM-2 scheduling and session scoring.
// - Add import/export (JSON) and card tags/search.

// - Improve UI/UX with better styles and animations.
// - Add error handling and edge case management (e.g., empty decks).
