const $ = (selector, root = document) => root.querySelector(selector);
const $$ = (selector, root = document) => [...root.querySelectorAll(selector)];
const icon = name => `<svg aria-hidden="true"><use href="#${name}"/></svg>`;

const hero = $('.hero'), scene = $('.scene');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
let x=0, y=0, targetX=0, targetY=0, frame;
function paint(){
  frame=0;
  const still = reduced.matches;
  x=still?0:x+(targetX-x)*.068;
  y=still?0:y+(targetY-y)*.068;
  scene.style.setProperty('--x',x.toFixed(2)+'px');
  scene.style.setProperty('--y',y.toFixed(2)+'px');
  scene.style.setProperty('--scroll', still ? '0px' : Math.min(hero.offsetHeight,Math.max(scrollY,0))+'px');
  if(!still && Math.abs(x-targetX)+Math.abs(y-targetY)>.05) schedule();
}
function schedule(){if(!frame)frame=requestAnimationFrame(paint)}
hero.addEventListener('pointermove',e=>{
  if(e.pointerType!=='mouse'||reduced.matches)return;
  targetX=(.5-e.clientX/innerWidth)*Math.min(26,innerWidth*.026);
  targetY=(.5-e.clientY/innerHeight)*13;
  schedule();
});
hero.onpointerleave=()=>{targetX=targetY=0;schedule()};
addEventListener('scroll',schedule,{passive:true});
reduced.addEventListener('change',schedule);
paint();

$('.flock').innerHTML = [[.05,.75,13,-12],[.24,.25,19,-16],[.46,.55,12,8],[.6,.0,17,-8],[.91,.3,11,14],[.71,.62,9,12]].map(([left,top,size,a])=>
  `<svg viewBox="0 0 36 16" style="left:${left*100}%;top:${top*100}%;width:${size}%;transform:rotate(${a}deg)"><path d="M0 4Q11 4 17 10Q24 1 36 1Q23 5 18 15L15 13Q8 6 0 4Z"/></svg>`).join('');
$('.iso').innerHTML = Array.from({length:28},(_,i)=>{
  const t=i*13;
  return `<path d="M${930+t},-10 C${943+t},${89-t*.12} ${1090+t*.8},${15+t*.32} ${1130+t*.72},${134+t*.42} S${1320+t*.7},${180+t*.45} ${1351+t*.64},${307+t*.48} S${1425+t},445 1600,474" transform="translate(${i*3} ${-i*12})"/>
  <path d="M-20 ${512+t} C70 ${576+t*.8} 43 ${680+t*.7} 198 ${681+t*.67} S443 ${708+t} 447 ${900+t}"/>`;
}).join('');

const themeButton=$('.theme'), skyButton=$('.sky-switch');
function setTheme(night){
  document.documentElement.dataset.tema=night?'gece':'gunduz';
  themeButton.setAttribute('aria-label',night?'Switch to light mode':'Switch to dark mode');
  themeButton.innerHTML=icon(night?'sun':'moon');
  const action=night?'Bring back the sun and switch to light mode':'Set the sun and switch to dark mode';
  skyButton.setAttribute('aria-label',action);
  skyButton.title=action;
  $('meta[name=theme-color]').content = night?'#082a30':'#faf9f2';
}
setTheme(document.documentElement.dataset.tema==='gece');
function toggleTheme(){
  setTheme(document.documentElement.dataset.tema!=='gece');
  try{localStorage.setItem('tema',document.documentElement.dataset.tema)}catch{}
}
themeButton.onclick=toggleTheme;

// Keep the target in place as the two discs pass behind the ridge.
let pull, dragged=false;
skyButton.onpointerdown=e=>{
  if(!e.isPrimary || e.button!==0) return;
  dragged=false;
  pull={id:e.pointerId, start:e.clientY, size:skyButton.offsetWidth, distance:0};
  skyButton.setPointerCapture(e.pointerId);
};
skyButton.onpointermove=e=>{
  if(pull?.id!==e.pointerId) return;
  const distance=e.clientY-pull.start;
  if(Math.abs(distance)<5 && !pull.distance) return;
  pull.distance=distance;
  if(reduced.matches) return;
  skyButton.classList.add('pulling');
  skyButton.style.setProperty('--pull',Math.min(pull.size,Math.max(-12,distance))+'px');
};
function releasePull(){
  skyButton.style.removeProperty('--pull');
  skyButton.classList.remove('pulling');
  pull=null;
}
skyButton.onpointercancel=releasePull;
skyButton.onpointerup=e=>{
  if(pull?.id!==e.pointerId) return;
  const {distance,size}=pull;
  releasePull();
  // A short movement is a tap. Pull either disc down, or lift the sun back up.
  if(Math.abs(distance)<6) return;
  dragged=true;
  if(distance>size*.15 || (distance < -size*.15 && document.documentElement.dataset.tema==='gece'))toggleTheme();
};
skyButton.onclick=event=>{
  if(!dragged || event.detail===0)toggleTheme();
  dragged=false;
};
const menuButton=$('.menu-button');
function menu(open){
  menuButton.setAttribute('aria-expanded',open);
  $('#menu').classList.toggle('show',open);
}
document.addEventListener('click',e=>menu(menuButton.contains(e.target)&&!$('#menu').classList.contains('show')));
document.addEventListener('keydown',e=>{if(e.key==='Escape')menu(false)});

const linkedin='https://www.linkedin.com/in/alidag/';
const medium='https://dagali.medium.com/';
const external=(url,text,cls='')=>`<a class="${cls}" href="${url}" target="_blank" rel="noopener">${text}</a>`;
const credits=`
  <p>Elevation data from <a href="https://registry.opendata.aws/terrain-tiles/" target="_blank" rel="noopener">Mapzen Terrain Tiles</a>. Global GMTED2010 and SRTM terrain data courtesy of the U.S. Geological Survey. Europe terrain data produced using Copernicus data and information funded by the European Union — EU-DEM layers.</p>
  <p>Summit elevation from ${external("https://agri.ktb.gov.tr/TR-394000/agri-dagi-milli-parki.html","the Ağrı Provincial Directorate of Culture and Tourism")}. Coastlines from ${external("https://www.naturalearthdata.com/downloads/110m-physical-vectors/110m-land/","Natural Earth")}.</p>
  <p>Typefaces are <a href="/fonts/OFL-dmsans.txt">DM Sans</a> and <a href="/fonts/OFL-sourceserif4.txt">Source Serif 4</a>.</p>`;
const views={
  about:['Ali Dağ',`
    <p class="bio">I build data pipelines and applications that use large language models. My work also includes mathematical optimisation. I write about <a href="https://dagali.medium.com/what-is-spatial-indexing-8b81fd14cc52" target="_blank" rel="noopener">spatial indexing</a> and data visualisation.</p>
    <div class="dialog-actions">
      <button class="text-action" data-view="cv">${icon('doc')} View CV</button>
      ${external(linkedin,'LinkedIn','text-action')}
      ${external(medium,'Medium','text-action')}
    </div>
  `],
  cv:['Ali Dağ',`
    <p class="cv-sub">Analytics Engineer</p>
    <div class="cv-row"><h3>Experience</h3><ul>
      <li><b>Trendyol</b> <span class="cv-date mono">2025 – Present</span><br>Analytics Engineer, Data Management</li>
      <li><b>Getir</b> <span class="cv-date mono">2021 – 2025</span><br>Analytics Engineer, Data Engineering</li>
    </ul></div>
    <div class="cv-row"><h3>Technical skills</h3><ul>
      <li>Python, SQL, BigQuery, Amazon Redshift</li>
      <li>AWS Lambda, Amazon CloudWatch</li>
      <li>LLM development and agentic workflows</li>
      <li>Mathematical optimisation and geospatial analysis</li>
    </ul></div>
    <div class="cv-row"><h3>Projects</h3><ul>
      <li>Interactive terrain model of Mount Ararat</li>
      <li>Seasonal changes in Australian vegetation using MODIS data</li>
    </ul></div>
    <div class="cv-row"><h3>Education</h3><ul>
      <li><b>Yıldız Technical University</b> <span class="cv-date mono">2021</span><br>M.Sc. in Regional Planning</li>
      <li><b>Kırklareli University</b> <span class="cv-date mono">2016 – 2020</span><br>B.Sc. in Urban &amp; Regional Planning</li>
    </ul></div>
    <div class="cv-row"><h3>Volunteering</h3><p><b>Humanitarian OpenStreetMap Team</b><br>Volunteer developer</p></div>
    <p class="print-only">linkedin.com/in/alidag/ &nbsp; · &nbsp; dagali.medium.com</p>
    <div class="dialog-actions"><button class="pill primary" id="print-cv">${icon('print')} Print or save as PDF</button>${external(linkedin,icon('in')+' LinkedIn','text-action')}</div>
  `],
  ararat:['Mount Ararat in 3D',`
    <div class="model">
      <canvas width="1080" height="560" aria-label="Rotatable terrain model of Mount Ararat"></canvas>
      <label for="azimuth">Rotate the model <output for="azimuth">45°</output></label>
      <input id="azimuth" type="range" min="0" max="360" step="1" value="45" aria-label="Viewing angle">
    </div>
    <p>This model combines 36 elevation tiles around Mount Ararat. As you rotate the mountain, the browser redraws each cross-section of the terrain. The vertical scale is exaggerated to bring out the ridges.</p>
    <img class="detail" src="terrain/relief.webp" alt="Mount Ararat with contour lines at 90-metre intervals">
    <button class="text-action" data-view="credits">Data sources</button>
  `],
  australia:['Seasonal vegetation in Australia',`
    <img class="detail" src="australia.svg" alt="Map of the study area in Australia">
    <p>I compared a year of MODIS satellite observations at 16-day intervals in Google Earth Engine to track how vegetation changed across Australia through the seasons.</p>
    ${external("https://developers.google.com/earth-engine/datasets/catalog/MODIS_061_MOD13Q1","MODIS data catalogue","text-action")}
  `],
  credits:['Map credits',credits],
};
const dialog=$('dialog');
function showDialog(title,body){
  $('.dialog-page').innerHTML=`
    <div class="dialog-head">
      <h2 id="dialog-title">${title}</h2>
      <button class="icon close" aria-label="Close" autofocus>${icon('close')}</button>
    </div>
    <div class="dialog-body">${body}</div>`;
  dialog.showModal();
  dialog.scrollTop=0;
  $('.close').focus({preventScroll:true});
}
dialog.addEventListener('click', e=>{
  if(e.target===dialog||e.target.closest('.close')) dialog.close();
});
document.addEventListener('click',e=>{
  const trigger=e.target.closest('[data-view]');
  if (trigger){
    const view=trigger.dataset.view;
if(views[view]){
      showDialog(...views[view]);
      if(view==="ararat")startModel($(".model",dialog));
    }
  }
  if(e.target.closest('#print-cv'))window.print();
});
let toastTimer;
function notify(message){
  clearTimeout(toastTimer);
  const el=$('.toast');
  el.textContent=message;
  el.classList.add('visible');
  toastTimer=setTimeout(()=>el.classList.remove('visible'),2700);
}

// Preserve bookmarks for the previous Turkish section names.
const sectionAliases = {baslangic:'home',uzmanlik:'expertise',projeler:'projects',yazilar:'writing'};
const fragment = location.hash.slice(1);
if(Object.hasOwn(sectionAliases,fragment)){
  const id=sectionAliases[fragment];
  history.replaceState(history.state,'','#'+id);
  document.getElementById(id).scrollIntoView({behavior:'instant'});
}
// Orthographic cross-sections of a real 20 km elevation tile, drawn back to front.
async function startModel(root){
  const canvas = $('canvas',root);
  const range = $('input',root);
  const output = $('output',root);
  const pen = canvas.getContext('2d');
  let heights;
  try {
    const response=await fetch('terrain/height.bin');
    heights = new Uint8Array(await response.arrayBuffer());
    if(!response.ok||heights.length!==65536)throw new Error();
  } catch {
    root.textContent='Could not load the model. Reopen the project to try again.';
    return;
  }
  const sample=(x,y)=>{
    const i=Math.floor(x), j=Math.floor(y), n=i+j*256;
    const u=x-i, v=y-j;
    return (heights[n]*(1-u)+heights[n+1]*u)*(1-v)+(heights[n+256]*(1-u)+heights[n+257]*u)*v;
  };
  function render(){
    const angle=range.valueAsNumber*Math.PI/180;
    const c=Math.cos(angle),s=Math.sin(angle);
    output.value=range.value+'°';
    pen.clearRect(0,0,1080,560);
    pen.fillStyle='#f56636';
    pen.beginPath();
    pen.arc(648,153,110,0,Math.PI*2);
    pen.fill();
    pen.lineJoin='round';
    pen.lineWidth=1.9;
    for(let z=-78;z<=78;z+=1.55){
      pen.beginPath();
      for(let x=-96;x<=96;x++){
        const h=sample(127.5-x*c+z*s,127.5-x*s-z*c);
        pen.lineTo(540+x*5.7,564+z*1.78-h*1.79);
      }
      pen.strokeStyle='#073631';
      pen.stroke();
      pen.lineTo(1090,600);
      pen.lineTo(-10,600);
      pen.closePath();
      pen.fillStyle=`hsl(161 20% ${86-z*.26}%)`;
      pen.fill();
    }
  }
  let start,angle;
  canvas.onpointerdown=e=>{
    canvas.setPointerCapture(e.pointerId);
    start=e.clientX;
    angle=range.valueAsNumber;
  };
  canvas.onpointermove=e=>{
    if(!canvas.hasPointerCapture(e.pointerId))return;
    range.value=(angle+360*(e.clientX-start)/canvas.clientWidth+720)%360;
    render();
  };
  range.oninput=render;
  render();
}
