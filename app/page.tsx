"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Product={id:number;name:string;barcode:string;price:number;starting:number;sold:number};
type Event={id:number;product_name:string;delta:number;action:string;created_at:string};
type State={products:Product[];events:Event[]};
const demoProducts=["Thin Mints","Samoas","Tagalongs","Trefoils","Do-Si-Dos","Adventurefuls","Lemon-Ups","Toffee-tastic","ExploreMores"].map((name,index)=>({id:index+1,name,barcode:`81000${index+1}`,price:6,starting:24,sold:0}));

const money=(value:number)=>new Intl.NumberFormat("en-US",{style:"currency",currency:"USD"}).format(value);

export default function Home(){
  const [data,setData]=useState<State>({products:[],events:[]});
  const [scan,setScan]=useState(""); const [message,setMessage]=useState("Ready for first scan");
  const [theme,setTheme]=useState("dark"); const [admin,setAdmin]=useState(false);
  const input=useRef<HTMLInputElement>(null);
  const load=async()=>{try{const r=await fetch("/api/state");const j=await r.json();if(r.ok)setData(j);else{setData({products:demoProducts,events:[]});setMessage("Demo inventory loaded; shared data connects after deployment")}}catch{setData({products:demoProducts,events:[]});setMessage("Demo inventory loaded")}};
  useEffect(()=>{const saved=localStorage.getItem("booth-theme")||"dark";document.documentElement.dataset.theme=saved;void Promise.resolve().then(load);input.current?.focus();
    const timer=setInterval(load,5000);return()=>clearInterval(timer)},[]);
  useEffect(()=>{document.documentElement.dataset.theme=theme;localStorage.setItem("booth-theme",theme)},[theme]);
  const act=async(action:string,extra:Record<string,unknown>={})=>{
    const r=await fetch("/api/state",{method:"POST",headers:{"content-type":"application/json"},body:JSON.stringify({action,...extra})});
    const j=await r.json(); if(r.ok){setData(j);setMessage(action==="scan"?"Sale recorded":"Booth updated")}else setMessage(j.error);
    setScan("");input.current?.focus();
  };
  const totals=useMemo(()=>({boxes:data.products.reduce((a,p)=>a+p.sold,0),
    revenue:data.products.reduce((a,p)=>a+p.sold*p.price,0),
    remaining:data.products.reduce((a,p)=>a+Math.max(0,p.starting-p.sold),0)}),[data]);
  const exportCsv=()=>{const rows=[["Time","Cookie","Change","Status"],...data.events.map(e=>[e.created_at,e.product_name,String(e.delta),e.action])];
    const blob=new Blob([rows.map(r=>r.map(v=>`"${v.replaceAll('"','""')}"`).join(",")).join("\n")],{type:"text/csv"});
    const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download="cookie-booth-audit.csv";a.click();URL.revokeObjectURL(a.href)};
  return <main>
    <header><div><p className="eyebrow">Troop 130 · Live booth ledger</p><h1>Cookie Booth <span>Command Center</span></h1></div>
      <nav><button onClick={()=>document.documentElement.requestFullscreen?.()}>Kiosk</button><button onClick={()=>setTheme(theme==="dark"?"light":"dark")}>{theme==="dark"?"Light":"Dark"}</button><button onClick={()=>setAdmin(!admin)}>{admin?"Done":"Admin"}</button></nav></header>
    <section className="hero">
      <form onSubmit={e=>{e.preventDefault();act("scan",{barcode:scan.trim()})}}>
        <label htmlFor="scan">SCAN A COOKIE BOX</label><div className="scanbar"><input ref={input} id="scan" value={scan} onChange={e=>setScan(e.target.value)} placeholder="Scan barcode or enter code…" autoComplete="off"/><button>Record sale</button></div>
        <p className="status"><i/> {message}</p>
      </form>
      <div className="totals"><article><small>Boxes sold</small><strong>{totals.boxes}</strong></article><article><small>Revenue</small><strong>{money(totals.revenue)}</strong></article><article><small>Boxes left</small><strong>{totals.remaining}</strong></article></div>
    </section>
    <section className="inventory"><div className="sectionhead"><div><p className="eyebrow">Live inventory</p><h2>Every flavor, one glance</h2></div><div><button onClick={()=>act("undo")}>↶ Undo last sale</button><button onClick={exportCsv}>Export audit</button></div></div>
      <div className="grid">{data.products.map((p,index)=>{const left=Math.max(0,p.starting-p.sold);const pct=p.starting?left/p.starting*100:0;return <article className={`cookie ${left<=5?"low":""}`} key={p.id}>
        <div className={`badge b${index%5}`}>{p.name.slice(0,2).toUpperCase()}</div><div className="cookieTitle"><h3>{p.name}</h3><span>{p.barcode}</span></div>
        <div className="count"><strong>{left}</strong><small>remaining</small></div><div className="meter"><i style={{width:`${pct}%`}}/></div>
        <dl><div><dt>Sold</dt><dd>{p.sold}</dd></div><div><dt>Start</dt><dd>{admin?<input type="number" defaultValue={p.starting} onBlur={e=>act("inventory",{id:p.id,value:Number(e.target.value)})}/>:p.starting}</dd></div><div><dt>Price</dt><dd>{admin?<input type="number" step=".25" defaultValue={p.price} onBlur={e=>act("price",{id:p.id,value:Number(e.target.value)})}/>:money(p.price)}</dd></div></dl>
        {left<=5&&<p className="alert">Low inventory</p>}</article>})}</div>
    </section>
    <footer><span>Auto-syncing every 5 seconds across booth devices</span>{admin&&<button className="danger" onClick={()=>confirm("Reset all sales?")&&act("reset")}>Reset booth</button>}</footer>
  </main>
}
