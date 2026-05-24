import { useState, useEffect, useRef } from "react";

const MOVILES_INIT = [
  { id: 7,  nombre: "Móvil 7",  numero: "M-07", tipo: "Rescate",            estado: "disponible", inventario: [] },
  { id: 2,  nombre: "Móvil 2",  numero: "M-02", tipo: "Puntero de Incendio",estado: "disponible", inventario: [] },
  { id: 10, nombre: "Móvil 10", numero: "M-10", tipo: "Puntero de Incendio",estado: "disponible", inventario: [] },
  { id: 8,  nombre: "Móvil 8",  numero: "M-08", tipo: "Apoyo Hídrico",      estado: "disponible", inventario: [] },
  { id: 13, nombre: "Móvil 13", numero: "M-13", tipo: "Incendio Forestal",  estado: "disponible", inventario: [] },
];

const PERSONAL_INIT = [
  { id: 1, nombre: "Rodríguez, Carlos",  categoria: "Sargento",   disponible: true },
  { id: 2, nombre: "Méndez, Lucía",      categoria: "Cabo 1°",    disponible: true },
  { id: 3, nombre: "Fernández, Pablo",   categoria: "Bombero",    disponible: true },
  { id: 4, nombre: "Torres, Sofía",      categoria: "Bombero",    disponible: false },
  { id: 5, nombre: "García, Marcos",     categoria: "Suboficial", disponible: true },
  { id: 6, nombre: "López, Valentina",   categoria: "Bombero",    disponible: true },
  { id: 7, nombre: "Ruiz, Diego",        categoria: "Cabo",       disponible: true },
  { id: 8, nombre: "Álvarez, Natalia",   categoria: "Bombero",    disponible: false },
];

const CATEGORIAS = [
  "Comandante General","Comandante Mayor","Comandante","Sub-Comandante",
  "Oficial Principal","Oficial Inspector","Oficial Ayudante",
  "Suboficial Mayor","Suboficial Principal","Sargento 1°",
  "Sargento","Cabo 1°","Cabo","Bombero","Aspirante"
];

const TIPOS_SERVICIO = [
  "Incendio en Estructural","Incendio en Automotor","Incendio en Basura/Maleza",
  "Incendio en Industria","Incendio en Cables",
  "Materiales Peligrosos Incendio","Materiales Peligrosos Accidente","Materiales Peligrosos Liberación",
  "Rescate de Persona","Rescate Animal",
  "Accidente","Accidente con Heridos","A13/1 de Auto",
  "Accidente con Heridos de Auto","Accidente con Heridos de Micro",
  "Accidente con Heridos de Camión","Accidente con Heridos de Moto",
  "Rescate de Cuerpo","Rescate de Persona en Ascensor","Rescate de Persona en Casa","Rescate de Persona en Cauce",
  "Evacuación","Prevención","Otro",
];

// M-43 predefinidos
const M43_OPCIONES = [
  "Agua","Ambulancia","Móvil de Mat. Peligrosos","Eco-Gas","Combustible motosierra",
  "Segunda dotación","Grupo de rescate","Personal policial","Defensa Civil","Policía","Otro apoyo",
];

const ESTADO_CONFIG = {
  disponible:     { label:"Disponible",     color:"#00e676", bg:"#003300" },
  guardia:        { label:"En Guardia",     color:"#ffeb3b", bg:"#332900" },
  despachado:     { label:"Despachado",     color:"#ff9800", bg:"#331a00" },
  emergencia:     { label:"En Emergencia",  color:"#f44336", bg:"#330000" },
  regresando:     { label:"Regresando",     color:"#2196f3", bg:"#001533" },
  fuera_servicio: { label:"Fuera Servicio", color:"#757575", bg:"#1a1a1a" },
};

let incCounter = 1001;
const now = () => new Date().toLocaleTimeString("es-AR",{hour:"2-digit",minute:"2-digit",second:"2-digit"});
const nowFull = () => new Date().toLocaleString("es-AR",{day:"2-digit",month:"2-digit",year:"numeric",hour:"2-digit",minute:"2-digit"});
const todayStr = () => new Date().toLocaleDateString("es-AR",{weekday:"long",day:"2-digit",month:"long",year:"numeric"});

// ── Auxiliares ──────────────────────────────────────────────
function Clock() {
  const [t,setT]=useState(now());
  useEffect(()=>{const i=setInterval(()=>setT(now()),1000);return()=>clearInterval(i);},[]);
  return <span style={{fontFamily:"'Courier New',monospace",fontSize:26,color:"#ff4444",letterSpacing:4,fontWeight:700}}>{t}</span>;
}
function Badge({estado}){
  const c=ESTADO_CONFIG[estado]||ESTADO_CONFIG.fuera_servicio;
  return <span style={{background:c.bg,color:c.color,border:`1px solid ${c.color}`,borderRadius:3,padding:"2px 8px",fontSize:11,fontWeight:700,letterSpacing:1,textTransform:"uppercase",whiteSpace:"nowrap"}}>{c.label}</span>;
}
function SectionHeader({icon,title,count}){
  return(
    <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:12,borderBottom:"1px solid #333",paddingBottom:8}}>
      <span style={{fontSize:18}}>{icon}</span>
      <span style={{color:"#ccc",fontSize:13,fontWeight:700,letterSpacing:2,textTransform:"uppercase"}}>{title}</span>
      {count!==undefined&&<span style={{marginLeft:"auto",background:"#222",color:"#888",border:"1px solid #444",borderRadius:10,padding:"1px 8px",fontSize:11}}>{count}</span>}
    </div>
  );
}
const iS={background:"#0d0d0d",border:"1px solid #444",color:"#eee",padding:"9px 12px",borderRadius:4,fontSize:13,width:"100%",fontFamily:"inherit",outline:"none",boxSizing:"border-box"};
const lS={color:"#888",fontSize:11,letterSpacing:1.5,textTransform:"uppercase",display:"block",marginBottom:4};

// ── Modal Inventario ────────────────────────────────────────
function ModalInventario({movil,onClose,onSave}){
  const [items,setItems]=useState([...movil.inventario]);
  const [nuevo,setNuevo]=useState({nombre:"",cantidad:1,estado:"OK"});
  const agregar=()=>{if(!nuevo.nombre.trim())return;setItems(p=>[...p,{id:Date.now(),...nuevo,nombre:nuevo.nombre.trim()}]);setNuevo({nombre:"",cantidad:1,estado:"OK"});};
  const quitar=id=>setItems(p=>p.filter(i=>i.id!==id));
  const upd=(id,k,v)=>setItems(p=>p.map(i=>i.id===id?{...i,[k]:v}:i));
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:1100,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#111",border:"2px solid #ff9800",borderRadius:8,width:"100%",maxWidth:520,maxHeight:"85vh",overflowY:"auto",boxShadow:"0 0 40px rgba(255,152,0,0.2)"}}>
        <div style={{background:"#331a00",padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between",borderBottom:"1px solid #ff9800"}}>
          <span style={{color:"#ff9800",fontWeight:900,fontSize:15,letterSpacing:2}}>🔧 INVENTARIO — {movil.nombre}</span>
          <button onClick={onClose} style={{background:"transparent",border:"none",color:"#888",fontSize:20,cursor:"pointer"}}>✕</button>
        </div>
        <div style={{padding:16,display:"flex",flexDirection:"column",gap:10}}>
          {items.length===0&&<div style={{color:"#444",textAlign:"center",padding:20}}>Sin herramientas registradas</div>}
          {items.map(item=>(
            <div key={item.id} style={{display:"flex",gap:8,alignItems:"center",background:"#0d0d0d",border:"1px solid #333",borderRadius:4,padding:"8px 10px"}}>
              <span style={{flex:2,color:"#eee",fontSize:13}}>{item.nombre}</span>
              <input type="number" min="1" value={item.cantidad} onChange={e=>upd(item.id,"cantidad",parseInt(e.target.value)||1)} style={{...iS,width:60,padding:"4px 8px",textAlign:"center"}}/>
              <select value={item.estado} onChange={e=>upd(item.id,"estado",e.target.value)} style={{...iS,width:90,padding:"4px 6px"}}><option>OK</option><option>Revisar</option><option>Reparar</option><option>Baja</option></select>
              <button onClick={()=>quitar(item.id)} style={{background:"#330000",border:"1px solid #660000",color:"#ff4444",padding:"4px 10px",borderRadius:3,cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>✕</button>
            </div>
          ))}
          <div style={{borderTop:"1px solid #333",paddingTop:12,display:"flex",gap:8,flexWrap:"wrap"}}>
            <input placeholder="Nombre de herramienta/equipo" value={nuevo.nombre} onChange={e=>setNuevo(n=>({...n,nombre:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&agregar()} style={{...iS,flex:3,minWidth:140}}/>
            <input type="number" min="1" value={nuevo.cantidad} onChange={e=>setNuevo(n=>({...n,cantidad:parseInt(e.target.value)||1}))} style={{...iS,width:70}}/>
            <button onClick={agregar} style={{background:"#331a00",border:"1px solid #ff9800",color:"#ff9800",padding:"9px 16px",borderRadius:4,cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>+ Agregar</button>
          </div>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            <button onClick={onClose} style={{flex:1,padding:"10px",background:"transparent",border:"1px solid #555",color:"#aaa",borderRadius:4,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
            <button onClick={()=>onSave(items)} style={{flex:2,padding:"10px",background:"#331a00",border:"2px solid #ff9800",color:"#ff9800",borderRadius:4,cursor:"pointer",fontWeight:900,letterSpacing:2,fontFamily:"inherit"}}>💾 GUARDAR</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Modal Nueva Emergencia ──────────────────────────────────
function ModalNuevaEmergencia({onClose,onConfirm}){
  const [form,setForm]=useState({tipo_servicio:"",via:"ceo",direccion:"",barrio:"",referencia:"",descripcion:"",den_nombre:"",den_dni:"",den_tel:"",den_domicilio:""});
  const set=(k,v)=>setForm(f=>({...f,[k]:v}));
  const via500=form.via==="via500";
  const disabled=!form.tipo_servicio||!form.direccion||(via500&&!form.den_nombre);
  return(
    <div style={{position:"fixed",inset:0,background:"rgba(0,0,0,0.92)",zIndex:1000,display:"flex",alignItems:"center",justifyContent:"center",padding:16}}>
      <div style={{background:"#111",border:"2px solid #ff4444",borderRadius:8,width:"100%",maxWidth:600,maxHeight:"92vh",overflowY:"auto",boxShadow:"0 0 60px rgba(255,68,68,0.3)"}}>
        <div style={{background:"#ff4444",padding:"14px 20px",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
          <span style={{color:"#fff",fontWeight:900,fontSize:16,letterSpacing:2}}>🚨 NUEVA EMERGENCIA</span>
          <span style={{color:"rgba(255,255,255,0.8)",fontSize:12}}>{nowFull()}</span>
        </div>
        <div style={{padding:20,display:"flex",flexDirection:"column",gap:14}}>
          <div>
            <label style={lS}>Vía de Ingreso *</label>
            <div style={{display:"flex",borderRadius:4,overflow:"hidden",border:"1px solid #444"}}>
              {[["ceo","🏢 CEO"],["via500","📞 Vía 500"]].map(([k,l])=>(
                <button key={k} onClick={()=>set("via",k)} style={{flex:1,padding:"10px",border:"none",cursor:"pointer",fontFamily:"inherit",fontSize:14,fontWeight:700,letterSpacing:1,background:form.via===k?(k==="via500"?"#001a33":"#001a00"):"#1a1a1a",color:form.via===k?(k==="via500"?"#4488ff":"#44dd44"):"#555",borderRight:k==="ceo"?"1px solid #444":"none"}}>{l}</button>
              ))}
            </div>
          </div>
          {via500&&(
            <div style={{background:"#001133",border:"1px solid #003366",borderRadius:6,padding:14,display:"flex",flexDirection:"column",gap:10}}>
              <div style={{color:"#4488ff",fontSize:12,fontWeight:700,letterSpacing:2,marginBottom:2}}>📞 DATOS DEL DENUNCIANTE</div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><label style={lS}>Nombre y Apellido *</label><input style={iS} placeholder="Juan Pérez" value={form.den_nombre} onChange={e=>set("den_nombre",e.target.value)}/></div>
                <div><label style={lS}>DNI</label><input style={iS} placeholder="12.345.678" value={form.den_dni} onChange={e=>set("den_dni",e.target.value)}/></div>
              </div>
              <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:10}}>
                <div><label style={lS}>Teléfono</label><input style={iS} placeholder="2614..." value={form.den_tel} onChange={e=>set("den_tel",e.target.value)}/></div>
                <div><label style={lS}>Domicilio del Denunciante</label><input style={iS} placeholder="Calle 123, Godoy Cruz" value={form.den_domicilio} onChange={e=>set("den_domicilio",e.target.value)}/></div>
              </div>
            </div>
          )}
          <div><label style={lS}>Tipo de Servicio *</label><select style={iS} value={form.tipo_servicio} onChange={e=>set("tipo_servicio",e.target.value)}><option value="">— Seleccionar —</option>{TIPOS_SERVICIO.map(t=><option key={t} value={t}>{t}</option>)}</select></div>
          <div><label style={lS}>Dirección del Siniestro *</label><input style={iS} placeholder="Av. San Martín 1200" value={form.direccion} onChange={e=>set("direccion",e.target.value)}/></div>
          <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:12}}>
            <div><label style={lS}>Barrio</label><input style={iS} placeholder="Las Heras..." value={form.barrio} onChange={e=>set("barrio",e.target.value)}/></div>
            <div><label style={lS}>Referencia</label><input style={iS} placeholder="Entre calles..." value={form.referencia} onChange={e=>set("referencia",e.target.value)}/></div>
          </div>
          <div><label style={lS}>Descripción breve</label><textarea style={{...iS,minHeight:60,resize:"vertical"}} placeholder="Descripción del incidente..." value={form.descripcion} onChange={e=>set("descripcion",e.target.value)}/></div>
          <div style={{display:"flex",gap:10,marginTop:4}}>
            <button onClick={onClose} style={{flex:1,padding:"12px",background:"transparent",border:"1px solid #555",color:"#aaa",borderRadius:4,cursor:"pointer",fontFamily:"inherit"}}>Cancelar</button>
            <button disabled={disabled} onClick={()=>onConfirm(form)} style={{flex:2,padding:"12px",borderRadius:4,fontFamily:"inherit",fontSize:15,fontWeight:900,letterSpacing:2,border:"none",cursor:disabled?"not-allowed":"pointer",background:disabled?"#330000":"#ff4444",color:disabled?"#660000":"#fff"}}>🚨 REGISTRAR</button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Panel de un incidente ───────────────────────────────────
function PanelIncidente({inc,moviles,personal,onUpdateTimeline,onAddBitacora,onCerrar,onDespacharMovil,onDespacharPersonal}){
  const [bitMsg,setBitMsg]=useState("");
  const [bitTipo,setBitTipo]=useState("nota");
  const [showM43,setShowM43]=useState(false);
  const [m43Custom,setM43Custom]=useState("");
  const bitRef=useRef(null);
  useEffect(()=>{if(bitRef.current)bitRef.current.scrollTop=bitRef.current.scrollHeight;},[inc.bitacora]);

  const TIMELINE=[
    {key:"recepcion_llamada",label:"Recepción de Llamada",icon:"📞"},
    {key:"despacho",label:"Despacho",icon:"📡"},
    {key:"salida_cuartel",label:"Salida del Cuartel",icon:"🚒"},
    {key:"llegada_lugar",label:"Llegada al Lugar",icon:"📍"},
    {key:"control_emergencia",label:"Control de Emergencia",icon:"✅"},
    {key:"regreso_cuartel",label:"Regreso al Cuartel",icon:"🏠"},
  ];

  const pedirM43=(apoyo)=>{
    const msg=`M-43 solicitado: ${apoyo}`;
    onAddBitacora(msg,"saliente");
    setShowM43(false);
    setM43Custom("");
  };

  const eC={activa:"#ff4444",controlada:"#ffeb3b",cerrada:"#888"};
  const via500=inc.via==="via500";

  return(
    <div style={{display:"flex",flexDirection:"column",gap:14}}>
      {/* Header */}
      <div style={{background:"#1a0000",border:`2px solid ${eC[inc.estado]}`,borderRadius:6,padding:14}}>
        <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",flexWrap:"wrap",gap:8}}>
          <div>
            <div style={{display:"flex",alignItems:"center",gap:10,marginBottom:4,flexWrap:"wrap"}}>
              <span style={{color:"#ff4444",fontFamily:"'Courier New',monospace",fontSize:13,fontWeight:700}}>#{inc.numero}</span>
              <span style={{background:eC[inc.estado],color:"#000",padding:"2px 10px",borderRadius:3,fontSize:11,fontWeight:900}}>{inc.estado.toUpperCase()}</span>
              <span style={{background:via500?"#001133":"#001a00",color:via500?"#4488ff":"#44dd44",border:`1px solid ${via500?"#003366":"#004400"}`,padding:"2px 8px",borderRadius:3,fontSize:10,fontWeight:700}}>{via500?"📞 VÍA 500":"🏢 CEO"}</span>
            </div>
            <div style={{color:"#ff6666",fontSize:17,fontWeight:900}}>{inc.tipo_servicio}</div>
            <div style={{color:"#ccc",fontSize:13,marginTop:4}}>📍 {inc.direccion}{inc.barrio?` — ${inc.barrio}`:""}</div>
            {inc.referencia&&<div style={{color:"#888",fontSize:12}}>↳ {inc.referencia}</div>}
          </div>
          <div style={{textAlign:"right"}}>
            <div style={{color:"#888",fontSize:11}}>Recibido</div>
            <div style={{color:"#ccc",fontSize:13,fontFamily:"'Courier New',monospace"}}>{inc.hora_recepcion}</div>
          </div>
        </div>
        {via500&&(
          <div style={{marginTop:10,padding:"10px 12px",background:"#001133",border:"1px solid #003366",borderRadius:4,display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(150px,1fr))",gap:8}}>
            <div><div style={{color:"#4488ff",fontSize:10,letterSpacing:1,marginBottom:2}}>DENUNCIANTE</div><div style={{color:"#ccc",fontSize:13,fontWeight:600}}>{inc.den_nombre}</div></div>
            {inc.den_dni&&<div><div style={{color:"#4488ff",fontSize:10,letterSpacing:1,marginBottom:2}}>DNI</div><div style={{color:"#ccc",fontSize:13}}>{inc.den_dni}</div></div>}
            {inc.den_tel&&<div><div style={{color:"#4488ff",fontSize:10,letterSpacing:1,marginBottom:2}}>TELÉFONO</div><div style={{color:"#ccc",fontSize:13}}>{inc.den_tel}</div></div>}
            {inc.den_domicilio&&<div><div style={{color:"#4488ff",fontSize:10,letterSpacing:1,marginBottom:2}}>DOMICILIO</div><div style={{color:"#ccc",fontSize:13}}>{inc.den_domicilio}</div></div>}
          </div>
        )}
        {inc.descripcion&&<div style={{marginTop:10,padding:"8px 12px",background:"rgba(255,255,255,0.04)",borderRadius:4,color:"#bbb",fontSize:13}}>{inc.descripcion}</div>}
      </div>

      <div style={{display:"grid",gridTemplateColumns:"1fr 1fr",gap:14}}>
        {/* Timeline */}
        <div style={{background:"#111",border:"1px solid #333",borderRadius:6,padding:14}}>
          <SectionHeader icon="⏱️" title="Cronología"/>
          <div style={{display:"flex",flexDirection:"column",gap:5}}>
            {TIMELINE.map(ev=>{
              const reg=inc.timeline.find(t=>t.evento===ev.key);
              return(
                <div key={ev.key} style={{display:"flex",alignItems:"center",justifyContent:"space-between",padding:"7px 8px",borderRadius:4,background:reg?"#001a00":"#0d0d0d",border:`1px solid ${reg?"#004400":"#222"}`}}>
                  <div style={{display:"flex",alignItems:"center",gap:7}}>
                    <span style={{fontSize:13}}>{ev.icon}</span>
                    <span style={{color:reg?"#88ff88":"#666",fontSize:12}}>{ev.label}</span>
                  </div>
                  {reg?<span style={{color:"#44ff44",fontSize:12,fontFamily:"'Courier New',monospace",fontWeight:700}}>{reg.hora}</span>
                      :<button onClick={()=>onUpdateTimeline(ev.key,ev.label)} style={{background:"#002200",border:"1px solid #005500",color:"#44aa44",padding:"2px 8px",borderRadius:3,cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>MARCAR</button>}
                </div>
              );
            })}
          </div>
        </div>
        {/* Despacho */}
        <div style={{display:"flex",flexDirection:"column",gap:10}}>
          <div style={{background:"#111",border:"1px solid #333",borderRadius:6,padding:12,flex:1}}>
            <SectionHeader icon="🚒" title="Móviles Asignados" count={inc.moviles_asignados.length}/>
            {inc.moviles_asignados.length===0&&<div style={{color:"#555",fontSize:12,textAlign:"center",padding:"6px 0"}}>Sin móviles despachados</div>}
            {inc.moviles_asignados.map(mid=>{const m=moviles.find(x=>x.id===mid);return m?(<div key={mid} style={{padding:"5px 8px",marginBottom:3,borderRadius:3,background:"#001833",border:"1px solid #003366",display:"flex",justifyContent:"space-between",alignItems:"center"}}><span style={{color:"#66aaff",fontSize:12}}>{m.nombre}</span><span style={{color:"#444",fontSize:11}}>{m.numero}</span></div>):null;})}
            <select onChange={e=>{if(e.target.value){onDespacharMovil(parseInt(e.target.value));e.target.value="";}}} style={{width:"100%",background:"#0d0d0d",border:"1px solid #444",color:"#eee",padding:"6px 8px",borderRadius:3,fontSize:12,fontFamily:"inherit",marginTop:6}}>
              <option value="">+ Despachar móvil...</option>
              {moviles.filter(m=>m.estado==="disponible"&&!inc.moviles_asignados.includes(m.id)).map(m=><option key={m.id} value={m.id}>{m.nombre} ({m.numero})</option>)}
            </select>
          </div>
          <div style={{background:"#111",border:"1px solid #333",borderRadius:6,padding:12,flex:1}}>
            <SectionHeader icon="👷" title="Personal Asignado" count={inc.personal_asignado.length}/>
            {inc.personal_asignado.length===0&&<div style={{color:"#555",fontSize:12,textAlign:"center",padding:"6px 0"}}>Sin personal asignado</div>}
            {inc.personal_asignado.map(pid=>{const p=personal.find(x=>x.id===pid);return p?(<div key={pid} style={{padding:"4px 8px",marginBottom:3,borderRadius:3,background:"#0d1a00",border:"1px solid #334400",display:"flex",justifyContent:"space-between"}}><span style={{color:"#aaee66",fontSize:11}}>{p.nombre}</span><span style={{color:"#556633",fontSize:10}}>{p.categoria}</span></div>):null;})}
            <select onChange={e=>{if(e.target.value){onDespacharPersonal(parseInt(e.target.value));e.target.value="";}}} style={{width:"100%",background:"#0d0d0d",border:"1px solid #444",color:"#eee",padding:"6px 8px",borderRadius:3,fontSize:12,fontFamily:"inherit",marginTop:6}}>
              <option value="">+ Asignar personal...</option>
              {personal.filter(p=>p.disponible&&!inc.personal_asignado.includes(p.id)).map(p=><option key={p.id} value={p.id}>{p.nombre} — {p.categoria}</option>)}
            </select>
          </div>
        </div>
      </div>

      {/* BITÁCORA */}
      <div style={{background:"#111",border:"1px solid #333",borderRadius:6,padding:14}}>
        <SectionHeader icon="📻" title="Bitácora de Radio" count={inc.bitacora.length}/>

        {/* M-43 rápido */}
        <div style={{marginBottom:10}}>
          <button onClick={()=>setShowM43(v=>!v)} style={{background:"#1a0d00",border:"1px solid #ff6600",color:"#ff6600",padding:"6px 14px",borderRadius:4,cursor:"pointer",fontSize:12,fontWeight:700,fontFamily:"inherit",letterSpacing:1}}>
            📡 M-43 — Pedir Apoyo {showM43?"▲":"▼"}
          </button>
          {showM43&&(
            <div style={{marginTop:8,background:"#0d0800",border:"1px solid #443300",borderRadius:4,padding:10}}>
              <div style={{color:"#ff9800",fontSize:11,letterSpacing:1,marginBottom:8,fontWeight:700}}>SELECCIONAR TIPO DE APOYO (M-43)</div>
              <div style={{display:"flex",flexWrap:"wrap",gap:6,marginBottom:10}}>
                {M43_OPCIONES.filter(o=>o!=="Otro apoyo").map(op=>(
                  <button key={op} onClick={()=>pedirM43(op)} style={{background:"#1a1000",border:"1px solid #664400",color:"#ffaa44",padding:"5px 12px",borderRadius:3,cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>
                    {op}
                  </button>
                ))}
              </div>
              <div style={{display:"flex",gap:8}}>
                <input value={m43Custom} onChange={e=>setM43Custom(e.target.value)} onKeyDown={e=>e.key==="Enter"&&m43Custom.trim()&&pedirM43(m43Custom.trim())} placeholder="Otro apoyo..." style={{...iS,flex:1,padding:"7px 10px"}}/>
                <button onClick={()=>m43Custom.trim()&&pedirM43(m43Custom.trim())} style={{background:"#331a00",border:"1px solid #ff9800",color:"#ff9800",padding:"7px 14px",borderRadius:4,cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>Registrar</button>
              </div>
            </div>
          )}
        </div>

        <div ref={bitRef} style={{maxHeight:150,overflowY:"auto",marginBottom:8,display:"flex",flexDirection:"column",gap:4}}>
          {inc.bitacora.map((e,i)=>(
            <div key={i} style={{display:"flex",gap:8,alignItems:"flex-start",padding:"5px 8px",borderRadius:3,
              background:e.tipo==="entrante"?"#001a33":e.tipo==="saliente"?"#001a00":e.tipo==="m43"?"#1a0800":"#1a1a00",
              borderLeft:`3px solid ${e.tipo==="entrante"?"#2196f3":e.tipo==="saliente"?"#4caf50":e.tipo==="m43"?"#ff6600":"#ff9800"}`}}>
              <span style={{color:"#666",fontSize:10,fontFamily:"'Courier New',monospace",whiteSpace:"nowrap",marginTop:1}}>{e.hora}</span>
              <span style={{fontSize:10,marginTop:1}}>{e.tipo==="entrante"?"📥":e.tipo==="saliente"?"📤":e.tipo==="m43"?"📡":"📝"}</span>
              <span style={{color:"#ccc",fontSize:12,flex:1}}>{e.mensaje}</span>
            </div>
          ))}
        </div>
        <div style={{display:"flex",gap:8}}>
          <select value={bitTipo} onChange={e=>setBitTipo(e.target.value)} style={{background:"#0d0d0d",border:"1px solid #444",color:"#eee",padding:"8px",borderRadius:4,fontSize:12,fontFamily:"inherit"}}>
            <option value="nota">📝 Nota</option>
            <option value="entrante">📥 Entrante</option>
            <option value="saliente">📤 Saliente</option>
          </select>
          <input style={{flex:1,background:"#0d0d0d",border:"1px solid #444",color:"#eee",padding:"8px 12px",borderRadius:4,fontSize:13,fontFamily:"inherit",outline:"none"}}
            placeholder="Registrar comunicación..." value={bitMsg}
            onChange={e=>setBitMsg(e.target.value)}
            onKeyDown={e=>{if(e.key==="Enter"&&bitMsg.trim()){onAddBitacora(bitMsg.trim(),bitTipo);setBitMsg("");}}}/>
          <button onClick={()=>{if(bitMsg.trim()){onAddBitacora(bitMsg.trim(),bitTipo);setBitMsg("");}}} style={{background:"#333",border:"1px solid #555",color:"#eee",padding:"8px 14px",borderRadius:4,cursor:"pointer",fontSize:13,fontFamily:"inherit"}}>↵</button>
        </div>
      </div>

      <div style={{display:"flex",gap:10}}>
        <button disabled={inc.estado==="controlada"} onClick={()=>onUpdateTimeline("control_emergencia","Control de Emergencia")}
          style={{flex:1,padding:"11px",borderRadius:4,cursor:"pointer",fontSize:13,fontWeight:700,letterSpacing:1,fontFamily:"inherit",background:inc.estado==="controlada"?"#1a1a00":"#332200",border:`1px solid ${inc.estado==="controlada"?"#444400":"#664400"}`,color:inc.estado==="controlada"?"#555500":"#ff9800"}}>
          ✅ MARCAR CONTROLADA
        </button>
        <button onClick={onCerrar} style={{flex:1,padding:"11px",borderRadius:4,cursor:"pointer",fontSize:13,fontWeight:900,letterSpacing:2,fontFamily:"inherit",background:"#1a0000",border:"2px solid #660000",color:"#ff4444"}}>
          🔒 CERRAR INCIDENTE
        </button>
      </div>
    </div>
  );
}

const TIPOS_MOVIL = [
  "Puntero de Incendio","Rescate","Apoyo Hídrico","Incendio Forestal",
  "Ambulancia","Utilitario","Escalera","Cisterna","HazMat","Otro",
];

function MovilesPanel({moviles,setMoviles,emergencias,onVerInventario,onToast}){
  const [mostrarForm,setMostrarForm]=useState(false);
  const [nuevo,setNuevo]=useState({nombre:"",numero:"",tipo:"Puntero de Incendio",estado:"disponible"});
  const set=(k,v)=>setNuevo(n=>({...n,[k]:v}));

  const agregar=()=>{
    if(!nuevo.nombre.trim()||!nuevo.numero.trim()){onToast("Completá nombre y número","error");return;}
    const existe=moviles.find(m=>m.numero.toLowerCase()===nuevo.numero.toLowerCase());
    if(existe){onToast("Ya existe un móvil con ese número","error");return;}
    setMoviles(prev=>[...prev,{id:Date.now(),...nuevo,nombre:nuevo.nombre.trim(),numero:nuevo.numero.trim(),inventario:[]}]);
    setNuevo({nombre:"",numero:"",tipo:"Puntero de Incendio",estado:"disponible"});
    setMostrarForm(false);
    onToast("Móvil agregado","exito");
  };

  const quitar=(id)=>{
    if(emergencias.some(e=>e.moviles_asignados.includes(id))){onToast("No se puede quitar: asignado a emergencia activa","error");return;}
    setMoviles(prev=>prev.filter(m=>m.id!==id));
    onToast("Móvil eliminado","exito");
  };

  return(
    <div>
      <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flexWrap:"wrap",gap:8}}>
        <span style={{color:"#888",fontSize:12,letterSpacing:2,textTransform:"uppercase"}}>Estado de Flota — {moviles.length} unidades</span>
        <button onClick={()=>setMostrarForm(v=>!v)} style={{background:"#001a33",border:"1px solid #003366",color:"#4488ff",padding:"7px 16px",borderRadius:4,cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:700}}>
          {mostrarForm?"✕ Cancelar":"+ Agregar Móvil"}
        </button>
      </div>

      {mostrarForm&&(
        <div style={{background:"#050d1a",border:"1px solid #003366",borderRadius:6,padding:16,marginBottom:16,display:"flex",gap:10,flexWrap:"wrap",alignItems:"flex-end"}}>
          <div style={{flex:2,minWidth:130}}>
            <label style={lS}>Nombre *</label>
            <input style={iS} placeholder="Móvil 5" value={nuevo.nombre} onChange={e=>set("nombre",e.target.value)} onKeyDown={e=>e.key==="Enter"&&agregar()}/>
          </div>
          <div style={{flex:1,minWidth:90}}>
            <label style={lS}>Número *</label>
            <input style={iS} placeholder="M-05" value={nuevo.numero} onChange={e=>set("numero",e.target.value)} onKeyDown={e=>e.key==="Enter"&&agregar()}/>
          </div>
          <div style={{flex:2,minWidth:150}}>
            <label style={lS}>Tipo</label>
            <select style={iS} value={nuevo.tipo} onChange={e=>set("tipo",e.target.value)}>
              {TIPOS_MOVIL.map(t=><option key={t} value={t}>{t}</option>)}
            </select>
          </div>
          <div style={{flex:1,minWidth:130}}>
            <label style={lS}>Estado inicial</label>
            <select style={iS} value={nuevo.estado} onChange={e=>set("estado",e.target.value)}>
              {Object.entries(ESTADO_CONFIG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
            </select>
          </div>
          <button onClick={agregar} style={{background:"#003366",border:"1px solid #0055aa",color:"#88ccff",padding:"9px 20px",borderRadius:4,cursor:"pointer",fontSize:13,fontFamily:"inherit",fontWeight:700,whiteSpace:"nowrap"}}>
            ✓ Confirmar
          </button>
        </div>
      )}

      <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(280px,1fr))",gap:12}}>
        {moviles.map(m=>{
          const cfg=ESTADO_CONFIG[m.estado];
          const enUso=emergencias.some(e=>e.moviles_asignados.includes(m.id));
          return(
            <div key={m.id} style={{background:"#111",border:`1px solid ${cfg.color}22`,borderLeft:`3px solid ${cfg.color}`,borderRadius:6,padding:14,position:"relative"}}>
              <div style={{display:"flex",justifyContent:"space-between",alignItems:"flex-start",marginBottom:8}}>
                <div>
                  <div style={{color:"#eee",fontWeight:700,fontSize:15}}>{m.nombre}</div>
                  <div style={{color:"#555",fontSize:11}}>{m.tipo} · {m.numero}</div>
                </div>
                <div style={{display:"flex",gap:6,alignItems:"center"}}>
                  <Badge estado={m.estado}/>
                  <button
                    onClick={()=>quitar(m.id)}
                    title={enUso?"Asignado a emergencia activa":"Eliminar móvil"}
                    style={{background:"#1a0000",border:`1px solid ${enUso?"#333":"#440000"}`,color:enUso?"#444":"#883333",padding:"3px 8px",borderRadius:3,cursor:enUso?"not-allowed":"pointer",fontSize:12,fontFamily:"inherit"}}>
                    ✕
                  </button>
                </div>
              </div>
              <select value={m.estado} onChange={e=>setMoviles(prev=>prev.map(x=>x.id===m.id?{...x,estado:e.target.value}:x))}
                style={{width:"100%",background:"#0d0d0d",border:"1px solid #333",color:"#aaa",padding:"6px 8px",borderRadius:3,fontSize:12,fontFamily:"inherit",marginBottom:8}}>
                {Object.entries(ESTADO_CONFIG).map(([k,v])=><option key={k} value={k}>{v.label}</option>)}
              </select>
              <button onClick={()=>onVerInventario(m)} style={{width:"100%",background:"#1a1000",border:"1px solid #443300",color:"#ff9800",padding:"6px",borderRadius:3,cursor:"pointer",fontSize:12,fontFamily:"inherit",display:"flex",alignItems:"center",justifyContent:"space-between"}}>
                <span>🔧 Inventario</span><span style={{color:"#664400",fontSize:11}}>{m.inventario.length} ítem(s) →</span>
              </button>
              {m.inventario.length>0&&(
                <div style={{marginTop:6,display:"flex",flexWrap:"wrap",gap:4}}>
                  {m.inventario.slice(0,4).map(it=>(
                    <span key={it.id} style={{background:"#1a1000",border:"1px solid #332200",color:it.estado==="OK"?"#cc6600":it.estado==="Revisar"?"#ffcc00":"#ff4444",padding:"2px 6px",borderRadius:3,fontSize:10}}>{it.nombre} ×{it.cantidad}</span>
                  ))}
                  {m.inventario.length>4&&<span style={{color:"#555",fontSize:10}}>+{m.inventario.length-4} más</span>}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── COMPONENTE PRINCIPAL ────────────────────────────────────
export default function DespachoGC(){
  const [moviles,setMoviles]=useState(MOVILES_INIT);
  const [personal,setPersonal]=useState(PERSONAL_INIT);
  const [radioOperador,setRadioOperador]=useState("Operador de turno");
  const [editandoRO,setEditandoRO]=useState(false);
  const [roTemp,setRoTemp]=useState("");
  const [emergencias,setEmergencias]=useState([]); // múltiples activas
  const [incActivo,setIncActivo]=useState(null);   // id del que se está viendo
  const [historial,setHistorial]=useState([]);
  const [modalNueva,setModalNueva]=useState(false);
  const [movilInv,setMovilInv]=useState(null);
  const [tab,setTab]=useState("despacho");
  const [alerta,setAlerta]=useState(null);
  const [nuevoPersona,setNuevoPersona]=useState({nombre:"",categoria:"Bombero"});
  const [mostrarAgrP,setMostrarAgrP]=useState(false);

  const toast=(msg,tipo="info")=>{setAlerta({msg,tipo});setTimeout(()=>setAlerta(null),3000);};

  // Emergencia visible actualmente
  const incVisible=emergencias.find(e=>e.id===incActivo)||null;

  const crearEmergencia=(form)=>{
    const nueva={
      id:Date.now(), numero:`GC-${incCounter++}`, ...form,
      hora_recepcion:now(), estado:"activa",
      timeline:[{evento:"recepcion_llamada",label:"Recepción de Llamada",hora:now()}],
      moviles_asignados:[], personal_asignado:[],
      bitacora:[{hora:now(),tipo:"nota",mensaje:`Emergencia registrada — Radio Op.: ${radioOperador}`}],
    };
    setEmergencias(prev=>[...prev,nueva]);
    setIncActivo(nueva.id);
    setModalNueva(false);
    setTab("despacho");
    toast(`Emergencia ${nueva.numero} registrada`,"exito");
  };

  const updateInc=(id,fn)=>setEmergencias(prev=>prev.map(e=>e.id===id?fn(e):e));

  const actualizarTimeline=(id,evento,label)=>{
    updateInc(id,e=>{
      if(e.timeline.find(t=>t.evento===evento))return e;
      return{...e,estado:evento==="control_emergencia"?"controlada":e.estado,
        timeline:[...e.timeline,{evento,label,hora:now()}],
        bitacora:[...e.bitacora,{hora:now(),tipo:"nota",mensaje:`⏱ ${label}`}]};
    });
  };

  const addBitacora=(id,mensaje,tipo)=>updateInc(id,e=>({...e,bitacora:[...e.bitacora,{hora:now(),tipo,mensaje}]}));

  const despacharMovil=(incId,movilId)=>{
    setMoviles(prev=>prev.map(m=>m.id===movilId?{...m,estado:"emergencia"}:m));
    updateInc(incId,e=>({...e,
      moviles_asignados:[...e.moviles_asignados,movilId],
      bitacora:[...e.bitacora,{hora:now(),tipo:"saliente",mensaje:`Despachado: ${moviles.find(m=>m.id===movilId)?.nombre}`}]
    }));
    const inc=emergencias.find(e=>e.id===incId);
    if(inc&&!inc.timeline.find(t=>t.evento==="despacho"))
      setTimeout(()=>actualizarTimeline(incId,"despacho","Despacho"),100);
  };

  const despacharPersonal=(incId,pid)=>{
    setPersonal(prev=>prev.map(p=>p.id===pid?{...p,disponible:false}:p));
    updateInc(incId,e=>({...e,personal_asignado:[...e.personal_asignado,pid]}));
  };

  const cerrarIncidente=(id)=>{
    const inc=emergencias.find(e=>e.id===id);
    if(!inc)return;
    const cerrado={...inc,estado:"cerrada",hora_cierre:now(),
      timeline:[...inc.timeline,{evento:"cierre",label:"Cierre de Incidente",hora:now()}]};
    setMoviles(prev=>prev.map(m=>inc.moviles_asignados.includes(m.id)?{...m,estado:"disponible"}:m));
    setPersonal(prev=>prev.map(p=>inc.personal_asignado.includes(p.id)?{...p,disponible:true}:p));
    setHistorial(prev=>[cerrado,...prev]);
    setEmergencias(prev=>{
      const nuevas=prev.filter(e=>e.id!==id);
      if(incActivo===id) setIncActivo(nuevas.length>0?nuevas[nuevas.length-1].id:null);
      return nuevas;
    });
    toast(`Incidente ${cerrado.numero} cerrado`,"exito");
  };

  const agregarPersona=()=>{
    if(!nuevoPersona.nombre.trim())return;
    setPersonal(prev=>[...prev,{id:Date.now(),nombre:nuevoPersona.nombre.trim(),categoria:nuevoPersona.categoria,disponible:true}]);
    setNuevoPersona({nombre:"",categoria:"Bombero"});
    setMostrarAgrP(false);
    toast("Persona agregada","exito");
  };

  const quitarPersona=(id)=>{
    if(emergencias.some(e=>e.personal_asignado.includes(id))){toast("No se puede quitar: asignado a emergencia activa","error");return;}
    setPersonal(prev=>prev.filter(p=>p.id!==id));
  };

  const guardarInventario=(items)=>{
    setMoviles(prev=>prev.map(m=>m.id===movilInv.id?{...m,inventario:items}:m));
    setMovilInv(null); toast("Inventario actualizado","exito");
  };

  const disponibles=moviles.filter(m=>m.estado==="disponible").length;
  const enEmergencia=moviles.filter(m=>["emergencia","despachado"].includes(m.estado)).length;
  const personalDisp=personal.filter(p=>p.disponible).length;

  const pS={background:"#111",border:"1px solid #333",borderRadius:6,padding:16};

  return(
    <div style={{minHeight:"100vh",background:"#0a0a0a",color:"#eee",fontFamily:"'Segoe UI','Helvetica Neue',Arial,sans-serif",fontSize:14}}>

      {alerta&&(
        <div style={{position:"fixed",top:16,right:16,zIndex:2000,background:alerta.tipo==="exito"?"#003300":alerta.tipo==="error"?"#330000":"#1a1a00",border:`1px solid ${alerta.tipo==="exito"?"#00aa00":alerta.tipo==="error"?"#aa0000":"#aa6600"}`,color:alerta.tipo==="exito"?"#44ff44":alerta.tipo==="error"?"#ff4444":"#ffcc00",padding:"10px 16px",borderRadius:4,fontSize:13,fontWeight:700,boxShadow:"0 4px 20px rgba(0,0,0,0.5)",letterSpacing:1}}>
          {alerta.msg}
        </div>
      )}

      {modalNueva&&<ModalNuevaEmergencia onClose={()=>setModalNueva(false)} onConfirm={crearEmergencia}/>}
      {movilInv&&<ModalInventario movil={movilInv} onClose={()=>setMovilInv(null)} onSave={guardarInventario}/>}

      {/* TOPBAR */}
      <div style={{background:"#0d0d0d",borderBottom:"2px solid #1a1a1a",padding:"0 16px",display:"flex",alignItems:"center",justifyContent:"space-between",height:56,flexWrap:"wrap",gap:8}}>
        <div style={{display:"flex",alignItems:"center",gap:12}}>
          <span style={{fontSize:22}}>🚒</span>
          <div>
            <div style={{color:"#ff4444",fontWeight:900,fontSize:13,letterSpacing:2}}>DESPACHO-GC</div>
            <div style={{color:"#444",fontSize:10,letterSpacing:1}}>C.B.V. GODOY CRUZ — MENDOZA</div>
          </div>
        </div>
        <div style={{display:"flex",gap:8,alignItems:"center"}}>
          <div style={{background:"#001a00",border:"1px solid #004400",borderRadius:4,padding:"4px 10px",textAlign:"center"}}>
            <div style={{color:"#00cc00",fontSize:18,fontWeight:900,lineHeight:1}}>{disponibles}</div>
            <div style={{color:"#006600",fontSize:9,letterSpacing:1}}>DISP.</div>
          </div>
          <div style={{background:"#1a0000",border:"1px solid #440000",borderRadius:4,padding:"4px 10px",textAlign:"center"}}>
            <div style={{color:enEmergencia>0?"#ff4444":"#444",fontSize:18,fontWeight:900,lineHeight:1}}>{enEmergencia}</div>
            <div style={{color:"#660000",fontSize:9,letterSpacing:1}}>EMERG.</div>
          </div>
          <div style={{background:"#001133",border:"1px solid #003366",borderRadius:4,padding:"4px 10px",textAlign:"center"}}>
            <div style={{color:"#4488ff",fontSize:18,fontWeight:900,lineHeight:1}}>{personalDisp}</div>
            <div style={{color:"#224488",fontSize:9,letterSpacing:1}}>PERS.</div>
          </div>
          {emergencias.length>0&&(
            <div style={{background:"#200000",border:"1px solid #660000",borderRadius:4,padding:"4px 10px",textAlign:"center"}}>
              <div style={{color:"#ff4444",fontSize:18,fontWeight:900,lineHeight:1}}>{emergencias.length}</div>
              <div style={{color:"#660000",fontSize:9,letterSpacing:1}}>ACTIV.</div>
            </div>
          )}
        </div>
        <Clock/>
      </div>

      {/* BARRA RADIO OPERADOR */}
      <div style={{background:"#0d0d0d",borderBottom:"1px solid #1a1a1a",padding:"5px 16px",display:"flex",alignItems:"center",gap:12,flexWrap:"wrap"}}>
        <span style={{color:"#555",fontSize:11,letterSpacing:1}}>{todayStr().toUpperCase()}</span>
        <span style={{color:"#333"}}>|</span>
        <span style={{color:"#666",fontSize:11,letterSpacing:1}}>📻 RADIO OP.:</span>
        {editandoRO?(
          <div style={{display:"flex",gap:6,alignItems:"center"}}>
            <input value={roTemp} onChange={e=>setRoTemp(e.target.value)} onKeyDown={e=>{if(e.key==="Enter"){setRadioOperador(roTemp.trim()||radioOperador);setEditandoRO(false);}}} style={{background:"#1a1a1a",border:"1px solid #555",color:"#eee",padding:"3px 8px",borderRadius:3,fontSize:12,fontFamily:"inherit",outline:"none",width:160}} autoFocus/>
            <button onClick={()=>{setRadioOperador(roTemp.trim()||radioOperador);setEditandoRO(false);}} style={{background:"#002200",border:"1px solid #004400",color:"#44cc44",padding:"2px 10px",borderRadius:3,cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>OK</button>
            <button onClick={()=>setEditandoRO(false)} style={{background:"transparent",border:"1px solid #444",color:"#666",padding:"2px 8px",borderRadius:3,cursor:"pointer",fontSize:11,fontFamily:"inherit"}}>✕</button>
          </div>
        ):(
          <div style={{display:"flex",alignItems:"center",gap:8}}>
            <span style={{color:"#ff9800",fontSize:12,fontWeight:700}}>{radioOperador}</span>
            <button onClick={()=>{setRoTemp(radioOperador);setEditandoRO(true);}} style={{background:"transparent",border:"1px solid #333",color:"#555",padding:"1px 7px",borderRadius:3,cursor:"pointer",fontSize:10,fontFamily:"inherit"}}>✎</button>
          </div>
        )}
      </div>

      {/* TABS DE EMERGENCIAS ACTIVAS */}
      {emergencias.length>0&&tab==="despacho"&&(
        <div style={{background:"#150000",borderBottom:"1px solid #440000",padding:"6px 16px",display:"flex",gap:6,overflowX:"auto",alignItems:"center"}}>
          <span style={{color:"#660000",fontSize:11,letterSpacing:1,whiteSpace:"nowrap",marginRight:4}}>EMERGENCIAS:</span>
          {emergencias.map(e=>(
            <button key={e.id} onClick={()=>setIncActivo(e.id)} style={{
              padding:"5px 14px",borderRadius:4,cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:700,whiteSpace:"nowrap",
              background:incActivo===e.id?"#ff4444":"#1a0000",
              border:`1px solid ${incActivo===e.id?"#ff4444":e.estado==="controlada"?"#555500":"#660000"}`,
              color:incActivo===e.id?"#fff":e.estado==="controlada"?"#aaaa00":"#ff6666"
            }}>
              {e.numero} — {e.tipo_servicio.length>18?e.tipo_servicio.slice(0,18)+"…":e.tipo_servicio}
              {e.estado==="controlada"&&" ✅"}
            </button>
          ))}
          <button onClick={()=>{setModalNueva(true);}} style={{padding:"5px 14px",borderRadius:4,cursor:"pointer",fontFamily:"inherit",fontSize:12,fontWeight:700,background:"transparent",border:"1px dashed #660000",color:"#880000",whiteSpace:"nowrap",marginLeft:4}}>
            + Nueva
          </button>
        </div>
      )}

      {/* NAV */}
      <div style={{background:"#0d0d0d",borderBottom:"1px solid #222",padding:"0 12px",display:"flex",gap:4,overflowX:"auto"}}>
        {[{key:"despacho",label:"📡 Despacho",alert:emergencias.length>0},{key:"moviles",label:"🚒 Móviles"},{key:"personal",label:"👷 Personal"},{key:"historial",label:"📋 Historial"}].map(item=>(
          <button key={item.key} onClick={()=>setTab(item.key)} style={{padding:"10px 16px",background:"transparent",border:"none",borderBottom:tab===item.key?"2px solid #ff4444":"2px solid transparent",color:tab===item.key?"#ff4444":"#666",cursor:"pointer",fontSize:13,fontFamily:"inherit",whiteSpace:"nowrap",fontWeight:tab===item.key?700:400,position:"relative"}}>
            {item.label}
            {item.alert&&tab!=="despacho"&&<span style={{position:"absolute",top:6,right:4,width:6,height:6,background:"#ff4444",borderRadius:"50%"}}/>}
          </button>
        ))}
      </div>

      {/* CONTENIDO */}
      <div style={{padding:16}}>

        {tab==="despacho"&&(
          emergencias.length===0?(
            <div style={{...pS,textAlign:"center",padding:48}}>
              <div style={{fontSize:48,marginBottom:16}}>📻</div>
              <div style={{color:"#444",fontSize:16,marginBottom:8,letterSpacing:1}}>SIN EMERGENCIAS ACTIVAS</div>
              <div style={{color:"#333",fontSize:12,marginBottom:28}}>Sistema listo para recibir llamadas</div>
              <button onClick={()=>setModalNueva(true)} style={{background:"#ff4444",border:"none",color:"#fff",padding:"16px 40px",borderRadius:6,cursor:"pointer",fontSize:16,fontWeight:900,letterSpacing:3,fontFamily:"inherit",boxShadow:"0 0 30px rgba(255,68,68,0.4)"}}>
                🚨 NUEVA EMERGENCIA
              </button>
            </div>
          ):incVisible?(
            <PanelIncidente
              inc={incVisible} moviles={moviles} personal={personal}
              onUpdateTimeline={(ev,lb)=>actualizarTimeline(incVisible.id,ev,lb)}
              onAddBitacora={(msg,tipo)=>addBitacora(incVisible.id,msg,tipo)}
              onCerrar={()=>cerrarIncidente(incVisible.id)}
              onDespacharMovil={mid=>despacharMovil(incVisible.id,mid)}
              onDespacharPersonal={pid=>despacharPersonal(incVisible.id,pid)}
            />
          ):(
            <div style={{...pS,textAlign:"center",color:"#555",padding:40}}>Seleccioná una emergencia arriba</div>
          )
        )}

        {tab==="moviles"&&(
          <div>
            <MovilesPanel
              moviles={moviles} setMoviles={setMoviles}
              emergencias={emergencias}
              onVerInventario={m=>setMovilInv(m)}
              onToast={toast}
            />
          </div>
        )}

        {tab==="personal"&&(
          <div>
            <div style={{display:"flex",justifyContent:"space-between",alignItems:"center",marginBottom:14,flexWrap:"wrap",gap:8}}>
              <span style={{color:"#888",fontSize:12,letterSpacing:2,textTransform:"uppercase"}}>Personal de Guardia — {personal.length}</span>
              <button onClick={()=>setMostrarAgrP(v=>!v)} style={{background:"#002200",border:"1px solid #004400",color:"#44cc44",padding:"7px 16px",borderRadius:4,cursor:"pointer",fontSize:12,fontFamily:"inherit",fontWeight:700}}>
                {mostrarAgrP?"✕ Cancelar":"+ Agregar Persona"}
              </button>
            </div>
            {mostrarAgrP&&(
              <div style={{background:"#0d1a00",border:"1px solid #334400",borderRadius:6,padding:14,marginBottom:14,display:"flex",gap:10,flexWrap:"wrap",alignItems:"flex-end"}}>
                <div style={{flex:2,minWidth:160}}><label style={lS}>Apellido y Nombre</label><input style={iS} placeholder="García, Juan" value={nuevoPersona.nombre} onChange={e=>setNuevoPersona(n=>({...n,nombre:e.target.value}))} onKeyDown={e=>e.key==="Enter"&&agregarPersona()}/></div>
                <div style={{flex:1,minWidth:130}}><label style={lS}>Categoría</label><select style={iS} value={nuevoPersona.categoria} onChange={e=>setNuevoPersona(n=>({...n,categoria:e.target.value}))}>{CATEGORIAS.map(c=><option key={c} value={c}>{c}</option>)}</select></div>
                <button onClick={agregarPersona} style={{background:"#004400",border:"1px solid #008800",color:"#44ff44",padding:"9px 20px",borderRadius:4,cursor:"pointer",fontSize:13,fontFamily:"inherit",fontWeight:700}}>✓ Confirmar</button>
              </div>
            )}
            <div style={{display:"grid",gridTemplateColumns:"repeat(auto-fill,minmax(240px,1fr))",gap:8}}>
              {personal.map(p=>(
                <div key={p.id} style={{background:"#111",border:`1px solid ${p.disponible?"#00330022":"#33000022"}`,borderLeft:`3px solid ${p.disponible?"#00cc00":"#555"}`,borderRadius:6,padding:12,display:"flex",justifyContent:"space-between",alignItems:"center",gap:8}}>
                  <div style={{flex:1,minWidth:0}}>
                    <div style={{color:p.disponible?"#eee":"#555",fontSize:13,fontWeight:600,whiteSpace:"nowrap",overflow:"hidden",textOverflow:"ellipsis"}}>{p.nombre}</div>
                    <div style={{color:"#555",fontSize:11}}>{p.categoria}</div>
                  </div>
                  <div style={{display:"flex",gap:5}}>
                    <button onClick={()=>setPersonal(prev=>prev.map(x=>x.id===p.id?{...x,disponible:!x.disponible}:x))} style={{background:p.disponible?"#001a00":"#1a1a1a",border:`1px solid ${p.disponible?"#004400":"#333"}`,color:p.disponible?"#00cc00":"#555",padding:"3px 8px",borderRadius:3,cursor:"pointer",fontSize:10,fontFamily:"inherit",whiteSpace:"nowrap"}}>
                      {p.disponible?"✓ DISP.":"✗ N/D"}
                    </button>
                    <button onClick={()=>quitarPersona(p.id)} style={{background:"#1a0000",border:"1px solid #440000",color:"#883333",padding:"3px 7px",borderRadius:3,cursor:"pointer",fontSize:12,fontFamily:"inherit"}}>✕</button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {tab==="historial"&&(
          <div>
            <div style={{marginBottom:12,color:"#888",fontSize:12,letterSpacing:2,textTransform:"uppercase"}}>Historial — {historial.length} registros</div>
            {historial.length===0?<div style={{...pS,textAlign:"center",color:"#444",padding:40}}><div style={{fontSize:32,marginBottom:8}}>📋</div>Sin incidentes en esta sesión</div>
              :historial.map(inc=>(
                <div key={inc.id} style={{...pS,marginBottom:10,borderLeft:"3px solid #444"}}>
                  <div style={{display:"flex",justifyContent:"space-between",flexWrap:"wrap",gap:8,marginBottom:6}}>
                    <div style={{display:"flex",gap:10,alignItems:"center",flexWrap:"wrap"}}>
                      <span style={{color:"#888",fontFamily:"'Courier New',monospace",fontSize:12}}>#{inc.numero}</span>
                      <span style={{color:"#ccc",fontWeight:600}}>{inc.tipo_servicio}</span>
                      <span style={{background:inc.via==="via500"?"#001133":"#001a00",color:inc.via==="via500"?"#4488ff":"#44dd44",border:`1px solid ${inc.via==="via500"?"#003366":"#004400"}`,padding:"1px 6px",borderRadius:3,fontSize:10,fontWeight:700}}>{inc.via==="via500"?"📞 Vía 500":"🏢 CEO"}</span>
                    </div>
                    <span style={{color:"#555",fontSize:12}}>{inc.hora_recepcion} → {inc.hora_cierre}</span>
                  </div>
                  <div style={{color:"#666",fontSize:12}}>📍 {inc.direccion}{inc.barrio?` — ${inc.barrio}`:""}</div>
                  {inc.via==="via500"&&inc.den_nombre&&<div style={{color:"#446699",fontSize:11,marginTop:2}}>👤 {inc.den_nombre}{inc.den_dni?` · DNI ${inc.den_dni}`:""}</div>}
                  <div style={{display:"flex",gap:6,marginTop:8,flexWrap:"wrap"}}>
                    {inc.timeline.map(t=><span key={t.evento} style={{background:"#1a1a1a",border:"1px solid #333",color:"#555",padding:"2px 8px",borderRadius:10,fontSize:10}}>{t.label} {t.hora}</span>)}
                  </div>
                  <div style={{marginTop:6,color:"#444",fontSize:11}}>🚒 {inc.moviles_asignados.length} móvil(es) · 👷 {inc.personal_asignado.length} bombero(s) · 📻 {inc.bitacora.length} entradas</div>
                </div>
              ))
            }
          </div>
        )}
      </div>

      {/* FAB */}
      <button onClick={()=>{setModalNueva(true);setTab("despacho");}} style={{position:"fixed",bottom:20,right:20,zIndex:500,width:60,height:60,borderRadius:"50%",background:"#ff4444",border:"none",color:"#fff",fontSize:24,cursor:"pointer",boxShadow:"0 0 20px rgba(255,68,68,0.6),0 4px 15px rgba(0,0,0,0.5)"}} title="Nueva Emergencia">🚨</button>

      <style>{`*{box-sizing:border-box;}::-webkit-scrollbar{width:6px;height:6px;}::-webkit-scrollbar-track{background:#0d0d0d;}::-webkit-scrollbar-thumb{background:#333;border-radius:3px;}select option{background:#111;}`}</style>
    </div>
  );
}