import { useState, useEffect, useRef } from "react";

/* ══ PALETTE ══ */
const C = {
  bg:"#10131C", surf:"#181C28", surf2:"#1F2336", surf3:"#262B3E",
  border:"#2C3148", border2:"#3A4060",
  copper:"#C8823A", copper2:"#A86828", copperL:"#E4A85A",
  green:"#3D9E6A", green2:"#2D7A50",
  text:"#EDE8DF", text2:"#8A90AA", text3:"#454C68",
  red:"#C84848", white:"#F5F0E8",
};
const DOT={Rouge:"#A83030",Blanc:"#7A8B20",Rosé:"#C06070",Pétillant:"#3A8A6A",Doux:"#8A6A20"};
const COULEURS=["Rouge","Blanc","Rosé","Pétillant","Doux"];
const REGIONS=["Bordeaux","Bourgogne","Champagne","Rhône","Loire","Alsace","Provence","Languedoc","Autre"];
const YEAR=new Date().getFullYear();
const MONTHS=["Jan","Fév","Mar","Avr","Mai","Jun","Jul","Aoû","Sep","Oct","Nov","Déc"];

/* ══ STORAGE helpers (localStorage) ══ */
const store = {
  get: (key) => { try { const v = localStorage.getItem(key); return v ? JSON.parse(v) : null; } catch { return null; } },
  set: (key, val) => { try { localStorage.setItem(key, JSON.stringify(val)); } catch {} },
};

/* ══ SVG BOUTEILLE ══ */
const Bottle=({couleur,h=90})=>{
  const p={Rouge:["#5a1010","#9B2020","#3a0808"],Blanc:["#4a5820","#7A8B2A","#344014"],Rosé:["#6a2030","#C06070","#401020"],Pétillant:["#1a4020","#3A8A40","#102810"],Doux:["#503820","#8A6A20","#302010"]}[couleur]||["#5a1010","#9B2020","#3a0808"];
  const w=h*0.38;
  return(<svg width={w} height={h} viewBox="0 0 38 100" xmlns="http://www.w3.org/2000/svg"><rect x="14" y="1" width="10" height="15" rx="2.5" fill={p[2]}/><rect x="15" y="1" width="3" height="15" rx="1" fill="rgba(255,255,255,.08)"/><rect x="13" y="14" width="12" height="12" rx="1" fill={p[0]}/><path d="M13 26 Q8 34 7 44 L31 44 Q30 34 25 26Z" fill={p[0]}/><path d="M13 26 Q10 34 9 44 L14 44 Q13 34 14 26Z" fill="rgba(255,255,255,.05)"/><rect x="7" y="44" width="24" height="48" rx="3" fill={p[0]}/><rect x="8" y="44" width="4" height="48" rx="1" fill="rgba(255,255,255,.04)"/><rect x="9" y="53" width="20" height="26" rx="2" fill={p[1]} opacity=".93"/><rect x="11" y="56" width="16" height=".8" fill="rgba(255,255,255,.3)"/><rect x="11" y="60" width="11" height=".8" fill="rgba(255,255,255,.2)"/><rect x="11" y="66" width="16" height="7" rx="1" fill="rgba(0,0,0,.2)"/><rect x="11" y="76" width="10" height=".8" fill="rgba(255,255,255,.18)"/><ellipse cx="19" cy="92" rx="12" ry="1.8" fill={p[2]} opacity=".5"/></svg>);
};

const Stars=({v,onChange})=>(<div style={{display:"flex",gap:2}}>{[1,2,3,4,5].map(n=>(<span key={n} onClick={()=>onChange?.(n)} style={{fontSize:onChange?18:13,cursor:onChange?"pointer":"default",color:n<=v?C.copperL:C.border2,transition:"color .12s",lineHeight:1}}>★</span>))}</div>);
const Av=({label,size=36,bg=C.copper})=>(<div style={{width:size,height:size,borderRadius:"50%",background:bg,display:"flex",alignItems:"center",justifyContent:"center",color:C.white,fontFamily:"'Playfair Display',serif",fontSize:size*0.38,fontWeight:700,flexShrink:0}}>{label}</div>);

/* ══ INIT DATA ══ */
const INIT_VINS=[
  {id:1,nom:"Château Margaux",region:"Bordeaux",appellation:"Margaux",couleur:"Rouge",millesime:2016,quantite:4,note:5,commentaire:"Tannins soyeux, bouquet exceptionnel.",prix:780,photo:""},
  {id:2,nom:"Pouilly-Fumé Dagueneau",region:"Loire",appellation:"Pouilly-Fumé",couleur:"Blanc",millesime:2021,quantite:9,note:4,commentaire:"Minéral, salin, grande fraîcheur.",prix:65,photo:""},
  {id:3,nom:"Châteauneuf-du-Pape",region:"Rhône",appellation:"Châteauneuf-du-Pape",couleur:"Rouge",millesime:2019,quantite:3,note:4,commentaire:"Puissant, belle longueur.",prix:72,photo:""},
];
const INIT_FRIENDS=[{id:"f1",prenom:"Lucas",nom:"Martin",initiales:"LM"},{id:"f2",prenom:"Sophie",nom:"Bernard",initiales:"SB"}];
const INIT_CONVS=[
  {id:"c1",type:"direct",friendId:"f1",name:"Lucas Martin",messages:[{id:"m1",sender:"them",text:"Salut ! Tu as goûté le Margaux récemment ?",time:"10:24",type:"text"},{id:"m2",sender:"me",text:"Oui, exceptionnel ce millésime 2016 🍷",time:"10:26",type:"text"}],lastTime:"10:26",unread:0},
  {id:"c2",type:"direct",friendId:"f2",name:"Sophie Bernard",messages:[{id:"m3",sender:"them",text:"On organise une dégustation ce samedi ?",time:"Hier",type:"text"}],lastTime:"Hier",unread:1},
  {id:"c3",type:"group",name:"Les Amis du Vin 🍷",members:["f1","f2"],messages:[{id:"m4",sender:"f1",senderName:"Lucas",text:"Quelqu'un connaît un bon Côtes-du-Rhône ?",time:"Lun",type:"text"}],lastTime:"Lun",unread:0},
];
const INIT_POSTS=[
  {id:"p1",userId:"me",userName:"Moi",initiales:"M",time:"Il y a 2h",photo:"",caption:"Un délicieux Margaux ce soir 🍷",vin:{nom:"Château Margaux",millesime:2016,couleur:"Rouge"},likes:3,liked:false,comments:[{user:"Lucas",text:"Chanceux ! 😍"}]},
  {id:"p2",userId:"f1",userName:"Lucas Martin",initiales:"LM",time:"Hier",photo:"",caption:"Belle découverte au salon des vins de Paris 🌹",vin:null,likes:7,liked:false,comments:[]},
];
const INIT_WISHLIST=[
  {id:"w1",nom:"Pétrus",region:"Bordeaux",appellation:"Pomerol",couleur:"Rouge",millesime:2018,prixEstime:3500,commentaire:"Rêve absolu"},
  {id:"w2",nom:"Opus One",region:"Autre",appellation:"Napa Valley",couleur:"Rouge",millesime:2019,prixEstime:420,commentaire:""},
];

/* ════════════════════════════════════════════════════════ */
export default function CaveAVin(){
  const[vins,setVins]=useState(()=>store.get("cv5-vins")||INIT_VINS);
  const[profil,setProfil]=useState(()=>store.get("cv5-profil")||{prenom:"",nom:"",email:"",public:false});
  const[history,setHistory]=useState(()=>store.get("cv5-hist")||[]);
  const[friends,setFriends]=useState(()=>store.get("cv5-friends")||INIT_FRIENDS);
  const[convs,setConvs]=useState(()=>store.get("cv5-convs")||INIT_CONVS);
  const[posts,setPosts]=useState(()=>store.get("cv5-posts")||INIT_POSTS);
  const[wishlist,setWishlist]=useState(()=>store.get("cv5-wish")||INIT_WISHLIST);
  const[caveGrid,setCaveGrid]=useState(()=>store.get("cv5-grid")||{});
  const[apiKey,setApiKey]=useState(()=>store.get("cv5-apikey")||"");

  const[page,setPage]=useState("cave");
  const[selConv,setSelConv]=useState(null);
  const[modal,setModal]=useState(null);
  const[selVinId,setSelVinId]=useState(null);
  const[editVinId,setEditVinId]=useState(null);
  const[filtre,setFiltre]=useState("Tous");
  const[search,setSearch]=useState("");
  const[msgInput,setMsgInput]=useState("");
  const[vForm,setVForm]=useState({});
  const[pForm,setPForm]=useState({});
  const[fForm,setFForm]=useState({prenom:"",nom:""});
  const[gForm,setGForm]=useState({name:"",members:[]});
  const[postForm,setPostForm]=useState({photo:"",caption:"",vinId:""});
  const[wForm,setWForm]=useState({nom:"",region:"Bordeaux",appellation:"",couleur:"Rouge",millesime:YEAR,prixEstime:"",commentaire:""});
  const[scanUrl,setScanUrl]=useState("");
  const[scanning,setScanning]=useState(false);
  const[scanErr,setScanErr]=useState("");
  const[pEdit,setPEdit]=useState(false);
  const[gridSel,setGridSel]=useState(null);
  const[showApiKey,setShowApiKey]=useState(false);
  const[apiKeyInput,setApiKeyInput]=useState("");

  const nextId=useRef(500);
  const chatRef=useRef(null);

  /* ── persist ── */
  useEffect(()=>store.set("cv5-vins",vins),[vins]);
  useEffect(()=>store.set("cv5-profil",profil),[profil]);
  useEffect(()=>store.set("cv5-hist",history.slice(-300)),[history]);
  useEffect(()=>store.set("cv5-friends",friends),[friends]);
  useEffect(()=>store.set("cv5-convs",convs),[convs]);
  useEffect(()=>store.set("cv5-posts",posts),[posts]);
  useEffect(()=>store.set("cv5-wish",wishlist),[wishlist]);
  useEffect(()=>store.set("cv5-grid",caveGrid),[caveGrid]);
  useEffect(()=>{if(chatRef.current)chatRef.current.scrollTop=chatRef.current.scrollHeight;},[selConv,convs]);

  /* ── computed ── */
  const totalBtl=vins.reduce((s,v)=>s+v.quantite,0);
  const totalVal=vins.reduce((s,v)=>s+(v.prix||0)*v.quantite,0);
  const thisY=history.filter(h=>h.date?.startsWith(String(YEAR)));
  const boughtY=thisY.filter(h=>h.type==="add").reduce((s,h)=>s+h.qte,0);
  const drunkY=thisY.filter(h=>h.type==="drink").reduce((s,h)=>s+h.qte,0);
  const spentY=thisY.filter(h=>h.type==="add").reduce((s,h)=>s+(h.prix||0)*h.qte,0);
  const initiales=((profil.prenom[0]||"")+(profil.nom[0]||"")).toUpperCase()||"🍷";
  const unreadTotal=convs.reduce((s,c)=>s+(c.unread||0),0);
  const selVin=selVinId?vins.find(v=>v.id===selVinId):null;
  const curConv=convs.find(c=>c.id===selConv);

  /* ── helpers ── */
  const log=(type,vinId,nom,qte=1,prix=0)=>setHistory(h=>[...h,{date:new Date().toISOString(),type,vinId,nom,qte,prix}]);
  const addOne=(vin,e)=>{e.stopPropagation();setVins(vs=>vs.map(v=>v.id===vin.id?{...v,quantite:v.quantite+1}:v));log("add",vin.id,vin.nom,1,vin.prix);};
  const drinkOne=(id,nom)=>{setVins(vs=>vs.map(v=>v.id===id?{...v,quantite:Math.max(0,v.quantite-1)}:v));log("drink",id,nom,1);};
  const sendMsg=(text,type="text",wine=null)=>{
    if(!selConv)return;
    const msg={id:"msg"+nextId.current++,sender:"me",text,time:new Date().toLocaleTimeString("fr-FR",{hour:"2-digit",minute:"2-digit"}),type,wine};
    setConvs(cs=>cs.map(c=>c.id===selConv?{...c,messages:[...c.messages,msg],lastTime:"À l'instant",unread:0}:c));
  };
  const handleSendMsg=()=>{if(msgInput.trim()){sendMsg(msgInput.trim());setMsgInput("");}};

  /* ── AI scanner ── */
  const scanLabel=async()=>{
    if(!scanUrl.trim())return;
    if(!apiKey){setScanErr("Clé API Anthropic requise — configurez-la dans Profil > Paramètres");return;}
    setScanning(true);setScanErr("");
    try{
      const res=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":apiKey,"anthropic-version":"2023-06-01","anthropic-dangerous-direct-browser-access":"true"},
        body:JSON.stringify({model:"claude-sonnet-4-20250514",max_tokens:500,messages:[{role:"user",content:[
          {type:"image",source:{type:"url",url:scanUrl.trim()}},
          {type:"text",text:'Analyse cette étiquette de vin. Retourne UNIQUEMENT un objet JSON valide (sans markdown) avec ces champs: {"nom":string,"region":string,"appellation":string,"couleur":"Rouge"|"Blanc"|"Rosé"|"Pétillant"|"Doux","millesime":number|null,"prix":number|null}. Si pas d\'étiquette de vin visible, retourne {"erreur":"Pas d\'étiquette détectée"}.'}
        ]}]})
      });
      const data=await res.json();
      const txt=data.content?.[0]?.text||"";
      const parsed=JSON.parse(txt.replace(/```json|```/g,"").trim());
      if(parsed.erreur){setScanErr(parsed.erreur);}
      else{
        setVForm(f=>({...f,nom:parsed.nom||f.nom,region:REGIONS.includes(parsed.region)?parsed.region:(f.region||"Autre"),appellation:parsed.appellation||f.appellation,couleur:COULEURS.includes(parsed.couleur)?parsed.couleur:(f.couleur||"Rouge"),millesime:parsed.millesime||f.millesime,prix:parsed.prix||f.prix,photo:scanUrl}));
        setScanUrl("");
      }
    }catch(e){setScanErr("Erreur d'analyse. Vérifiez l'URL et votre clé API.");}
    setScanning(false);
  };

  /* ── save vin ── */
  const handleSaveVin=()=>{
    if(!vForm.nom?.trim())return;
    const v={...vForm,millesime:+vForm.millesime||YEAR,quantite:+vForm.quantite||0,prix:+vForm.prix||0,note:+vForm.note||3};
    if(editVinId){setVins(vs=>vs.map(x=>x.id===editVinId?{...v,id:editVinId}:x));}
    else{const id=nextId.current++;setVins(vs=>[{...v,id},...vs]);log("add",id,v.nom,v.quantite,v.prix);}
    setModal(null);setEditVinId(null);
  };

  /* ── add friend ── */
  const handleAddFriend=()=>{
    if(!fForm.prenom.trim())return;
    const id="f"+nextId.current++;
    setFriends(fs=>[...fs,{id,prenom:fForm.prenom,nom:fForm.nom,initiales:(fForm.prenom[0]||"")+(fForm.nom[0]||"")}]);
    setConvs(cs=>[{id:"c"+nextId.current++,type:"direct",friendId:id,name:`${fForm.prenom} ${fForm.nom}`,messages:[],lastTime:"Nouveau",unread:0},...cs]);
    setFForm({prenom:"",nom:""});setModal(null);
  };

  /* ── create group ── */
  const handleCreateGroup=()=>{
    if(!gForm.name.trim())return;
    setConvs(cs=>[{id:"c"+nextId.current++,type:"group",name:gForm.name,members:gForm.members,messages:[],lastTime:"Nouveau",unread:0},...cs]);
    setGForm({name:"",members:[]});setModal(null);
  };

  /* ── new post ── */
  const handleNewPost=()=>{
    if(!postForm.caption.trim()&&!postForm.photo)return;
    const vin=postForm.vinId?vins.find(v=>v.id===+postForm.vinId):null;
    const p={id:"p"+nextId.current++,userId:"me",userName:profil.prenom||"Moi",initiales,time:"À l'instant",photo:postForm.photo,caption:postForm.caption,vin:vin?{nom:vin.nom,millesime:vin.millesime,couleur:vin.couleur}:null,likes:0,liked:false,comments:[]};
    setPosts(ps=>[p,...ps]);setPostForm({photo:"",caption:"",vinId:""});setModal(null);
  };

  /* ── wishlist ── */
  const handleAddWish=()=>{
    if(!wForm.nom.trim())return;
    setWishlist(ws=>[{...wForm,id:"w"+nextId.current++,prixEstime:+wForm.prixEstime||0},...ws]);
    setWForm({nom:"",region:"Bordeaux",appellation:"",couleur:"Rouge",millesime:YEAR,prixEstime:"",commentaire:""});
  };
  const moveToWine=(wish)=>{
    const id=nextId.current++;
    setVins(vs=>[{id,nom:wish.nom,region:wish.region,appellation:wish.appellation,couleur:wish.couleur,millesime:wish.millesime,quantite:1,note:3,commentaire:wish.commentaire,prix:wish.prixEstime||0,photo:""},...vs]);
    setWishlist(ws=>ws.filter(w=>w.id!==wish.id));
    log("add",id,wish.nom,1,wish.prixEstime||0);
  };

  /* ── export CSV ── */
  const exportCSV=()=>{
    const h=["Nom","Région","Appellation","Couleur","Millésime","Quantité","Prix","Note","Commentaire"];
    const rows=vins.map(v=>[v.nom,v.region,v.appellation,v.couleur,v.millesime,v.quantite,v.prix,v.note,`"${v.commentaire||""}"`]);
    const csv=[h,...rows].map(r=>r.join(";")).join("\n");
    const blob=new Blob(["\uFEFF"+csv],{type:"text/csv;charset=utf-8"});
    const url=URL.createObjectURL(blob);
    const a=document.createElement("a");a.href=url;a.download=`ma-cave-${YEAR}.csv`;a.click();URL.revokeObjectURL(url);
  };

  /* ── stats data ── */
  const monthStats=MONTHS.map((_,i)=>{
    const pad=String(i+1).padStart(2,"0");const prefix=`${YEAR}-${pad}`;
    return{month:MONTHS[i],bought:history.filter(h=>h.date?.startsWith(prefix)&&h.type==="add").reduce((s,h)=>s+h.qte,0),drunk:history.filter(h=>h.date?.startsWith(prefix)&&h.type==="drink").reduce((s,h)=>s+h.qte,0)};
  });
  const maxMonth=Math.max(1,...monthStats.flatMap(m=>[m.bought,m.drunk]));
  const regionStats=REGIONS.map(r=>({region:r,val:vins.filter(v=>v.region===r).reduce((s,v)=>s+(v.prix||0)*v.quantite,0)})).filter(r=>r.val>0).sort((a,b)=>b.val-a.val);
  const maxRegion=Math.max(1,...regionStats.map(r=>r.val));

  /* ── cave grid ── */
  const ROWS=["A","B","C","D","E","F","G","H"];
  const COLS=Array.from({length:12},(_,i)=>i+1);
  const gridVin=(key)=>vins.find(v=>v.id===caveGrid[key]);

  /* ════════════════════ RENDER ════════════════════ */
  return(
    <div style={{height:"100vh",display:"flex",flexDirection:"column",background:C.bg,color:C.text,fontFamily:"'DM Sans','Segoe UI',sans-serif",overflow:"hidden"}}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@600;700&family=DM+Sans:wght@300;400;500;600&display=swap');
        *{box-sizing:border-box;margin:0;padding:0}
        ::-webkit-scrollbar{width:4px}::-webkit-scrollbar-track{background:transparent}::-webkit-scrollbar-thumb{background:${C.border2};border-radius:2px}
        input,select,textarea{background:${C.surf2};border:1.5px solid ${C.border};color:${C.text};font-family:'DM Sans',sans-serif;font-size:15px;border-radius:10px;padding:10px 14px;width:100%;outline:none;transition:border .18s,box-shadow .18s}
        input:focus,select:focus,textarea:focus{border-color:${C.copper};box-shadow:0 0 0 3px ${C.copper}20}
        select option{background:${C.surf2}}
        .btn{cursor:pointer;border:none;transition:all .18s;font-family:'DM Sans',sans-serif}
        .card{background:${C.surf};border:1.5px solid ${C.border};border-radius:14px;display:flex;overflow:hidden;cursor:pointer;transition:transform .18s,box-shadow .18s,border-color .18s}
        .card:hover{transform:translateY(-2px);box-shadow:0 8px 28px rgba(0,0,0,.4);border-color:${C.border2}}
        .overlay{position:fixed;inset:0;background:rgba(0,0,0,.75);backdrop-filter:blur(8px);z-index:300;display:flex;align-items:center;justify-content:center;padding:16px;overflow-y:auto}
        .modal{background:${C.surf};border:1.5px solid ${C.border};border-radius:20px;width:100%;max-width:500px;padding:30px;position:relative;margin:auto;max-height:90vh;overflow-y:auto}
        .modal-lg{max-width:800px}
        .xbtn{position:absolute;top:14px;right:16px;background:none;border:none;color:${C.text3};cursor:pointer;font-size:22px;line-height:1;transition:color .18s}
        .xbtn:hover{color:${C.copper}}
        .abtn{padding:11px 18px;border-radius:10px;font-weight:600;font-size:13px;cursor:pointer;transition:all .18s;border:1.5px solid;font-family:'DM Sans',sans-serif}
        .nav-tab{background:none;border:none;cursor:pointer;display:flex;flex-direction:column;align-items:center;gap:3px;padding:8px 16px;border-radius:12px;transition:all .18s;font-family:'DM Sans',sans-serif;font-size:11px;font-weight:500}
        .nav-tab:hover{background:${C.surf2}}
        .quick-add{width:32px;height:32px;border-radius:50%;background:${C.copper};color:white;border:none;font-size:20px;display:flex;align-items:center;justify-content:center;cursor:pointer;transition:transform .15s;flex-shrink:0;font-weight:300}
        .quick-add:hover{transform:scale(1.12)}
        .tag{display:inline-flex;align-items:center;gap:5px;border-radius:20px;padding:3px 10px;font-size:11px;font-weight:600}
        .fab{position:fixed;bottom:90px;right:22px;width:54px;height:54px;border-radius:50%;background:${C.copper};color:white;font-size:26px;display:flex;align-items:center;justify-content:center;box-shadow:0 4px 20px ${C.copper}55;cursor:pointer;z-index:150;border:none;transition:transform .18s}
        .fab:hover{transform:scale(1.08)}
        .stat-box{background:${C.surf2};border:1.5px solid ${C.border};border-radius:12px;padding:16px}
        .prog-track{height:4px;background:${C.surf3};border-radius:4px;overflow:hidden;margin-top:5px}
        .prog-fill{height:100%;border-radius:4px}
        .toggle-wrap{position:relative;width:44px;height:24px;cursor:pointer;flex-shrink:0}
        .toggle-bg{width:100%;height:100%;border-radius:12px;border:none;cursor:pointer;transition:background .25s;display:block}
        .toggle-dot{position:absolute;top:3px;width:18px;height:18px;border-radius:50%;background:white;transition:left .25s;box-shadow:0 1px 4px rgba(0,0,0,.3);pointer-events:none}
        .conv-item{display:flex;align-items:center;gap:12px;padding:14px 16px;cursor:pointer;border-bottom:1px solid ${C.border};transition:background .15s}
        .conv-item:hover,.conv-item.active{background:${C.surf2}}
        .conv-item.active{border-left:3px solid ${C.copper}}
        .msg-bubble{max-width:72%;padding:10px 14px;border-radius:16px;font-size:14px;line-height:1.5;word-break:break-word}
        .post-card{background:${C.surf};border:1.5px solid ${C.border};border-radius:16px;overflow:hidden;margin-bottom:14px}
        .icon-btn{background:none;border:none;cursor:pointer;display:flex;align-items:center;gap:5px;font-size:13px;padding:6px 10px;border-radius:8px;transition:background .15s;font-family:'DM Sans',sans-serif;color:${C.text3}}
        .icon-btn:hover{background:${C.surf3}}
        .grid-cell{width:32px;height:32px;border-radius:6px;border:1.5px solid ${C.border};cursor:pointer;display:flex;align-items:center;justify-content:center;font-size:10px;transition:all .15s;flex-shrink:0}
        .grid-cell:hover{border-color:${C.copper};transform:scale(1.1)}
        @keyframes fadeUp{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:translateY(0)}}
        .card,.post-card,.conv-item{animation:fadeUp .25s both}
      `}</style>

      {/* ══ HEADER ══ */}
      <div style={{background:C.surf,borderBottom:`1.5px solid ${C.border}`,padding:"10px 16px",display:"flex",alignItems:"center",justifyContent:"space-between",flexShrink:0}}>
        <div style={{display:"flex",alignItems:"center",gap:10}}>
          <div style={{width:34,height:34,borderRadius:10,background:`linear-gradient(135deg,${C.copper},${C.copper2})`,display:"flex",alignItems:"center",justifyContent:"center",fontSize:17}}>🍷</div>
          <div>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:17,fontWeight:700,color:C.copper}}>Ma Cave</div>
            <div style={{fontSize:11,color:C.text3}}>{totalBtl} btl · {vins.length} références</div>
          </div>
        </div>
        <div style={{display:"flex",alignItems:"center",gap:8}}>
          {page==="messages"&&<>
            <button className="btn abtn" onClick={()=>setModal("addFriend")} style={{background:C.surf2,borderColor:C.border,color:C.text2,fontSize:12,padding:"7px 12px"}}>+ Ami</button>
            <button className="btn abtn" onClick={()=>setModal("createGroup")} style={{background:C.surf2,borderColor:C.border,color:C.text2,fontSize:12,padding:"7px 12px"}}>+ Groupe</button>
          </>}
          <div onClick={()=>setPage("profil")} style={{width:34,height:34,borderRadius:"50%",background:`linear-gradient(135deg,${C.copper},${C.copper2})`,display:"flex",alignItems:"center",justifyContent:"center",color:C.white,fontSize:13,fontWeight:700,cursor:"pointer",fontFamily:"'Playfair Display',serif"}}>{initiales}</div>
        </div>
      </div>

      {/* ══ CONTENT ══ */}
      <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>

        {/* PAGE CAVE */}
        {page==="cave"&&(
          <div style={{flex:1,overflow:"hidden",display:"flex",flexDirection:"column"}}>
            <div style={{background:C.surf,borderBottom:`1px solid ${C.border}`,padding:"10px 14px"}}>
              <div style={{position:"relative",marginBottom:10}}>
                <span style={{position:"absolute",left:12,top:"50%",transform:"translateY(-50%)",color:C.text3,fontSize:14}}>🔍</span>
                <input placeholder="Rechercher…" value={search} onChange={e=>setSearch(e.target.value)} style={{paddingLeft:36,borderRadius:30,background:C.bg,borderColor:C.border,fontSize:14}}/>
              </div>
              <div style={{display:"flex",gap:6,overflowX:"auto"}}>
                {["Tous",...COULEURS].map(c=>(
                  <button key={c} className="btn tag" onClick={()=>setFiltre(c)} style={{background:filtre===c?C.copper:"transparent",color:filtre===c?C.white:C.text3,border:`1.5px solid ${filtre===c?C.copper:C.border}`,whiteSpace:"nowrap",cursor:"pointer"}}>
                    {c!=="Tous"&&<span style={{width:6,height:6,borderRadius:"50%",background:DOT[c],display:"inline-block"}}/>}{c}
                  </button>
                ))}
              </div>
            </div>
            <div style={{flex:1,overflowY:"auto",padding:"12px 12px 80px",display:"flex",flexDirection:"column",gap:10}}>
              {vins.filter(v=>(filtre==="Tous"||v.couleur===filtre)&&(!search||[v.nom,v.appellation,v.region].some(s=>s.toLowerCase().includes(search.toLowerCase())))).map((vin,i)=>(
                <div key={vin.id} className="card" onClick={()=>{setSelVinId(vin.id);setModal("vinDetail");}} style={{animationDelay:`${i*35}ms`}}>
                  <div style={{width:92,minWidth:92,background:`linear-gradient(170deg,${DOT[vin.couleur]}18,${C.surf2})`,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",padding:"10px 4px 14px",borderRight:`1.5px solid ${C.border}`,position:"relative",overflow:"hidden"}}>
                    {vin.photo?<img src={vin.photo} alt="" style={{position:"absolute",inset:0,width:"100%",height:"100%",objectFit:"cover",opacity:.8}} onError={e=>e.target.style.display="none"}/>:<Bottle couleur={vin.couleur} h={80}/>}
                    <div style={{position:"absolute",bottom:6,background:"rgba(16,19,28,.82)",borderRadius:20,padding:"2px 7px",fontSize:10,color:C.copperL,fontWeight:600}}>{vin.millesime}</div>
                  </div>
                  <div style={{flex:1,padding:"12px 13px",display:"flex",flexDirection:"column",gap:7,minWidth:0}}>
                    <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",gap:6}}>
                      <div style={{minWidth:0}}>
                        <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:600,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{vin.nom}</div>
                        <div style={{fontSize:12,color:C.text3,marginTop:1}}>{vin.appellation}{vin.appellation&&" · "}{vin.region}</div>
                      </div>
                      <span className="tag" style={{background:DOT[vin.couleur]+"20",border:`1px solid ${DOT[vin.couleur]}40`,color:DOT[vin.couleur],flexShrink:0}}>
                        <span style={{width:5,height:5,borderRadius:"50%",background:DOT[vin.couleur]}}/>{vin.couleur}
                      </span>
                    </div>
                    <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:6}}>
                      <div style={{display:"flex",gap:12,alignItems:"center",flexWrap:"wrap"}}>
                        <div style={{display:"flex",alignItems:"center",gap:4}}><span style={{fontSize:12}}>🍾</span><span style={{fontWeight:700,color:vin.quantite<=2?C.red:C.copper,fontSize:14,fontFamily:"'Playfair Display',serif"}}>{vin.quantite}</span><span style={{fontSize:11,color:C.text3}}>btl</span></div>
                        <Stars v={vin.note}/>
                        {vin.prix>0&&<div style={{fontSize:13,color:C.copper,fontWeight:600}}>{vin.prix} €</div>}
                      </div>
                      <button className="quick-add" onClick={e=>addOne(vin,e)} title="+1 bouteille">+</button>
                    </div>
                  </div>
                </div>
              ))}
              {vins.length===0&&<div style={{textAlign:"center",padding:"60px 0",color:C.text3}}><div style={{fontSize:44,marginBottom:12}}>🍷</div><div>Cave vide — ajoutez votre premier vin</div></div>}
            </div>
          </div>
        )}

        {/* PAGE FEED */}
        {page==="feed"&&(
          <div style={{flex:1,overflowY:"auto",padding:"14px 12px 90px",maxWidth:520,margin:"0 auto",width:"100%"}}>
            {posts.map((post,i)=>(
              <div key={post.id} className="post-card" style={{animationDelay:`${i*40}ms`}}>
                <div style={{padding:"14px 16px",display:"flex",alignItems:"center",gap:12}}>
                  <Av label={post.initiales||post.userName.slice(0,2).toUpperCase()} size={40} bg={post.userId==="me"?C.copper:C.green}/>
                  <div style={{flex:1}}><div style={{fontWeight:600,fontSize:14,color:C.text}}>{post.userName}</div><div style={{fontSize:11,color:C.text3}}>{post.time}</div></div>
                  {post.vin&&<span className="tag" style={{background:DOT[post.vin.couleur]+"20",border:`1px solid ${DOT[post.vin.couleur]}40`,color:DOT[post.vin.couleur]}}><span style={{width:5,height:5,borderRadius:"50%",background:DOT[post.vin.couleur]}}/>{post.vin.couleur}</span>}
                </div>
                {post.photo&&<div style={{width:"100%",aspectRatio:"4/3",background:C.surf2,overflow:"hidden"}}><img src={post.photo} alt="" style={{width:"100%",height:"100%",objectFit:"cover"}} onError={e=>e.target.style.display="none"}/></div>}
                {post.vin&&<div style={{margin:"0 14px",background:C.surf2,border:`1px solid ${C.border}`,borderRadius:10,padding:"10px 14px",display:"flex",alignItems:"center",gap:12}}><Bottle couleur={post.vin.couleur} h={52}/><div><div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:600,color:C.text}}>{post.vin.nom}</div><div style={{fontSize:12,color:C.text3}}>{post.vin.millesime}</div></div></div>}
                {post.caption&&<div style={{padding:"10px 16px",fontSize:14,color:C.text,lineHeight:1.55}}><span style={{fontWeight:600,color:C.text}}>{post.userName} </span>{post.caption}</div>}
                <div style={{padding:"4px 10px 10px",display:"flex",gap:4,borderTop:`1px solid ${C.border}`,marginTop:6}}>
                  <button className="btn icon-btn" onClick={()=>setPosts(ps=>ps.map(p=>p.id===post.id?{...p,likes:p.liked?p.likes-1:p.likes+1,liked:!p.liked}:p))} style={{color:post.liked?C.red:C.text3}}>{post.liked?"❤️":"🤍"} {post.likes}</button>
                  <button className="btn icon-btn">💬 {post.comments.length}</button>
                  <button className="btn icon-btn">📤</button>
                </div>
                {post.comments.length>0&&<div style={{padding:"0 16px 12px"}}>{post.comments.map((c,ci)=><div key={ci} style={{fontSize:13,color:C.text,marginBottom:3}}><span style={{fontWeight:600}}>{c.user} </span><span style={{color:C.text2}}>{c.text}</span></div>)}</div>}
              </div>
            ))}
          </div>
        )}

        {/* PAGE MESSAGES */}
        {page==="messages"&&(
          <div style={{flex:1,display:"flex",overflow:"hidden"}}>
            <div style={{width:240,minWidth:240,borderRight:`1.5px solid ${C.border}`,display:"flex",flexDirection:"column",background:C.surf,overflow:"hidden"}}>
              <div style={{padding:"10px 12px",borderBottom:`1px solid ${C.border}`}}><input placeholder="Rechercher…" style={{fontSize:13,background:C.bg,borderColor:C.border,borderRadius:8,padding:"7px 12px"}}/></div>
              <div style={{flex:1,overflowY:"auto"}}>
                {convs.map((c,i)=>{
                  const last=c.messages[c.messages.length-1];
                  return(<div key={c.id} className={`conv-item${selConv===c.id?" active":""}`} onClick={()=>{setSelConv(c.id);setConvs(cs=>cs.map(x=>x.id===c.id?{...x,unread:0}:x));}} style={{animationDelay:`${i*40}ms`}}>
                    <Av label={c.type==="group"?"👥":c.name.slice(0,2).toUpperCase()} size={40} bg={c.type==="group"?C.green:C.copper}/>
                    <div style={{flex:1,minWidth:0}}>
                      <div style={{display:"flex",justifyContent:"space-between"}}><div style={{fontWeight:600,fontSize:13,color:C.text,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{c.name}</div><div style={{fontSize:10,color:C.text3,flexShrink:0,marginLeft:4}}>{c.lastTime}</div></div>
                      <div style={{display:"flex",justifyContent:"space-between",marginTop:2}}><div style={{fontSize:12,color:C.text3,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{last?(last.type==="wine"?"🍷 Vin partagé":last.text):"Nouvelle conv."}</div>{c.unread>0&&<div style={{background:C.copper,color:C.white,borderRadius:"50%",width:17,height:17,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700,flexShrink:0}}>{c.unread}</div>}</div>
                    </div>
                  </div>);
                })}
              </div>
            </div>
            {curConv?(
              <div style={{flex:1,display:"flex",flexDirection:"column",overflow:"hidden"}}>
                <div style={{padding:"11px 18px",borderBottom:`1.5px solid ${C.border}`,display:"flex",alignItems:"center",justifyContent:"space-between",background:C.surf,flexShrink:0}}>
                  <div style={{display:"flex",alignItems:"center",gap:11}}><Av label={curConv.type==="group"?"👥":curConv.name.slice(0,2).toUpperCase()} size={36} bg={curConv.type==="group"?C.green:C.copper}/><div><div style={{fontWeight:600,fontSize:14,color:C.text}}>{curConv.name}</div><div style={{fontSize:11,color:C.text3}}>{curConv.type==="group"?"Groupe":"Ami"}</div></div></div>
                  <button className="btn abtn" onClick={()=>setModal("shareWine")} style={{background:C.surf2,borderColor:C.border,color:C.copper,fontSize:12,padding:"7px 12px"}}>🍷 Partager</button>
                </div>
                <div ref={chatRef} style={{flex:1,overflowY:"auto",padding:"14px 16px",display:"flex",flexDirection:"column",gap:10}}>
                  {curConv.messages.map(msg=>{
                    const isMe=msg.sender==="me";
                    return(<div key={msg.id} style={{display:"flex",justifyContent:isMe?"flex-end":"flex-start",gap:8,alignItems:"flex-end"}}>
                      {!isMe&&<Av label={msg.senderName?msg.senderName.slice(0,2).toUpperCase():"??"} size={26} bg={C.green}/>}
                      <div>
                        {!isMe&&msg.senderName&&<div style={{fontSize:11,color:C.copper,marginBottom:3,fontWeight:600}}>{msg.senderName}</div>}
                        {msg.type==="wine"&&msg.wine?(
                          <div style={{background:isMe?`${C.copper}22`:C.surf2,border:`1.5px solid ${isMe?C.copper:C.border}`,borderRadius:12,overflow:"hidden",width:200}}>
                            <div style={{background:`linear-gradient(135deg,${DOT[msg.wine.couleur]}22,${C.surf3})`,padding:"12px",display:"flex",gap:10,alignItems:"center",borderBottom:`1px solid ${C.border}`}}><Bottle couleur={msg.wine.couleur} h={56}/><div><div style={{fontFamily:"'Playfair Display',serif",fontSize:13,fontWeight:700,color:C.text}}>{msg.wine.nom}</div><div style={{fontSize:11,color:C.text3,marginTop:2}}>{msg.wine.millesime} · {msg.wine.region}</div><Stars v={msg.wine.note}/></div></div>
                            <div style={{padding:"8px 12px",display:"flex",justifyContent:"space-between"}}>{msg.wine.prix>0&&<span style={{fontSize:12,color:C.copper,fontWeight:600}}>{msg.wine.prix} €</span>}<span className="tag" style={{background:DOT[msg.wine.couleur]+"20",color:DOT[msg.wine.couleur],fontSize:10}}>{msg.wine.couleur}</span></div>
                          </div>
                        ):(
                          <div className="msg-bubble" style={{background:isMe?C.copper:C.surf2,color:isMe?C.white:C.text,borderRadius:isMe?"16px 16px 4px 16px":"16px 16px 16px 4px"}}>{msg.text}</div>
                        )}
                        <div style={{fontSize:10,color:C.text3,marginTop:2,textAlign:isMe?"right":"left"}}>{msg.time}</div>
                      </div>
                    </div>);
                  })}
                </div>
                <div style={{padding:"10px 14px",borderTop:`1.5px solid ${C.border}`,display:"flex",gap:10,alignItems:"center",background:C.surf,flexShrink:0}}>
                  <input placeholder="Écrire un message…" value={msgInput} onChange={e=>setMsgInput(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"&&!e.shiftKey){e.preventDefault();handleSendMsg();}}} style={{flex:1,borderRadius:30,background:C.bg,borderColor:C.border,padding:"9px 16px",fontSize:14}}/>
                  <button className="btn" onClick={handleSendMsg} style={{width:42,height:42,borderRadius:"50%",background:msgInput.trim()?C.copper:C.surf3,color:msgInput.trim()?C.white:C.text3,fontSize:17,display:"flex",alignItems:"center",justifyContent:"center",flexShrink:0,border:"none"}}>➤</button>
                </div>
              </div>
            ):(
              <div style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",justifyContent:"center",gap:14,color:C.text3}}>
                <div style={{fontSize:48}}>💬</div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,color:C.text2}}>Vos conversations</div>
                <div style={{display:"flex",gap:10,marginTop:6}}>
                  <button className="btn abtn" onClick={()=>setModal("addFriend")} style={{background:C.copper,borderColor:C.copper,color:C.white}}>+ Ami</button>
                  <button className="btn abtn" onClick={()=>setModal("createGroup")} style={{background:C.surf2,borderColor:C.border,color:C.text2}}>+ Groupe</button>
                </div>
              </div>
            )}
          </div>
        )}

        {/* PAGE PROFIL */}
        {page==="profil"&&(
          <div style={{flex:1,overflowY:"auto",padding:"16px 12px 80px"}}>
            <div style={{maxWidth:660,margin:"0 auto",display:"flex",flexDirection:"column",gap:12}}>
              <div style={{background:C.surf,border:`1.5px solid ${C.border}`,borderRadius:16,padding:"22px"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",gap:14,marginBottom:16}}>
                  <div style={{display:"flex",alignItems:"center",gap:13}}>
                    <div style={{width:58,height:58,borderRadius:"50%",background:`linear-gradient(135deg,${C.copper},${C.copper2})`,display:"flex",alignItems:"center",justifyContent:"center",color:C.white,fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700}}>{initiales}</div>
                    <div>
                      {profil.prenom||profil.nom?<div style={{fontFamily:"'Playfair Display',serif",fontSize:19,fontWeight:700,color:C.text}}>{profil.prenom} {profil.nom}</div>:<div style={{fontSize:15,color:C.text3,fontStyle:"italic"}}>Votre nom</div>}
                      {profil.email&&<div style={{fontSize:12,color:C.text3,marginTop:2}}>{profil.email}</div>}
                    </div>
                  </div>
                  <button className="btn abtn" onClick={()=>{setPForm({...profil});setPEdit(true);}} style={{background:C.surf2,borderColor:C.border,color:C.text2,fontSize:12}}>✏ Modifier</button>
                </div>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"12px 14px",background:C.bg,borderRadius:10,border:`1px solid ${C.border}`}}>
                  <div><div style={{fontSize:14,fontWeight:600,color:C.text}}>Cave {profil.public?"publique 🌐":"privée 🔒"}</div><div style={{fontSize:12,color:C.text3,marginTop:1}}>{profil.public?"Visible par vos amis":"Seul vous pouvez voir"}</div></div>
                  <div className="toggle-wrap" onClick={()=>setProfil(p=>({...p,public:!p.public}))}><div className="toggle-bg" style={{background:profil.public?C.green:C.border2}}/><div className="toggle-dot" style={{left:profil.public?23:3}}/></div>
                </div>
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[
                  {icon:"📊",label:"Statistiques",sub:"Graphiques & bilans",action:()=>setModal("stats"),color:C.copper},
                  {icon:"🗓",label:"Carte de cave",sub:"Gérer les emplacements",action:()=>setModal("caveMap"),color:C.green},
                  {icon:"⭐",label:"Souhaits",sub:`${wishlist.length} vin${wishlist.length>1?"s":""}`,action:()=>setModal("wishlist"),color:"#8A6ACA"},
                  {icon:"📤",label:"Exporter CSV",sub:"Télécharger la cave",action:exportCSV,color:C.text2},
                  {icon:"🔑",label:"Clé API IA",sub:apiKey?"Configurée ✓":"Non configurée",action:()=>{setApiKeyInput(apiKey);setShowApiKey(true);},color:apiKey?C.green:C.red},
                ].map(b=>(
                  <button key={b.label} className="btn" onClick={b.action} style={{background:C.surf,border:`1.5px solid ${C.border}`,borderRadius:13,padding:"16px",textAlign:"left",cursor:"pointer",transition:"all .18s",display:"flex",flexDirection:"column",gap:5}}>
                    <span style={{fontSize:24}}>{b.icon}</span>
                    <div style={{fontSize:13,fontWeight:600,color:b.color}}>{b.label}</div>
                    <div style={{fontSize:11,color:C.text3}}>{b.sub}</div>
                  </button>
                ))}
              </div>

              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                {[{icon:"🍾",val:totalBtl,label:"En cave"},{icon:"📋",val:vins.length,label:"Références"},{icon:"💶",val:totalVal>0?`${totalVal.toLocaleString()} €`:"—",label:"Valeur"},{icon:"📅",val:`${boughtY}↑ ${drunkY}↓`,label:String(YEAR)}].map(s=>(
                  <div key={s.label} className="stat-box"><div style={{fontSize:22,marginBottom:6}}>{s.icon}</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:C.copper}}>{s.val}</div><div style={{fontSize:11,color:C.text3,marginTop:2}}>{s.label}</div></div>
                ))}
              </div>

              <div style={{background:C.surf,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"18px 20px"}}>
                <div style={{display:"flex",alignItems:"center",justifyContent:"space-between",marginBottom:12}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:C.text}}>👥 Amis ({friends.length})</div>
                  <button className="btn abtn" onClick={()=>setModal("addFriend")} style={{background:C.copper,borderColor:C.copper,color:C.white,fontSize:12,padding:"6px 12px"}}>+ Ajouter</button>
                </div>
                {friends.map(f=>(
                  <div key={f.id} style={{display:"flex",alignItems:"center",gap:11,padding:"9px 0",borderBottom:`1px solid ${C.border}`}}>
                    <Av label={f.initiales.toUpperCase()} size={36} bg={C.green}/>
                    <div style={{flex:1}}><div style={{fontSize:14,fontWeight:600,color:C.text}}>{f.prenom} {f.nom}</div></div>
                    <button className="btn" onClick={()=>{const c=convs.find(x=>x.friendId===f.id);if(c){setPage("messages");setSelConv(c.id);}}} style={{background:C.surf2,border:`1px solid ${C.border}`,borderRadius:8,padding:"5px 10px",color:C.text2,fontSize:12,cursor:"pointer"}}>💬</button>
                  </div>
                ))}
              </div>

              {history.length>0&&(
                <div style={{background:C.surf,border:`1.5px solid ${C.border}`,borderRadius:14,padding:"18px 20px"}}>
                  <div style={{fontFamily:"'Playfair Display',serif",fontSize:15,fontWeight:700,color:C.text,marginBottom:12}}>📖 Historique</div>
                  {[...history].reverse().slice(0,6).map((h,i)=>(
                    <div key={i} style={{display:"flex",alignItems:"center",gap:10,padding:"7px 0",borderBottom:i<5?`1px solid ${C.border}`:"none"}}>
                      <span style={{fontSize:16}}>{h.type==="add"?"📥":"🍷"}</span>
                      <div style={{flex:1}}><div style={{fontSize:13,color:C.text}}>{h.nom}</div><div style={{fontSize:11,color:C.text3}}>{new Date(h.date).toLocaleDateString("fr-FR",{day:"numeric",month:"long"})}</div></div>
                      <div style={{fontSize:13,fontWeight:600,color:h.type==="add"?C.green:C.red}}>{h.type==="add"?"+":"-"}{h.qte}</div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* ══ BOTTOM NAV ══ */}
      <div style={{background:C.surf,borderTop:`1.5px solid ${C.border}`,display:"flex",justifyContent:"space-around",padding:"5px 0 8px",flexShrink:0}}>
        {[{id:"cave",icon:"🍾",label:"Cave"},{id:"feed",icon:"📸",label:"Feed"},{id:"messages",icon:"💬",label:"Messages",badge:unreadTotal},{id:"profil",icon:"👤",label:"Profil"}].map(t=>(
          <button key={t.id} className="nav-tab" onClick={()=>setPage(t.id)} style={{color:page===t.id?C.copper:C.text3,position:"relative"}}>
            <span style={{fontSize:21}}>{t.icon}</span>
            <span style={{fontSize:10,fontWeight:page===t.id?600:400}}>{t.label}</span>
            {t.badge>0&&<div style={{position:"absolute",top:5,right:12,background:C.red,color:C.white,borderRadius:"50%",width:15,height:15,display:"flex",alignItems:"center",justifyContent:"center",fontSize:9,fontWeight:700}}>{t.badge}</div>}
          </button>
        ))}
      </div>

      {page==="cave"&&<button className="fab btn" onClick={()=>{setVForm({nom:"",region:"Bordeaux",appellation:"",couleur:"Rouge",millesime:YEAR,quantite:1,note:3,commentaire:"",prix:"",photo:""});setEditVinId(null);setScanUrl("");setScanErr("");setModal("vinForm");}}>+</button>}
      {page==="feed"&&<button className="fab btn" onClick={()=>{setPostForm({photo:"",caption:"",vinId:""});setModal("newPost");}}>+</button>}

      {/* ══════ MODALS ══════ */}

      {/* Détail vin */}
      {modal==="vinDetail"&&selVin&&(
        <div className="overlay" onClick={()=>{setModal(null);setSelVinId(null);}}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>{setModal(null);setSelVinId(null);}}>✕</button>
            <div style={{display:"flex",gap:14,marginBottom:18}}>
              <div style={{background:`${DOT[selVin.couleur]}15`,borderRadius:12,padding:"12px 8px",display:"flex",alignItems:"center",justifyContent:"center",minWidth:74}}><Bottle couleur={selVin.couleur} h={96}/></div>
              <div style={{flex:1,paddingTop:4}}>
                <span className="tag" style={{background:`${DOT[selVin.couleur]}20`,border:`1px solid ${DOT[selVin.couleur]}40`,color:DOT[selVin.couleur],display:"inline-flex",marginBottom:8}}><span style={{width:5,height:5,borderRadius:"50%",background:DOT[selVin.couleur]}}/>{selVin.couleur}</span>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:19,fontWeight:700,color:C.text,marginBottom:3}}>{selVin.nom}</div>
                <div style={{fontSize:13,color:C.text3,marginBottom:8}}>{selVin.appellation} · {selVin.region}</div>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:30,color:C.border2,fontWeight:700}}>{selVin.millesime}</div>
              </div>
            </div>
            <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:9,marginBottom:13}}>
              {[["🍾 Stock",<span style={{color:selVin.quantite<=2?C.red:C.copper}}>{selVin.quantite} bouteilles</span>],["⭐ Note",<Stars v={selVin.note}/>],selVin.prix?["💶 Prix",`${selVin.prix} €`]:null,selVin.prix?["💎 Valeur",`${(selVin.prix*selVin.quantite).toLocaleString()} €`]:null].filter(Boolean).map(([l,v])=>(
                <div key={l} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,padding:"9px 12px"}}><div style={{fontSize:11,color:C.text3,marginBottom:4}}>{l}</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:14,color:C.text,fontWeight:600}}>{v}</div></div>
              ))}
            </div>
            {selVin.commentaire&&<div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:8,padding:"10px 13px",marginBottom:12,fontStyle:"italic",color:C.text2,fontSize:14,lineHeight:1.6}}>« {selVin.commentaire} »</div>}
            <div style={{display:"flex",gap:8,marginBottom:8}}>
              <button className="btn abtn" onClick={()=>drinkOne(selVin.id,selVin.nom)} style={{flex:1,background:C.bg,borderColor:C.border,color:C.red,fontSize:12}}>🍷 Une bue</button>
              <button className="btn abtn" onClick={()=>{setVins(vs=>vs.map(v=>v.id===selVin.id?{...v,quantite:v.quantite+1}:v));log("add",selVin.id,selVin.nom,1,selVin.prix);}} style={{flex:1,background:C.bg,borderColor:C.border,color:C.green,fontSize:12}}>📥 + une</button>
            </div>
            <div style={{display:"flex",gap:8}}>
              <button className="btn abtn" onClick={()=>{setVForm({...selVin});setEditVinId(selVin.id);setScanUrl("");setScanErr("");setModal("vinForm");}} style={{flex:1,background:C.copper,borderColor:C.copper,color:C.white,fontSize:12}}>✏ Modifier</button>
              <button className="btn abtn" onClick={()=>{setVins(vs=>vs.filter(v=>v.id!==selVin.id));setModal(null);setSelVinId(null);}} style={{flex:1,background:C.bg,borderColor:"#503030",color:C.red,fontSize:12}}>🗑 Retirer</button>
            </div>
          </div>
        </div>
      )}

      {/* Formulaire vin */}
      {modal==="vinForm"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:4}}>{editVinId?"Modifier":"Nouveau vin"}</div>
            <div style={{background:`${C.copper}12`,border:`1.5px solid ${C.copper}44`,borderRadius:12,padding:"13px 14px",marginBottom:16,marginTop:12}}>
              <div style={{fontSize:13,fontWeight:600,color:C.copper,marginBottom:8}}>🔍 Scanner une étiquette avec l'IA</div>
              <div style={{display:"flex",gap:8}}>
                <input placeholder="Coller l'URL d'une photo d'étiquette…" value={scanUrl} onChange={e=>{setScanUrl(e.target.value);setScanErr("");}} style={{flex:1,fontSize:13,padding:"8px 12px"}}/>
                <button className="btn abtn" onClick={scanLabel} disabled={scanning||!scanUrl.trim()} style={{background:scanning?C.surf3:C.copper,borderColor:scanning?C.border:C.copper,color:scanning?C.text3:C.white,fontSize:12,padding:"8px 12px",whiteSpace:"nowrap"}}>{scanning?"⏳…":"Analyser"}</button>
              </div>
              {scanErr&&<div style={{fontSize:12,color:C.red,marginTop:6}}>⚠ {scanErr}</div>}
              {!scanErr&&!scanning&&<div style={{fontSize:11,color:C.text3,marginTop:5}}>{apiKey?"L'IA remplira automatiquement le formulaire":"⚠ Configurez votre clé API Anthropic dans Profil"}</div>}
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:11}}>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Nom *</label><input placeholder="Château Pétrus…" value={vForm.nom||""} onChange={e=>setVForm(f=>({...f,nom:e.target.value}))}/></div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Couleur</label><select value={vForm.couleur||"Rouge"} onChange={e=>setVForm(f=>({...f,couleur:e.target.value}))}>{COULEURS.map(c=><option key={c}>{c}</option>)}</select></div>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Région</label><select value={vForm.region||"Bordeaux"} onChange={e=>setVForm(f=>({...f,region:e.target.value}))}>{REGIONS.map(r=><option key={r}>{r}</option>)}</select></div>
              </div>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Appellation</label><input placeholder="Pomerol…" value={vForm.appellation||""} onChange={e=>setVForm(f=>({...f,appellation:e.target.value}))}/></div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:10}}>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Millésime</label><input type="number" min="1900" max="2030" value={vForm.millesime||""} onChange={e=>setVForm(f=>({...f,millesime:e.target.value}))}/></div>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Quantité</label><input type="number" min="0" value={vForm.quantite||""} onChange={e=>setVForm(f=>({...f,quantite:e.target.value}))}/></div>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Prix €</label><input type="number" min="0" placeholder="—" value={vForm.prix||""} onChange={e=>setVForm(f=>({...f,prix:e.target.value}))}/></div>
              </div>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:7}}>Note</label><Stars v={vForm.note||3} onChange={n=>setVForm(f=>({...f,note:n}))}/></div>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>URL photo</label><input placeholder="https://…" value={vForm.photo||""} onChange={e=>setVForm(f=>({...f,photo:e.target.value}))}/></div>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Notes dégustation</label><textarea rows={2} value={vForm.commentaire||""} onChange={e=>setVForm(f=>({...f,commentaire:e.target.value}))} style={{resize:"vertical"}}/></div>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <button className="btn abtn" onClick={()=>setModal(null)} style={{background:"transparent",borderColor:C.border,color:C.text3}}>Annuler</button>
                <button className="btn abtn" onClick={handleSaveVin} style={{background:vForm.nom?.trim()?C.copper:C.surf3,borderColor:vForm.nom?.trim()?C.copper:C.border,color:vForm.nom?.trim()?C.white:C.text3,flex:2}}>{editVinId?"Enregistrer":"Ajouter"}</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Stats */}
      {modal==="stats"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal modal-lg" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:C.text,marginBottom:20}}>📊 Statistiques</div>
            <div style={{display:"grid",gridTemplateColumns:"repeat(3,1fr)",gap:10,marginBottom:22}}>
              {[{label:"Achetées "+YEAR,val:boughtY,color:C.green,icon:"📥"},{label:"Bues "+YEAR,val:drunkY,color:C.red,icon:"🍷"},{label:"Dépensé "+YEAR,val:spentY>0?`${spentY.toLocaleString()} €`:"—",color:C.copper,icon:"💶"}].map(s=>(
                <div key={s.label} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"14px",textAlign:"center"}}><div style={{fontSize:22,marginBottom:6}}>{s.icon}</div><div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:s.color}}>{s.val}</div><div style={{fontSize:11,color:C.text3,marginTop:2}}>{s.label}</div></div>
              ))}
            </div>
            <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:12,padding:"16px",marginBottom:14}}>
              <div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:700,color:C.text,marginBottom:12}}>Évolution mensuelle {YEAR}</div>
              <div style={{display:"flex",alignItems:"flex-end",gap:4,height:100}}>
                {monthStats.map((m,i)=>(
                  <div key={i} style={{flex:1,display:"flex",flexDirection:"column",alignItems:"center",gap:2}}>
                    <div style={{width:"100%",display:"flex",gap:1,alignItems:"flex-end",height:80}}>
                      <div style={{flex:1,background:C.green,borderRadius:"3px 3px 0 0",height:`${(m.bought/maxMonth)*80}px`,minHeight:m.bought>0?4:0}}/>
                      <div style={{flex:1,background:C.red,borderRadius:"3px 3px 0 0",height:`${(m.drunk/maxMonth)*80}px`,minHeight:m.drunk>0?4:0}}/>
                    </div>
                    <div style={{fontSize:9,color:C.text3}}>{m.month}</div>
                  </div>
                ))}
              </div>
              <div style={{display:"flex",gap:16,marginTop:8}}>
                <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:10,height:10,borderRadius:2,background:C.green}}/><span style={{fontSize:11,color:C.text3}}>Achetées</span></div>
                <div style={{display:"flex",alignItems:"center",gap:6}}><div style={{width:10,height:10,borderRadius:2,background:C.red}}/><span style={{fontSize:11,color:C.text3}}>Bues</span></div>
              </div>
            </div>
            {regionStats.length>0&&(
              <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:12,padding:"16px"}}>
                <div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:700,color:C.text,marginBottom:12}}>Valeur par région</div>
                {regionStats.map((r,i)=>(<div key={r.region} style={{marginBottom:10}}>
                  <div style={{display:"flex",justifyContent:"space-between",marginBottom:4}}><span style={{fontSize:13,color:C.text}}>{r.region}</span><span style={{fontSize:13,color:C.copper,fontWeight:600}}>{r.val.toLocaleString()} €</span></div>
                  <div className="prog-track"><div className="prog-fill" style={{width:`${(r.val/maxRegion)*100}%`,background:`hsl(${30+i*20},70%,55%)`}}/></div>
                </div>))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Carte de cave */}
      {modal==="caveMap"&&(
        <div className="overlay" onClick={()=>{setModal(null);setGridSel(null);}}>
          <div className="modal modal-lg" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>{setModal(null);setGridSel(null);}}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:C.text,marginBottom:6}}>🗓 Carte de la cave</div>
            <div style={{fontSize:13,color:C.text3,marginBottom:14}}>Cliquez sur une case pour y placer une bouteille</div>
            <div style={{display:"flex",gap:10,flexWrap:"wrap",marginBottom:12}}>
              {COULEURS.map(c=>(<div key={c} style={{display:"flex",alignItems:"center",gap:5}}><div style={{width:10,height:10,borderRadius:2,background:DOT[c]}}/><span style={{fontSize:11,color:C.text3}}>{c}</span></div>))}
            </div>
            <div style={{overflowX:"auto"}}>
              <div style={{display:"flex",flexDirection:"column",gap:4,minWidth:"fit-content"}}>
                {ROWS.map(row=>(
                  <div key={row} style={{display:"flex",gap:4,alignItems:"center"}}>
                    <div style={{width:16,fontSize:11,color:C.text3,fontWeight:600,textAlign:"center",flexShrink:0}}>{row}</div>
                    {COLS.map(col=>{
                      const key=`${row}-${col}`;const vin=gridVin(key);const isSel=gridSel===key;
                      return(<div key={key} className="grid-cell" style={{background:vin?DOT[vin.couleur]+"40":C.surf3,borderColor:isSel?C.copper:vin?DOT[vin.couleur]:C.border}} title={vin?`${vin.nom} ${vin.millesime}`:"Vide"}
                        onClick={()=>{if(gridSel===key){setGridSel(null);}else if(vin){if(window.confirm(`Retirer "${vin.nom}" de ${key} ?`)){setCaveGrid(g=>{const ng={...g};delete ng[key];return ng;});}}else{setGridSel(key);}}}>
                        {vin&&<div style={{width:8,height:8,borderRadius:"50%",background:DOT[vin.couleur]}}/>}
                      </div>);
                    })}
                  </div>
                ))}
                <div style={{display:"flex",gap:4,marginTop:2,paddingLeft:20}}>{COLS.map(n=><div key={n} style={{width:32,textAlign:"center",fontSize:10,color:C.text3,flexShrink:0}}>{n}</div>)}</div>
              </div>
            </div>
            {gridSel&&(
              <div style={{marginTop:14,background:C.bg,border:`1.5px solid ${C.copper}`,borderRadius:12,padding:"14px"}}>
                <div style={{fontSize:13,fontWeight:600,color:C.copper,marginBottom:10}}>Placer un vin en {gridSel}</div>
                <div style={{display:"flex",flexDirection:"column",gap:6,maxHeight:160,overflowY:"auto"}}>
                  {vins.map(vin=>(<div key={vin.id} onClick={()=>{setCaveGrid(g=>({...g,[gridSel]:vin.id}));setGridSel(null);}} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 10px",background:C.surf,borderRadius:8,cursor:"pointer",border:`1px solid ${C.border}`}}>
                    <div style={{width:8,height:8,borderRadius:"50%",background:DOT[vin.couleur],flexShrink:0}}/><div style={{fontSize:13,color:C.text,flex:1}}>{vin.nom}</div><div style={{fontSize:11,color:C.text3}}>{vin.millesime}</div>
                  </div>))}
                </div>
              </div>
            )}
            <div style={{marginTop:12,fontSize:12,color:C.text3}}>{Object.keys(caveGrid).length} / {ROWS.length*COLS.length} emplacements utilisés</div>
          </div>
        </div>
      )}

      {/* Wishlist */}
      {modal==="wishlist"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:20,fontWeight:700,color:C.text,marginBottom:16}}>⭐ Liste de souhaits</div>
            <div style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:12,padding:"14px",marginBottom:14}}>
              <div style={{fontSize:13,fontWeight:600,color:C.text2,marginBottom:10}}>+ Ajouter</div>
              <div style={{display:"flex",flexDirection:"column",gap:9}}>
                <input placeholder="Nom du vin" value={wForm.nom} onChange={e=>setWForm(f=>({...f,nom:e.target.value}))} style={{fontSize:14}}/>
                <div style={{display:"grid",gridTemplateColumns:"1fr 1fr 1fr",gap:8}}>
                  <select value={wForm.couleur} onChange={e=>setWForm(f=>({...f,couleur:e.target.value}))} style={{fontSize:13}}>{COULEURS.map(c=><option key={c}>{c}</option>)}</select>
                  <input type="number" placeholder="Millésime" value={wForm.millesime||""} onChange={e=>setWForm(f=>({...f,millesime:e.target.value}))} style={{fontSize:13}}/>
                  <input type="number" placeholder="Prix €" value={wForm.prixEstime||""} onChange={e=>setWForm(f=>({...f,prixEstime:e.target.value}))} style={{fontSize:13}}/>
                </div>
                <button className="btn abtn" onClick={handleAddWish} style={{background:wForm.nom.trim()?"#8A6ACA":C.surf3,borderColor:wForm.nom.trim()?"#8A6ACA":C.border,color:wForm.nom.trim()?C.white:C.text3}}>Ajouter</button>
              </div>
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:9}}>
              {wishlist.map(w=>(<div key={w.id} style={{background:C.bg,border:`1px solid ${C.border}`,borderRadius:10,padding:"12px 14px"}}>
                <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start"}}>
                  <div><div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:600,color:C.text}}>{w.nom}</div><div style={{fontSize:12,color:C.text3,marginTop:2}}>{w.millesime} · {w.couleur}{w.prixEstime?` · ~${w.prixEstime} €`:""}</div></div>
                  <div style={{display:"flex",gap:6}}>
                    <button className="btn" onClick={()=>moveToWine(w)} style={{background:C.green,color:C.white,border:"none",borderRadius:7,padding:"5px 9px",fontSize:12}}>📥</button>
                    <button className="btn" onClick={()=>setWishlist(ws=>ws.filter(x=>x.id!==w.id))} style={{background:C.bg,color:C.red,border:`1px solid ${C.border}`,borderRadius:7,padding:"5px 9px",fontSize:12}}>✕</button>
                  </div>
                </div>
              </div>))}
              {wishlist.length===0&&<div style={{textAlign:"center",padding:"24px",color:C.text3,fontSize:13}}>Liste vide</div>}
            </div>
          </div>
        </div>
      )}

      {/* Nouveau post */}
      {modal==="newPost"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:16}}>📸 Nouvelle publication</div>
            <div style={{display:"flex",flexDirection:"column",gap:12}}>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>URL de la photo</label><input placeholder="https://…" value={postForm.photo} onChange={e=>setPostForm(f=>({...f,photo:e.target.value}))}/></div>
              {postForm.photo&&<div style={{borderRadius:10,overflow:"hidden",maxHeight:180}}><img src={postForm.photo} alt="" style={{width:"100%",objectFit:"cover",maxHeight:180}} onError={e=>e.target.style.display="none"}/></div>}
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Vin associé</label><select value={postForm.vinId} onChange={e=>setPostForm(f=>({...f,vinId:e.target.value}))}><option value="">— Aucun —</option>{vins.map(v=><option key={v.id} value={v.id}>{v.nom} {v.millesime}</option>)}</select></div>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Légende *</label><textarea rows={3} placeholder="Décrivez ce vin…" value={postForm.caption} onChange={e=>setPostForm(f=>({...f,caption:e.target.value}))} style={{resize:"vertical"}}/></div>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <button className="btn abtn" onClick={()=>setModal(null)} style={{background:"transparent",borderColor:C.border,color:C.text3}}>Annuler</button>
                <button className="btn abtn" onClick={handleNewPost} style={{background:(postForm.caption.trim()||postForm.photo)?C.copper:C.surf3,borderColor:(postForm.caption.trim()||postForm.photo)?C.copper:C.border,color:(postForm.caption.trim()||postForm.photo)?C.white:C.text3,flex:2}}>Publier</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Partager vin */}
      {modal==="shareWine"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:16}}>🍷 Partager un vin</div>
            <div style={{display:"flex",flexDirection:"column",gap:9}}>
              {vins.map(vin=>(<div key={vin.id} onClick={()=>{sendMsg("","wine",vin);setModal(null);}} style={{display:"flex",alignItems:"center",gap:12,padding:"11px 13px",background:C.bg,border:`1.5px solid ${C.border}`,borderRadius:10,cursor:"pointer",transition:"border-color .15s"}} onMouseEnter={e=>e.currentTarget.style.borderColor=C.copper} onMouseLeave={e=>e.currentTarget.style.borderColor=C.border}>
                <Bottle couleur={vin.couleur} h={46}/><div style={{flex:1}}><div style={{fontFamily:"'Playfair Display',serif",fontSize:14,fontWeight:600,color:C.text}}>{vin.nom}</div><div style={{fontSize:12,color:C.text3}}>{vin.millesime} · {vin.region}</div></div><Stars v={vin.note}/>
              </div>))}
            </div>
          </div>
        </div>
      )}

      {/* Add friend */}
      {modal==="addFriend"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:16}}>👤 Ajouter un ami</div>
            <div style={{display:"flex",flexDirection:"column",gap:11}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Prénom *</label><input placeholder="Jean" value={fForm.prenom} onChange={e=>setFForm(f=>({...f,prenom:e.target.value}))}/></div>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Nom</label><input placeholder="Dupont" value={fForm.nom} onChange={e=>setFForm(f=>({...f,nom:e.target.value}))}/></div>
              </div>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <button className="btn abtn" onClick={()=>setModal(null)} style={{background:"transparent",borderColor:C.border,color:C.text3}}>Annuler</button>
                <button className="btn abtn" onClick={handleAddFriend} style={{background:fForm.prenom.trim()?C.copper:C.surf3,borderColor:fForm.prenom.trim()?C.copper:C.border,color:fForm.prenom.trim()?C.white:C.text3,flex:2}}>Ajouter</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Create group */}
      {modal==="createGroup"&&(
        <div className="overlay" onClick={()=>setModal(null)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setModal(null)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:16}}>👥 Créer un groupe</div>
            <div style={{display:"flex",flexDirection:"column",gap:11}}>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Nom du groupe *</label><input placeholder="Les Amis du Vin 🍷" value={gForm.name} onChange={e=>setGForm(f=>({...f,name:e.target.value}))}/></div>
              <div>
                <label style={{fontSize:12,color:C.text3,display:"block",marginBottom:8}}>Membres</label>
                {friends.map(f=>(<div key={f.id} style={{display:"flex",alignItems:"center",gap:10,padding:"8px 0",borderBottom:`1px solid ${C.border}`}}>
                  <Av label={f.initiales.toUpperCase()} size={32} bg={C.green}/><div style={{flex:1,fontSize:13,color:C.text}}>{f.prenom} {f.nom}</div>
                  <div onClick={()=>setGForm(g=>({...g,members:g.members.includes(f.id)?g.members.filter(m=>m!==f.id):[...g.members,f.id]}))} style={{width:20,height:20,borderRadius:5,border:`2px solid ${gForm.members.includes(f.id)?C.copper:C.border2}`,background:gForm.members.includes(f.id)?C.copper:"transparent",cursor:"pointer",display:"flex",alignItems:"center",justifyContent:"center",color:C.white,fontSize:12}}>{gForm.members.includes(f.id)?"✓":""}</div>
                </div>))}
              </div>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <button className="btn abtn" onClick={()=>setModal(null)} style={{background:"transparent",borderColor:C.border,color:C.text3}}>Annuler</button>
                <button className="btn abtn" onClick={handleCreateGroup} style={{background:gForm.name.trim()?C.green:C.surf3,borderColor:gForm.name.trim()?C.green:C.border,color:gForm.name.trim()?C.white:C.text3,flex:2}}>Créer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Clé API */}
      {showApiKey&&(
        <div className="overlay" onClick={()=>setShowApiKey(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setShowApiKey(false)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:6}}>🔑 Clé API Anthropic</div>
            <div style={{fontSize:13,color:C.text3,marginBottom:16}}>Nécessaire pour le scanner d'étiquette IA. Votre clé est stockée uniquement sur votre appareil.</div>
            <div style={{background:`${C.copper}12`,border:`1px solid ${C.copper}44`,borderRadius:10,padding:"12px 14px",marginBottom:16,fontSize:13,color:C.text2}}>
              <strong style={{color:C.copper}}>Où trouver votre clé ?</strong><br/>Allez sur <strong>console.anthropic.com</strong> → API Keys → Create Key
            </div>
            <div style={{display:"flex",flexDirection:"column",gap:11}}>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Clé API (sk-ant-...)</label><input type="password" placeholder="sk-ant-api03-…" value={apiKeyInput} onChange={e=>setApiKeyInput(e.target.value)}/></div>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                {apiKey&&<button className="btn abtn" onClick={()=>{setApiKey("");store.set("cv5-apikey","");setShowApiKey(false);}} style={{background:"transparent",borderColor:"#503030",color:C.red,fontSize:12}}>Supprimer</button>}
                <button className="btn abtn" onClick={()=>setShowApiKey(false)} style={{background:"transparent",borderColor:C.border,color:C.text3}}>Annuler</button>
                <button className="btn abtn" onClick={()=>{setApiKey(apiKeyInput);store.set("cv5-apikey",apiKeyInput);setShowApiKey(false);}} style={{background:apiKeyInput.trim()?C.copper:C.surf3,borderColor:apiKeyInput.trim()?C.copper:C.border,color:apiKeyInput.trim()?C.white:C.text3,flex:2}}>Enregistrer</button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Edit profil */}
      {pEdit&&(
        <div className="overlay" onClick={()=>setPEdit(false)}>
          <div className="modal" onClick={e=>e.stopPropagation()}>
            <button className="xbtn" onClick={()=>setPEdit(false)}>✕</button>
            <div style={{fontFamily:"'Playfair Display',serif",fontSize:18,fontWeight:700,color:C.text,marginBottom:18}}>Mon profil</div>
            <div style={{display:"flex",flexDirection:"column",gap:11}}>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Prénom</label><input placeholder="Jean" value={pForm.prenom||""} onChange={e=>setPForm(f=>({...f,prenom:e.target.value}))}/></div>
                <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Nom</label><input placeholder="Dupont" value={pForm.nom||""} onChange={e=>setPForm(f=>({...f,nom:e.target.value}))}/></div>
              </div>
              <div><label style={{fontSize:12,color:C.text3,display:"block",marginBottom:5}}>Email</label><input type="email" placeholder="jean@mail.fr" value={pForm.email||""} onChange={e=>setPForm(f=>({...f,email:e.target.value}))}/></div>
              <div style={{display:"flex",gap:10,marginTop:4}}>
                <button className="btn abtn" onClick={()=>setPEdit(false)} style={{background:"transparent",borderColor:C.border,color:C.text3}}>Annuler</button>
                <button className="btn abtn" onClick={()=>{setProfil(p=>({...p,...pForm}));setPEdit(false);}} style={{background:C.copper,borderColor:C.copper,color:C.white,flex:2}}>Enregistrer</button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
