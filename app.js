
const ATTRIBUTES = [
  { id:'force', name:'FORCE', icon:'💪', cat:'Physique', desc:'Portez plus lourd et infligez légèrement plus de dégâts en CaC.' },
  { id:'endurance', name:'ENDURANCE', icon:'♥', cat:'Physique', desc:'Courez, nagez et pédalez plus longtemps sans être essoufflé.' },
  { id:'dexterite', name:'DEXTÉRITÉ', icon:'✋', cat:'Technique', desc:'Réalisez plus rapidement certaines actions manuelles et gagnez une petite marge sur certains mini-jeux.' },
  { id:'intelligence', name:'INTELLIGENCE', icon:'🧠', cat:'Mental', desc:'Accédez à des crafts plus complexes et réduisez légèrement certaines pertes de composants.' },
  { id:'sangfroid', name:'SANG-FROID', icon:'◉', cat:'Mental', desc:'Réduisez légèrement le stress gagné lors des situations dangereuses.' },
  { id:'metabolisme', name:'MÉTABOLISME', icon:'🌿', cat:'Physique', desc:'Résistez mieux aux effets négatifs et récupérez plus vite de certains débuffs.' },
  { id:'chance', name:'CHANCE', icon:'⚄', cat:'Mental', desc:'Améliore très légèrement certains résultats liés au hasard.' },
];

const BASE = 20;         // 20% de départ partout
const STEP = 5;          // chaque point distribué = +5%
const START_POINTS = 12; // prototype
const CAPS = { standard:50, spec:75, master:100 };

let state = {};
let master = null;
let specs = new Set();
let points = START_POINTS;

const $attrs = document.querySelector('#attributes');
const tpl = document.querySelector('#attributeTemplate');
const $points = document.querySelector('#pointsRemaining');
const $confirm = document.querySelector('#confirmBtn');
const $hint = document.querySelector('#hint');

function init(){
  state = Object.fromEntries(ATTRIBUTES.map(a => [a.id, BASE]));
  master = null;
  specs = new Set();
  points = START_POINTS;
  render();
}

function roleOf(id){
  if(master === id) return 'master';
  if(specs.has(id)) return 'spec';
  return 'standard';
}
function capOf(id){ return CAPS[roleOf(id)]; }

function setMaster(id){
  if(master === id){ master = null; }
  else {
    if(specs.has(id)) specs.delete(id);
    master = id;
  }
  clampAll();
  render();
}
function toggleSpec(id){
  if(master === id) return;
  if(specs.has(id)) specs.delete(id);
  else if(specs.size < 2) specs.add(id);
  else {
    $hint.textContent = 'Tu peux choisir seulement 2 spécialisations.';
    return;
  }
  clampAll();
  render();
}
function clampAll(){
  let refund = 0;
  for(const a of ATTRIBUTES){
    const cap = capOf(a.id);
    if(state[a.id] > cap){
      refund += (state[a.id] - cap)/STEP;
      state[a.id] = cap;
    }
  }
  points += refund;
}
function change(id, dir){
  const next = state[id] + dir*STEP;
  if(dir > 0){
    if(points <= 0 || next > capOf(id)) return;
    state[id] = next;
    points--;
  } else {
    if(next < BASE) return;
    state[id] = next;
    points++;
  }
  render();
}
function fillBoxes(container, value, cap){
  container.innerHTML = '';
  for(let i=0;i<10;i++){
    const box = document.createElement('div');
    box.className = 'box';
    const start = i*10, end = start+10;
    const fill = Math.max(0, Math.min(1, (value-start)/10));
    box.style.setProperty('--fill', fill);
    if(start >= cap) box.classList.add('locked');
    container.appendChild(box);
  }
}
function render(){
  $attrs.innerHTML = '';
  for(const a of ATTRIBUTES){
    const node = tpl.content.firstElementChild.cloneNode(true);
    const role = roleOf(a.id);
    node.classList.add(role);
    node.querySelector('.attribute-icon').textContent = a.icon;
    node.querySelector('.attribute-name').textContent = a.name;
    node.querySelector('.attribute-category').textContent = a.cat;
    node.querySelector('.description').textContent = a.desc;

    const roleLabel = node.querySelector('.role-label');
    roleLabel.textContent = role === 'master' ? 'MAÎTRE' : role === 'spec' ? 'SPÉ.' : '';
    roleLabel.style.display = role === 'standard' ? 'none' : 'inline-block';

    node.querySelector('.master-btn').addEventListener('click',()=>setMaster(a.id));
    node.querySelector('.spec-btn').addEventListener('click',()=>toggleSpec(a.id));

    fillBoxes(node.querySelector('.boxes'), state[a.id], capOf(a.id));
    node.querySelector('.value-number').textContent = `${state[a.id]}%`;
    node.querySelector('.cap-label').textContent = `CAP ${capOf(a.id)}%`;

    const minus = node.querySelector('.minus');
    const plus = node.querySelector('.plus');
    minus.disabled = state[a.id] <= BASE;
    plus.disabled = points <= 0 || state[a.id] >= capOf(a.id);
    minus.addEventListener('click',()=>change(a.id,-1));
    plus.addEventListener('click',()=>change(a.id,1));

    $attrs.appendChild(node);
  }

  $points.textContent = points;
  const ready = master && specs.size === 2 && points === 0;
  $confirm.disabled = !ready;

  if(!master) $hint.textContent = 'Choisis d’abord ton attribut maître avec ★.';
  else if(specs.size < 2) $hint.textContent = `Choisis encore ${2-specs.size} spécialisation(s) avec ✦.`;
  else if(points > 0) $hint.textContent = `Il reste ${points} point(s) à distribuer.`;
  else $hint.textContent = 'Répartition valide. Tu peux confirmer.';
}

document.querySelector('#resetBtn').addEventListener('click', init);
$confirm.addEventListener('click', ()=>{
  const result = ATTRIBUTES.map(a=>({
    attribut:a.name,
    valeur:state[a.id],
    role:roleOf(a.id),
    cap:capOf(a.id)
  }));
  alert('Prototype validé !\\n\\n' + result.map(r => `${r.attribut}: ${r.valeur}% (${r.role})`).join('\\n'));
});

init();
