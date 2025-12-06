

const DATA_URL = 'https://data.brla.gov/resource/7wah-qncc.csv';

let table;
let items = [];
let minDate, maxDate, playTime;
let playing = true;
let animDuration = 12000;

const PALETTE = [
  [255,120,120],
  [255,200,90],
  [140,220,160],
  [120,180,255],
  [200,140,255]
];

function preload() {
  table = loadTable(DATA_URL, 'csv', 'header');
}

function setup() {
  createCanvas(1000, 640);
  pixelDensity(1);
  textFont('Helvetica');

  if (!table || table.getRowCount() === 0) {
    background(30); fill(255); textAlign(CENTER, CENTER); text('Could not load data', width/2, height/2); noLoop();
    return;
  }

  const dateCol = detectCol(/date|time/i) || table.columns[0];

  for (let i=0;i<table.getRowCount();i++){
    const r = table.getRow(i).obj;
    const d = new Date(r[dateCol]);
    if (isNaN(d.getTime())) continue;
    const it = { date: d, raw: r, i };
    const cat = r.crash_severity || r.crash_type || r.contributing_factor || '';
    it.col = pickColor(cat);
    items.push(it);
  }

  if (items.length === 0) {
    background(30); fill(255); textAlign(CENTER, CENTER); text('No valid rows', width/2, height/2); noLoop();
    return;
  }

  items.sort((a,b)=>a.date - b.date);
  minDate = items[0].date; maxDate = items[items.length-1].date;
  playTime = new Date(minDate.getTime());
}

function draw() {
  for (let y=0;y<height;y++){
    const t = y/height;
    stroke(18 + t*30, 24 + t*40, 48 + t*80, 10);
    line(0,y,width,y);
  }

  noStroke(); fill(0,0,0,18); rect(0,0,width,height);

  const range = maxDate - minDate;
  if (playing) playTime = new Date(playTime.getTime() + deltaTime * (range/animDuration));
  if (playTime > maxDate) playTime = new Date(minDate.getTime());

  push(); translate(0, 80);
  const panelW = width - 80;
  const panelX = 40;

  noStroke(); fill(255, 14); rect(panelX-8, 12, panelW+16, height-160, 12);

  blendMode(ADD);
  for (const it of items) {
    if (it.date > playTime) break;
    const t = (it.date - minDate) / (range || 1);
    const x = panelX + t * panelW;
    const y = (height-200)/2 + (noise(it.i*0.02)-0.5) * 120;
    for (let s=18; s>4; s-=6) { fill(it.col[0], it.col[1], it.col[2], map(s,18,4,6,120)); ellipse(x,y,s); }
    fill(it.col[0], it.col[1], it.col[2], 255); ellipse(x,y,3);
    it._x = x; it._y = y;
  }
  blendMode(BLEND);

  for (const it of items) { if (!it._x) continue; if (dist(mouseX, mouseY-80, it._x, it._y) < 8) { drawTooltip(it); break; } }

  pop();

  noStroke(); fill(220); textSize(12); textAlign(RIGHT, BOTTOM); text(playTime.toLocaleString(), width-12, height-12);
}

function mousePressed(){ playing = !playing; }

function drawTooltip(it){
  push();
  const lines = [ 'Date: ' + it.date.toLocaleString() ];
  if (it.raw.address) lines.push(it.raw.address);
  const w = max(...lines.map(s=>textWidth(s))) + 12;
  const h = lines.length*16 + 8;
  fill(255, 245); stroke(0,120); rect(mouseX+10, mouseY+10, w, h, 6);
  noStroke(); fill(20); textSize(12); textAlign(LEFT, TOP);
  for (let i=0;i<lines.length;i++) text(lines[i], mouseX+14, mouseY+12 + i*14);
  pop();
}

function detectCol(re) { for (const c of table.columns) if (re.test(c)) return c; return null; }

function pickColor(str) {
  if (!str) return PALETTE[0];
  let h = 0; for (let i=0;i<str.length;i++) h = (h*31 + str.charCodeAt(i))|0;
  return PALETTE[Math.abs(h) % PALETTE.length];
}
