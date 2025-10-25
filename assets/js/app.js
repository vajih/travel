/* Travel — Rank Your World (MVP)
 * Plain HTML/CSS/JS + localStorage
 * No build step, open index.html to run.
 */

(function(){
  // ---------- Utilities ----------
  const $ = (sel, el=document) => el.querySelector(sel);
  const $$ = (sel, el=document) => Array.from(el.querySelectorAll(sel));
  const el = (tag, attrs={}, children=[]) => {
    const e = document.createElement(tag);
    Object.entries(attrs).forEach(([k,v]) => {
      if(k === "class") e.className = v;
      else if(k.startsWith("on") && typeof v === "function") e.addEventListener(k.slice(2), v);
      else if(k === "html") e.innerHTML = v;
      else e.setAttribute(k, v);
    });
    children.forEach(c => e.appendChild(typeof c === "string" ? document.createTextNode(c) : c));
    return e;
  };
  const uid = (p="id") => p+"-"+Math.random().toString(36).slice(2,8);

  // ---------- Storage Layer ----------
  const LS_KEY = "travel_mvp_db_v1";
  function loadDB(){
    const raw = localStorage.getItem(LS_KEY);
    if(raw){ return JSON.parse(raw); }
    // Seed from window.TRAVEL_SAMPLE
    const sample = JSON.parse(JSON.stringify(window.TRAVEL_SAMPLE));
    sample.activeUserId = "u0";
    saveDB(sample);
    return sample;
  }
  function saveDB(db){ localStorage.setItem(LS_KEY, JSON.stringify(db)); }

  let DB = loadDB();

  // ---------- Domain Helpers ----------
  const getUser = (id) => DB.users.find(u => u.id === id);
  const getItem = (id) => DB.items.find(i => i.id === id);
  const getList = (id) => DB.lists.find(l => l.id === id);
  const listsByUser = (uid) => DB.lists.filter(l => l.userId === uid);
  const followsOf = (uid) => DB.follows.filter(f => f.followerId === uid).map(f => f.followeeId);

  function ensureItem(type, name, meta){
    // Try to find existing by name+type+meta (loose)
    const found = DB.items.find(i => i.type===type && i.name.toLowerCase()===name.toLowerCase() && (meta ? i.meta.toLowerCase()===meta.toLowerCase() : true));
    if(found) return found;
    const obj = { id: uid("i"), type, name, meta: meta||"", emoji: type==="city"?"🌆": type==="hotel"?"🏨":"🧭" };
    DB.items.push(obj);
    return obj;
  }

  // Elo rating for pairwise head-to-head
  function elo(Ra, Rb, scoreA, k=24){
    const Ea = 1 / (1 + Math.pow(10, (Rb - Ra)/400));
    const Eb = 1 - Ea;
    const newRa = Math.round(Ra + k*(scoreA - Ea));
    const newRb = Math.round(Rb + k*((1-scoreA) - Eb));
    return [newRa, newRb];
  }

  // Pick two items to compare: pick closer ratings to get meaningful comparisons
  function pickPair(list){
    if(list.items.length < 2) return null;
    const items = [...list.items];
    // bias selection toward similar ratings
    items.sort((a,b)=> Math.abs(a.rating - 1500) - Math.abs(b.rating - 1500));
    let aIdx = Math.floor(Math.random()*items.length);
    let bIdx = Math.floor(Math.random()*items.length);
    let safety = 0;
    while((bIdx === aIdx || Math.abs(items[aIdx].rating - items[bIdx].rating) > 180) && safety < 40){
      bIdx = Math.floor(Math.random()*items.length);
      safety++;
    }
    const A = items[aIdx];
    const B = items[bIdx === aIdx ? (bIdx+1)%items.length : bIdx];
    return {A, B};
  }

  // Recompute an ordered array of { item, rating } for display
  function ordered(list){
    return [...list.items]
      .map(x => ({...x, item: getItem(x.itemId)}))
      .sort((a,b)=> b.rating - a.rating);
  }

  // ---------- Header / Nav ----------
  function renderUsersSelect(){
    const sel = $("#activeUser");
    sel.innerHTML = DB.users.map(u => `<option value="${u.id}" ${DB.activeUserId===u.id?"selected":""}>${u.name} (${u.handle})</option>`).join("");
    sel.onchange = () => {
      DB.activeUserId = sel.value;
      saveDB(DB);
      renderAll();
    };
  }

  function setupNav(){
    $$(".nav-btn").forEach(btn => {
      btn.addEventListener("click", () => {
        $$(".nav-btn").forEach(b => b.classList.remove("active"));
        btn.classList.add("active");
        const v = btn.getAttribute("data-view");
        $$(".view").forEach(sec => sec.classList.remove("show"));
        $("#view-"+v).classList.add("show");
        // lazy render on switch
        if(v === "feed") renderFeed();
        if(v === "rank") renderRank();
        if(v === "lists") renderLists();
        if(v === "profile") renderProfile();
      });
    });
  }

  // ---------- FEED ----------
  function renderFeed(){
    const feed = $("#feedStream");
    feed.innerHTML = "";

    const follows = followsOf(DB.activeUserId);
    const comps = DB.comparisons
      .filter(c => follows.includes(c.userId))
      .sort((a,b)=> b.ts - a.ts)
      .slice(0, 30);

    if(comps.length === 0){
      feed.appendChild(el("div",{class:"feed-item"},[
        el("div",{class:"feed-head"},["No activity yet","",""]),
        el("div",{class:"muted"},["Follow people and start ranking to see updates here."])
      ]));
      return;
    }

    comps.forEach(c => {
      const user = getUser(c.userId);
      const list = getList(c.listId);
      const A = getItem(c.aItemId);
      const B = getItem(c.bItemId);
      const winner = c.winnerItemId ? getItem(c.winnerItemId) : null;

      const likeKey = `cmp:${c.id}`;
      const liked = DB.likes.some(l => l.userId===DB.activeUserId && l.target==="comparison" && l.id===likeKey);

      const card = el("div",{class:"feed-item"},[
        el("div",{class:"feed-head"},[
          `${user.avatar} ${user.name} • ${list.name}`,
          new Date(c.ts).toLocaleString()
        ]),
        el("div",{class:"feed-title"},[
          `${A.emoji} ${A.name} vs ${B.emoji} ${B.name}`
        ]),
        el("div",{class:"muted"},[
          winner ? `chose: ${winner.name}` : "marked: tie/skip"
        ]),
        el("div",{class:"row", style:"justify-content:space-between; margin-top:6px;"},[
          el("span",{class:"muted small"},[`type: ${list.type} • tags: ${list.tags.join(", ")}`]),
          el("button",{class:"like-btn" + (liked?" liked":""), onclick:()=>toggleLike("comparison", likeKey)},[ liked?"♥ Liked":"♡ Like" ])
        ])
      ]);
      feed.appendChild(card);
    });
  }

  function toggleLike(target, id){
    const idx = DB.likes.findIndex(l => l.userId===DB.activeUserId && l.target===target && l.id===id);
    if(idx>=0) DB.likes.splice(idx,1);
    else DB.likes.push({ userId: DB.activeUserId, target, id });
    saveDB(DB);
    renderFeed();
  }

  // ---------- RANK ----------
  let CURRENT = { listId: null, currentPair: null };

  function renderRank(){
    // populate list select with current user's lists
    const sel = $("#rankListSelect");
    const my = listsByUser(DB.activeUserId);
    sel.innerHTML = `<option value="">— Select —</option>` + my.map(l => `<option value="${l.id}">${l.name} (${l.type})</option>`).join("");
    sel.onchange = ()=>{
      CURRENT.listId = sel.value || null;
      refreshArena();
      renderCurrentOrder();
    };

    // chip tags
    $$("#tagChips .chip").forEach(ch => {
      ch.onclick = () => ch.classList.toggle("active");
    });

    $("#createListBtn").onclick = () => {
      const name = $("#newListName").value.trim();
      const type = $("#newListType").value;
      if(!name){ alert("Please enter a list name."); return; }
      const tags = $$("#tagChips .chip.active").map(c => c.getAttribute("data-tag"));
      const list = {
        id: uid("l"),
        userId: DB.activeUserId,
        name, type, tags,
        items: []
      };
      DB.lists.push(list);
      saveDB(DB);
      $("#newListName").value = "";
      $$("#tagChips .chip").forEach(c=>c.classList.remove("active"));
      renderRank(); // re-render to include new list
      $("#rankListSelect").value = list.id;
      CURRENT.listId = list.id;
      refreshArena();
    };

    $("#addItemBtn").onclick = addItemToList;
    $("#winA").onclick = () => vote("A");
    $("#winB").onclick = () => vote("B");
    $("#tieBtn").onclick = () => vote("TIE");
    $("#skipBtn").onclick = () => pickNewPair();
    $("#reshowBtn").onclick = () => pickNewPair();

    refreshArena();
    renderCurrentOrder();
  }

  function addItemToList(){
    if(!CURRENT.listId){ alert("Choose or create a list first."); return; }
    const list = getList(CURRENT.listId);
    const name = $("#addItemName").value.trim();
    if(!name){ alert("Enter a name."); return; }
    const meta = $("#addItemMeta").value.trim();
    const item = ensureItem(list.type, name, meta);
    // add to list if not present
    const exists = list.items.some(it => it.itemId === item.id);
    if(!exists){
      list.items.push({ itemId: item.id, rating:1500, wins:0, losses:0 });
      saveDB(DB);
      $("#addItemName").value = ""; $("#addItemMeta").value = "";
      renderCurrentOrder();
      refreshArena();
    } else {
      alert("This item is already in the list.");
    }
  }

  function refreshArena(){
    const arena = $("#arena");
    const orderOl = $("#currentOrder");
    if(!CURRENT.listId){
      arena.style.opacity = .4;
      $("#titleA").textContent = "—";
      $("#titleB").textContent = "—";
      orderOl.innerHTML = "";
      return;
    }
    arena.style.opacity = 1;
    pickNewPair();
  }

  function pickNewPair(){
    if(!CURRENT.listId) return;
    const list = getList(CURRENT.listId);
    const pair = pickPair(list);
    CURRENT.currentPair = pair;
    if(!pair){
      $("#titleA").textContent = "Add at least 2 items to compare.";
      $("#titleB").textContent = "—";
      $("#emojiA").textContent = "➕";
      $("#emojiB").textContent = "➕";
      $("#metaA").textContent = "";
      $("#metaB").textContent = "";
      return;
    }
    const A = getItem(pair.A.itemId);
    const B = getItem(pair.B.itemId);
    $("#titleA").textContent = A.name; $("#metaA").textContent = A.meta||""; $("#emojiA").textContent = A.emoji||"•";
    $("#titleB").textContent = B.name; $("#metaB").textContent = B.meta||""; $("#emojiB").textContent = B.emoji||"•";
  }

  function vote(which){
    const list = getList(CURRENT.listId);
    const {A,B} = CURRENT.currentPair || {};
    if(!A || !B) return;

    let scoreA = 0.5; // tie default
    let winnerItemId = null;
    if(which === "A"){ scoreA = 1; winnerItemId = A.itemId; A.wins++; B.losses++; }
    else if(which === "B"){ scoreA = 0; winnerItemId = B.itemId; B.wins++; A.losses++; }

    const [newRa, newRb] = elo(A.rating, B.rating, scoreA);
    A.rating = newRa; B.rating = newRb;

    // log comparison
    DB.comparisons.push({
      id: uid("c"),
      userId: DB.activeUserId,
      listId: list.id,
      aItemId: A.itemId,
      bItemId: B.itemId,
      winnerItemId: winnerItemId,
      ts: Date.now()
    });

    saveDB(DB);
    renderCurrentOrder();
    pickNewPair();
  }

  function renderCurrentOrder(){
    const ol = $("#currentOrder");
    ol.innerHTML = "";
    if(!CURRENT.listId) return;
    const list = getList(CURRENT.listId);
    ordered(list).forEach(entry => {
      const li = el("li",{},[ `${getItem(entry.itemId).emoji} ${getItem(entry.itemId).name} — ${entry.rating}` ]);
      ol.appendChild(li);
    });
  }

  // ---------- LISTS ----------
  function renderLists(){
    const wrap = $("#myLists");
    wrap.innerHTML = "";
    const my = listsByUser(DB.activeUserId);
    if(my.length === 0){
      wrap.appendChild(el("div",{class:"list-card"},["You don't have any lists yet. Create one in the Rank tab."]));
      return;
    }
    my.forEach(list => {
      const card = el("div",{class:"list-card"},[]);
      card.appendChild(el("div",{class:"row", style:"justify-content:space-between"},[
        el("div",{},[el("div",{class:"feed-title"},[list.name]), el("div",{class:"muted small"},[`type: ${list.type} • tags: ${list.tags.join(", ")||"—"}`])]),
        el("div",{},[ el("button",{onclick:()=>{ CURRENT.listId=list.id; showView("rank"); renderRank(); }},["Rank more"]) ])
      ]));
      const ol = el("ol",{class:"ordered"});
      ordered(list).forEach(x => {
        const it = getItem(x.itemId);
        ol.appendChild(el("li",{},[ `${it.emoji} ${it.name} (${x.rating})` ]));
      });
      card.appendChild(ol);
      wrap.appendChild(card);
    });
  }

  // ---------- PROFILE ----------
  function renderProfile(){
    const me = getUser(DB.activeUserId);
    const profile = $("#profileBlock");
    const my = listsByUser(me.id);

    const following = followsOf(me.id);
    const followers = DB.follows.filter(f => f.followeeId === me.id).map(f => f.followerId);

    const left = el("div",{class:"box"},[
      el("div",{class:"big"},[me.avatar," ",me.name]),
      el("div",{class:"muted"},[me.handle]),
      el("p",{},[me.bio]),
      el("div",{class:"muted small"},[`Following ${following.length} • Followers ${followers.length}`])
    ]);
    const right = el("div",{class:"box"},[
      el("div",{class:"feed-title"},["Your Lists"]),
      ...(my.length===0?[el("div",{class:"muted"},["Create your first list in the Rank tab."])]:[]),
      ...my.map(l => el("div",{style:"margin:8px 0"},[`${l.name} — ${l.type} (${l.items.length})`]))
    ]);

    profile.innerHTML = "";
    profile.appendChild(left);
    profile.appendChild(right);

    // suggestions (people you don't follow)
    const suggested = DB.users.filter(u => u.id !== me.id && !following.includes(u.id));
    const grid = $("#suggestedPeople");
    grid.innerHTML = "";
    suggested.forEach(u => {
      const similarity = Math.round(tasteSimilarity(me.id, u.id)*100);
      const box = el("div",{class:"person"},[
        el("div",{class:"row"},[ el("div",{},[ `${u.avatar} ${u.name}` ]), el("button",{onclick:()=>toggleFollow(u.id)},[ "Follow" ]) ]),
        el("div",{class:"hint"},[`@${u.handle.slice(1)} • Taste match ~ ${similarity}%`])
      ]);
      grid.appendChild(box);
    });
  }

  function toggleFollow(targetUserId){
    const me = DB.activeUserId;
    const idx = DB.follows.findIndex(f => f.followerId===me && f.followeeId===targetUserId);
    if(idx>=0) DB.follows.splice(idx,1);
    else DB.follows.push({ followerId: me, followeeId: targetUserId });
    saveDB(DB);
    renderProfile();
  }

  // naive taste similarity: overlap of items + order agreement on shared lists
  function tasteSimilarity(aId, bId){
    const aLists = listsByUser(aId);
    const bLists = listsByUser(bId);
    if(aLists.length===0 || bLists.length===0) return 0.3;

    // compare only same type lists (city vs city, hotel vs hotel, tour vs tour)
    let scores = [];
    aLists.forEach(al => {
      const candidates = bLists.filter(bl => bl.type === al.type);
      candidates.forEach(bl => {
        const aOrder = ordered(al).map(x=>x.itemId);
        const bOrder = ordered(bl).map(x=>x.itemId);
        const common = aOrder.filter(id => bOrder.includes(id));
        if(common.length < 2) return; // not enough to compare
        // compute pair agreement on common subset
        let agree = 0, total = 0;
        for(let i=0;i<common.length;i++){
          for(let j=i+1;j<common.length;j++){
            const ai = aOrder.indexOf(common[i]);
            const aj = aOrder.indexOf(common[j]);
            const bi = bOrder.indexOf(common[i]);
            const bj = bOrder.indexOf(common[j]);
            if((ai<aj && bi<bj) || (ai>aj && bi>bj)) agree++;
            total++;
          }
        }
        if(total>0) scores.push(agree/total);
      });
    });
    if(scores.length===0) return 0.4;
    const avg = scores.reduce((a,b)=>a+b,0)/scores.length;
    return Math.max(0, Math.min(1, avg));
  }

  // ---------- Router ----------
  function showView(name){
    $$(".view").forEach(v => v.classList.remove("show"));
    $("#view-"+name).classList.add("show");
    $$(".nav-btn").forEach(b => b.classList.toggle("active", b.getAttribute("data-view")===name));
  }

  // ---------- Boot ----------
  function renderAll(){
    renderUsersSelect();
    renderFeed();
    renderRank();
    renderLists();
    renderProfile();
  }

  setupNav();
  renderAll();
})();