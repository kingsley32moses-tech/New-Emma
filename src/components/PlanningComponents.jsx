import React, {useEffect, useState} from 'react';
import {CalendarDays, ChevronLeft, ChevronRight, ChevronDown, Flower2, Check, Plus, Send, CheckCircle2} from 'lucide-react';

const money = value => 'MK ' + Number(value || 0).toLocaleString('en-US');

export function Stat({icon: Icon, label, value, sub}) {
  return <div className="stat-card"><div className="stat-icon"><Icon size={18}/></div><span>{label}</span><b>{value}</b>{sub && <small>{sub}</small>}</div>;
}

export function Status({status}) {
  const cls = ['Approved','Confirmed','Completed','Accepted'].includes(status) ? 'approved' : status === 'Draft' ? 'draft' : status === 'Declined' ? 'declined' : 'pending';
  return <span className={`status-pill ${cls}`}><i/>{status}</span>;
}

export function EventRow({event, onClick}) {
  return <button className="event-row" onClick={onClick}><div className="event-date-icon"><CalendarDays size={17}/></div><div className="event-row-copy"><b>{event.name}</b><small>{event.date || 'Date to be confirmed'} · {event.venue || 'Venue to be confirmed'}</small></div><Status status={event.status}/><ChevronRight size={16}/></button>;
}

export function MiniCalendar({events, large=false}) {
  const [month, setMonth] = useState(() => new Date(new Date().getFullYear(), new Date().getMonth(), 1));
  const year = month.getFullYear(), m = month.getMonth(), first = new Date(year, m, 1).getDay(), days = new Date(year, m + 1, 0).getDate();
  const names = ['Sun','Mon','Tue','Wed','Thu','Fri','Sat'];
  const dateEvents = day => events.filter(event => event.date === `${year}-${String(m+1).padStart(2,'0')}-${String(day).padStart(2,'0')}`);
  const hasConfirmed = day => dateEvents(day).some(event => event.status === 'Confirmed');
  const hasPending = day => dateEvents(day).some(event => ['Submitted','Under review','Quote prepared','Awaiting customer confirmation','Cancellation requested'].includes(event.status));
  return <div className={`mini-calendar ${large?'large':''}`}><div className="cal-top"><b>{month.toLocaleString('en',{month:'long',year:'numeric'})}</b><div><button aria-label="Previous month" onClick={() => setMonth(new Date(year,m-1,1))}><ChevronLeft size={16}/></button><button aria-label="Next month" onClick={() => setMonth(new Date(year,m+1,1))}><ChevronRight size={16}/></button></div></div><div className="cal-grid">{names.map(name => <span className="day-name" key={name}>{name}</span>)}{Array.from({length:first},(_,i) => <span key={`empty-${i}`}/>)}{Array.from({length:days},(_,i) => {const day=i+1,confirmed=hasConfirmed(day),pending=hasPending(day);return <button key={day} className={`${confirmed?'confirmed-event':pending?'has-event':''} ${day===new Date().getDate()&&m===new Date().getMonth()&&year===new Date().getFullYear()?'today':''}`} title={confirmed?'Confirmed booking':pending?'Requested date — awaiting confirmation':''} aria-label={`${day}${confirmed?', confirmed booking':pending?', requested date not confirmed':''}`}>{day}{(confirmed||pending)&&<i/>}</button>;})}</div></div>;
}

export function ProductCard({p, selected, onToggle}) {
  const hasPrice = p.price !== null && p.price !== undefined && Number.isFinite(Number(p.price));
  return <article className={`product-card ${selected?'is-selected':''}`}><button className="product-image" onClick={onToggle} aria-label={`${selected?'Remove':'Add'} ${p.name}`}><img src={p.img} onError={e => {e.currentTarget.onerror=null;e.currentTarget.src='/images/celebration-fallback.svg';}} alt={p.name} loading="lazy"/><span className="add-product">{selected?<Check size={17}/>:<Plus size={17}/>}</span></button><div className="product-info"><small>{p.cat}</small><b>{p.name}</b><p>{p.desc}</p><div><strong>{hasPrice?money(p.price):'Price on request'}</strong><button onClick={onToggle}>{selected?'Remove':'Add to event'}</button></div></div></article>;
}

export function MessageComposer({notify, api, token, userId, eventId}) {
  const [msgs,setMsgs]=useState([]), [value,setValue]=useState(''), [busy,setBusy]=useState(false);
  const headers={Authorization:`Bearer ${token}`,'Content-Type':'application/json'};
  useEffect(()=>{let live=true;setMsgs([]);if(!eventId)return;const load=()=>fetch(`${api}/api/messages/${eventId}`,{headers:{Authorization:`Bearer ${token}`}}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||'Could not load messages.');if(live)setMsgs(data.messages||[]);}).catch(error=>{if(live)notify(error.message);});load();const timer=window.setInterval(load,15000);return()=>{live=false;window.clearInterval(timer);};},[eventId,token]);
  const send=async event=>{event.preventDefault();if(!value.trim()||busy)return;setBusy(true);try{const response=await fetch(`${api}/api/messages/${eventId}`,{method:'POST',headers,body:JSON.stringify({body:value.trim()})});const data=await response.json();if(!response.ok)throw new Error(data.error||'Message could not be sent.');setMsgs(current=>[...current,data.message]);setValue('');}catch(error){notify(error.message);}finally{setBusy(false);}};
  return <div className="chat-area"><div className="chat-head"><div className="avatar"><Flower2 size={17}/></div><div><b>Maison Événement team</b><small>Private event conversation · Messages are saved</small></div></div><div className="chat-messages">{msgs.length?msgs.map((message,index)=><div className={`chat-bubble ${message.senderId===userId?'mine':''}`} key={message.id||index}>{message.body}<small>{new Date(message.createdAt).toLocaleString()}</small></div>):<div className="empty-state"><b>Your conversation starts here</b><p>Send a question or an update about this event.</p></div>}</div><form className="chat-input" onSubmit={send}><input value={value} onChange={event=>setValue(event.target.value)} placeholder="Write a message about your event..." maxLength="5000"/><button className="btn dark" type="submit" disabled={busy||!value.trim()}>{busy?'Sending…':<><Send size={16}/> Send</>}</button></form></div>;
}
