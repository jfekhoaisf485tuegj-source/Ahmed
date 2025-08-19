const pickBtn = document.getElementById("pickBtn");
const clearBtn = document.getElementById("clearBtn");
const langBtn = document.getElementById("langBtn");
const yearFilter = document.getElementById("yearFilter");
const ratingFilter = document.getElementById("ratingFilter");
const genreFilter = document.getElementById("genreFilter");

const poster = document.getElementById("poster");
const animeDetails = document.getElementById("animeDetails");
const emptyState = document.getElementById("emptyState");
const titleEl = document.getElementById("title");
const enTitleEl = document.getElementById("enTitle");
const synopsisEl = document.getElementById("synopsis");
const scoreText = document.getElementById("scoreText");
const scoreBadge = document.getElementById("scoreBadge");
const typeBadge = document.getElementById("typeBadge");
const ratingBadge = document.getElementById("ratingBadge");
const statusBadge = document.getElementById("statusBadge");
const yearBadge = document.getElementById("yearBadge");
const genresEl = document.getElementById("genres");
const studiosEl = document.getElementById("studios");
const malLink = document.getElementById("malLink");
const trailerLink = document.getElementById("trailerLink");
const msgStart = document.getElementById("msgStart");
const titleApp = document.getElementById("titleApp");

let currentLang = "ar";
const texts = {
  ar: {appTitle:"🎲 اختيار أنمي",btnPick:"🔀 اختر أنمي",btnClear:"🧹 مسح",btnLang:"🌐 English",startMsg:"اضغط \"اختر أنمي\" للبدء ✨",linkMal:"🔗 صفحة MAL",linkTrailer:"▶️ التريلر",searching:"⏳ جاري البحث ...",noResult:"❌ لم أجد أنمي بهذه الشروط"},
  en: {appTitle:"🎲 Anime Picker",btnPick:"🔀 Pick Anime",btnClear:"🧹 Clear",btnLang:"🌐 العربية",startMsg:"Press \"Pick Anime\" to start ✨",linkMal:"🔗 MAL Page",linkTrailer:"▶️ Trailer",searching:"⏳ Searching...",noResult:"❌ No anime found with these filters"}
};

function setLang(lang){
  currentLang=lang;
  const t=texts[lang];
  titleApp.textContent=t.appTitle;
  pickBtn.textContent=t.btnPick;
  clearBtn.textContent=t.btnClear;
  langBtn.textContent=t.btnLang;
  msgStart.textContent=t.startMsg;
  malLink.textContent=t.linkMal;
  trailerLink.textContent=t.linkTrailer;
  document.body.dir=lang==="ar"?"rtl":"ltr";
}

async function fetchAnime(){
  const res=await fetch("https://api.jikan.moe/v4/random/anime");
  const data=await res.json();
  return data.data;
}

function checkFilters(anime){
  let yearOk=true;
  const y=anime.year||0;
  switch(yearFilter.value){
    case "before2000": yearOk=y && y<2000; break;
    case "2000-2010": yearOk=y>=2000&&y<=2010; break;
    case "2010-2020": yearOk=y>=2010&&y<=2020; break;
    case "after2020": yearOk=y>2020; break;
  }
  let ratingOk=true;
  if(ratingFilter.value!=="any") ratingOk=(anime.rating||"").includes(ratingFilter.value);
  let genreOk=true;
  if(genreFilter.value!=="any") genreOk=(anime.genres||[]).some(g=>g.name.toLowerCase().includes(genreFilter.value.toLowerCase()));
  return yearOk && ratingOk && genreOk;
}

async function getFilteredAnime(maxTries=20){
  for(let i=0;i<maxTries;i++){
    const anime=await fetchAnime();
    if(checkFilters(anime)) return anime;
  }
  return null;
}

function showAnime(anime){
  emptyState.hidden=true; animeDetails.hidden=false;
  poster.src=anime.images.jpg.large_image_url;
  titleEl.textContent=currentLang==="ar"?anime.title:anime.title_english||anime.title;
  enTitleEl.textContent=currentLang==="ar"?anime.title_english||"":anime.title||"";
  synopsisEl.textContent=anime.synopsis||"";
  scoreText.textContent=anime.score?anime.score+"/10":"—";
  scoreBadge.classList.toggle("low",anime.score && anime.score<6);
  typeBadge.textContent=anime.type||"—";
  ratingBadge.textContent=anime.rating||"—";
  statusBadge.textContent=anime.status||"—";
  yearBadge.textContent=anime.year||"—";
  genresEl.innerHTML=(anime.genres||[]).map(g=>`<span class="badge">${g.name}</span>`).join("");
  studiosEl.innerHTML=(anime.studios||[]).map(s=>`<span class="badge">${s.name}</span>`).join("");
  malLink.href=anime.url; trailerLink.href=anime.trailer?.url||"#";
}

pickBtn.addEventListener("click",async()=>{
  titleEl.textContent=texts[currentLang].searching;
  const anime=await getFilteredAnime();
  if(anime) showAnime(anime);
  else titleEl.textContent=texts[currentLang].noResult;
});
clearBtn.addEventListener("click",()=>{animeDetails.hidden=true; emptyState.hidden=false;});
langBtn.addEventListener("click",()=>{setLang(currentLang==="ar"?"en":"ar");});
setLang("ar");
