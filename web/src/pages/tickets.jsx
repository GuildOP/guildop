import { useCallback, useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { DiscordText } from '../discord-preview.jsx';
import { Avatar, ErrorView, Loading, fmtDate, fmtDateTime, useAsync, useTitle } from '../ui.jsx';

const num = (n) => `#${String(n).padStart(4, '0')}`;
const DOT = { low: '🟢', normal: '🔵', high: '🟠', urgent: '🔴' };
const Status = ({ closed }) => { const { L } = useApp(); return <span className={`tk-state${closed ? '' : ' open'}`}>{closed ? L('Closed') : L('Open')}</span>; };

// ---- The list, in the dashboard --------------------------------------------------
export function TicketList() {
  const { L, me } = useApp();
  useTitle(L('Tickets'));
  const servers = useAsync(() => api('/tickets/servers'), []);
  const [picked, setPicked] = useState(null);
  if (servers.loading) return <Loading />;
  if (servers.error && servers.error.status !== 404) return <ErrorView error={servers.error} />;
  if (!servers.data?.length) return <><h2>{L('Tickets')}</h2><p className="muted">{L('Install the Tickets module to use this page.')} {me.admin && <Link to="/admin/store">{L('Open the store')}</Link>}</p></>;
  const gid = picked ?? servers.data[0].id;
  return (
    <>
      <h2>{L('Tickets')}</h2>
      {servers.data.length > 1 && <div className="row">{servers.data.map((g) => <button key={g.id} className={`btn ${g.id === gid ? 'primary' : 'ghost'}`} onClick={() => setPicked(g.id)}>{g.name}</button>)}</div>}
      <Tickets key={gid} gid={gid} />
    </>
  );
}

function Tickets({ gid }) {
  const { L, me, locale } = useApp();
  const [view, setView] = useState('open');
  const [typed, setTyped] = useState('');
  const [q, setQ] = useState('');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const asked = useRef(0); // an answer that comes late does not replace a newer one
  useEffect(() => { const wait = setTimeout(() => setQ(typed), 300); return () => clearTimeout(wait); }, [typed]);
  const load = useCallback(async (before) => {
    const mine = ++asked.current;
    try {
      const r = await api(`/tickets?guild=${gid}&view=${view}&q=${encodeURIComponent(q)}${before ? `&before=${before}` : ''}`);
      if (mine === asked.current) { setData((old) => (before ? { ...r, items: [...old.items, ...r.items] } : r)); setError(null); }
    } catch (e) { if (mine === asked.current) setError(e); }
  }, [gid, view, q]);
  useEffect(() => { load(); }, [load]);
  if (error) return <ErrorView error={error} />;
  if (!data) return <Loading />;
  const kept = data.keepDays === 0 ? L('Transcripts are not kept.') : data.keepDays < 0 ? L('Transcripts are kept forever.') : L('Transcripts are deleted {n} days after closing.', { n: data.keepDays });
  return (
    <>
      <div className="mt-bar">
        <div className="seg" role="group">
          {[['open', L('Open')], ['closed', L('Closed')], ['kept', L('Transcripts')]].map(([k, label]) => <button key={k} className={view === k ? 'on' : ''} aria-pressed={view === k} onClick={() => setView(k)}>{label} <em>{data.counts[k]}</em></button>)}
        </div>
        <input className="input mt-search" type="search" value={typed} onChange={(e) => setTyped(e.target.value)} placeholder={L('Number, member or type…')} aria-label={L('Number, member or type…')} />
      </div>
      {view === 'kept' && <p className="muted">{kept} {me.admin && <Link to="/admin/modules">{L('Change it in the Tickets module.')}</Link>}</p>}
      <div className="tk-list">
        {data.items.map((x) => (
          <Link key={x.id} to={`/admin/tickets/${x.id}`} className="tk-row">
            <Avatar src={x.user.avatar} size={36} />
            <span className="tk-who"><strong>{x.user.name}</strong><small>{num(x.number)}{x.type && ` · ${x.type}`}</small></span>
            <span className="tk-extra">
              {!x.closed && <span title={L('Priority')}>{DOT[x.priority]}</span>}
              {x.claimed && <span className="tk-by">🙋 {x.claimed.name}</span>}
              {view === 'closed' && x.kept && <span className="tk-by">📄 {L('Transcript')}</span>}
              {view === 'kept' && x.goneAt && <span className="tk-by">{L('Deleted on {date}', { date: fmtDate(x.goneAt, locale) })}</span>}
              <time dateTime={new Date(x.createdAt * 1000).toISOString()}>{fmtDate(x.closedAt ?? x.createdAt, locale)}</time>
            </span>
          </Link>
        ))}
      </div>
      {!data.items.length && <p className="tk-none muted">{q ? L('Nothing found.') : view === 'open' ? L('No open ticket.') : L('Nothing here yet.')}</p>}
      {data.more && <button className="btn ghost" onClick={() => load(data.items.at(-1).id)}>{L('Show more')}</button>}
    </>
  );
}

// ---- One ticket --------------------------------------------------------------------
// From the link of a private message or of the log: on its own, outside of the dashboard.
export default function TicketPage() { return <section className="content"><Ticket /></section>; }

export function Ticket({ back }) {
  const { id } = useParams();
  const { L, locale } = useApp();
  const go = useNavigate();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);
  const [bad, setBad] = useState('');
  const working = useRef(false);
  useTitle(data ? `${num(data.number)}${data.type ? ` · ${data.type}` : ''}` : L('Tickets'));

  const load = useCallback(() => api(`/tickets/${id}`).then((r) => { if (!working.current) { setData(r); setError(null); } }, (e) => { if (!working.current) setError(e); }), [id]);
  useEffect(() => { setData(null); setBad(''); load(); }, [load]);
  // An open ticket is live: new messages come by themselves while the page is on screen.
  const open = data && !data.closed;
  useEffect(() => {
    if (!open) return;
    const timer = setInterval(() => { if (!document.hidden) load(); }, 6000);
    return () => clearInterval(timer);
  }, [open, load]);

  // Returns whether it worked, so a form knows if it can be emptied.
  const act = async (action, body = {}) => {
    working.current = true; setBusy(true); setBad('');
    try {
      const { ticket } = await api(`/tickets/${id}/${action}`, { method: 'POST', body });
      if (ticket) setData(ticket); else if (back) go(back); // moved to a type this person does not handle
      return true;
    } catch (e) { setBad(e.data?.message ?? L('That did not work. Try again.')); return false; } finally { working.current = false; setBusy(false); }
  };

  if (error && !data) return <ErrorView error={error} />;
  if (!data) return <Loading />;
  const { staff } = data;
  return (
    <>
      {back && <Link to={back} className="tk-back">‹ {L('All tickets')}</Link>}
      <header className="tk-head">
        <h1>{num(data.number)}{data.type && ` · ${data.type}`}</h1><Status closed={data.closed} />
        <div className="spacer" />
        {data.link && <a className="btn" href={data.link} target="_blank" rel="noopener noreferrer">{L('Open in Discord')}</a>}
        {staff && data.closed && <button className="btn success" disabled={busy} onClick={() => act('restore')}>{L('Restore the ticket')}</button>}
      </header>
      {bad && <p className="bad" role="alert">{bad}</p>}
      <div className="tk-page">
        <div className="tk-talk">
          <Talk data={data} act={act} busy={busy} />
          {staff && open && (staff.room ? <Compose act={act} busy={busy} /> : <p className="muted">{L('The channel of this ticket is gone. Close it, then restore it to make a new one.')}</p>)}
        </div>
        <aside className="tk-side">
          <Details data={data} act={act} busy={busy} />
          {data.answers.length > 0 && <section><h2>{L('Answers')}</h2><dl>{data.answers.map((a, n) => <div key={n}><dt>{a.q}</dt><dd>{a.a ? <DiscordText names={data.names}>{a.a}</DiscordText> : '—'}</dd></div>)}</dl></section>}
          {staff && <Notes notes={staff.notes} lead={staff.lead} act={act} busy={busy} />}
          {data.history.length > 0 && (
            <section><h2>{L('Other tickets of this member')}</h2>
              <ul className="tk-past">{data.history.map((x) => <li key={x.id}><Link to={back ? `${back}/${x.id}` : `/t/tickets/${x.id}`}>{num(x.number)}{x.type && ` · ${x.type}`}</Link> <small className="muted">{fmtDate(x.createdAt, locale)}</small></li>)}</ul>
            </section>
          )}
        </aside>
      </div>
    </>
  );
}

function Talk({ data, act, busy }) {
  const { L, locale } = useApp();
  const [edit, setEdit] = useState(null); // { id, text }
  const box = useRef(null);
  const count = data.messages.length;
  const last = useRef(0);
  // Follows the conversation, unless the reader went up to read something older.
  useEffect(() => {
    const el = box.current;
    if (!data.closed && count !== last.current && (last.current === 0 || el.scrollHeight - el.scrollTop - el.clientHeight < 400)) el.scrollTop = el.scrollHeight;
    last.current = count;
  }, [count, data.closed]);
  // Messages of one person in a row share one name, like in Discord.
  const groups = [];
  for (const m of data.messages) {
    const g = groups.at(-1);
    if (g && g[0].by === m.by && g[0].bot === m.bot && m.at - g.at(-1).at < 420) g.push(m); else groups.push([m]);
  }
  const can = data.staff && !data.closed && data.staff.room;
  return (
    <>
      {data.staff?.noText && <p className="alert">{L('What members write is hidden from the bot. Add MESSAGE_CONTENT=1 to its settings file and turn on "Message Content Intent" on the Discord developer site.')}</p>}
      <div className="lp transcript" ref={box} tabIndex={0} role="log" aria-label={L('Conversation')}>
        {data.cut && <p className="dp-note">{L('Only the last 100 messages are shown here.')}</p>}
        {groups.map((g) => (
          <article className="dc-msg" key={g[0].id}>
            <Avatar src={g[0].avatar} />
            <div className="dc-body">
              <div className="dc-head"><strong>{g[0].name}</strong>{g[0].bot && <span className="dc-badge">APP</span>} <time dateTime={new Date(g[0].at * 1000).toISOString()}>{fmtDateTime(g[0].at, locale)}</time></div>
              {g.map((m) => (edit?.id === m.id ? (
                <form key={m.id} className="tk-edit" onSubmit={async (e) => { e.preventDefault(); if (await act('editReply', { message: m.id, text: edit.text })) setEdit(null); }}>
                  <textarea className="input" rows={3} maxLength={1800} autoFocus value={edit.text} onChange={(e) => setEdit({ id: m.id, text: e.target.value })} aria-label={L('Your answer')} />
                  <div className="row"><button className="btn primary" disabled={busy || !edit.text.trim()}>{L('Save')}</button><button type="button" className="btn ghost" onClick={() => setEdit(null)}>{L('Cancel')}</button></div>
                </form>
              ) : (
                <div key={m.id} className="tk-msg">
                  {m.text && <DiscordText names={data.names}>{m.text}</DiscordText>}
                  {m.files.map((f) => <p key={f.url}><a href={f.url} target="_blank" rel="noopener noreferrer">📎 {f.name}</a></p>)}
                  {can && m.site && (m.mine || data.staff.lead) && (
                    <span className="tk-tools">
                      {m.mine && <button type="button" onClick={() => setEdit({ id: m.id, text: m.text })}>{L('Edit')}</button>}
                      <button type="button" disabled={busy} onClick={() => confirm(L('Delete this answer in Discord too?')) && act('deleteReply', { message: m.id })}>{L('Delete')}</button>
                    </span>
                  )}
                </div>
              )))}
            </div>
          </article>
        ))}
        {!groups.length && <p className="dp-note">{data.closed ? L('No transcript was kept for this ticket.') : L('Nothing was written here.')}</p>}
      </div>
    </>
  );
}

function Compose({ act, busy }) {
  const { L } = useApp();
  const [text, setText] = useState('');
  const send = async (e) => { e?.preventDefault(); if (text.trim() && !busy && await act('reply', { text })) setText(''); };
  return (
    <form className="tk-write" onSubmit={send}>
      <textarea className="input" rows={3} maxLength={1800} value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => { if (e.key === 'Enter' && (e.ctrlKey || e.metaKey)) send(); }} placeholder={L('Answer as the staff. Your name is shown under the message.')} aria-label={L('Your answer')} />
      <button className="btn primary" disabled={busy || !text.trim()}>{L('Send')}</button>
    </form>
  );
}

function Details({ data, act, busy }) {
  const { L, locale, me } = useApp();
  const { staff } = data;
  const [reason, setReason] = useState(data.reason ?? '');
  const [closing, setClosing] = useState(false);
  useEffect(() => { setReason(data.reason ?? ''); setClosing(false); }, [data.id, data.closed, data.reason]);
  const row = (label, value) => value && <div><dt>{label}</dt><dd>{value}</dd></div>;
  const mine = staff && data.claimed?.id === me.user?.id;
  return (
    <section>
      <h2>{L('Details')}</h2>
      <dl>
        {row(L('Opened by'), <span className="tk-user"><Avatar src={data.user.avatar} size={22} /> {data.user.name}</span>)}
        {row(L('Server'), data.server)}
        {row(L('Opened'), fmtDateTime(data.createdAt, locale))}
        {row(L('Closed'), data.closed && data.closedAt && `${fmtDateTime(data.closedAt, locale)}${data.closedBy ? ` · ${data.closedBy.name}` : ''}`)}
        {row(L('Transcript deleted on'), data.goneAt && fmtDate(data.goneAt, locale))}
        {!staff && row(L('Handled by'), data.claimed?.name)}
        {!staff && row(L('Reason'), data.reason)}
      </dl>
      {staff && (
        <div className="tk-form">
          <label>{L('Type')}<select className="input" disabled={busy} value={staff.typeKey} onChange={(e) => act('edit', { type: e.target.value })}>{staff.types.map((x) => <option key={x.key} value={x.key}>{x.label}</option>)}</select></label>
          <label>{L('Priority')}<select className="input" disabled={busy} value={data.priority} onChange={(e) => act('edit', { priority: e.target.value })}>{staff.priorities.map((p) => <option key={p.key} value={p.key}>{p.emoji} {L(p.name)}</option>)}</select></label>
          <label>{L('Handled by')}<select className="input" disabled={busy} value={data.claimed?.id ?? ''} onChange={(e) => act('edit', { claimed: e.target.value || null })}>
            <option value="">{L('Nobody')}</option>
            {data.claimed && !staff.people.some((p) => p.id === data.claimed.id) && <option value={data.claimed.id}>{data.claimed.name}</option>}
            {staff.people.map((p) => <option key={p.id} value={p.id}>{p.name}</option>)}
          </select></label>
          {!data.closed && !mine && staff.people.some((p) => p.id === me.user?.id) && <button type="button" className="btn success" disabled={busy} onClick={() => act('edit', { claimed: me.user.id })}>{L('Take it')}</button>}
          {data.closed ? (
            <form onSubmit={(e) => { e.preventDefault(); act('edit', { reason }); }}>
              <label>{L('Reason')}<input className="input" maxLength={500} value={reason} onChange={(e) => setReason(e.target.value)} /></label>
              {reason !== (data.reason ?? '') && <button className="btn primary" disabled={busy}>{L('Save')}</button>}
            </form>
          ) : closing ? (
            <form onSubmit={(e) => { e.preventDefault(); act('close', { reason }); }}>
              <label>{L('Reason (optional)')}<input className="input" maxLength={500} autoFocus value={reason} onChange={(e) => setReason(e.target.value)} /></label>
              <div className="row"><button className="btn danger" disabled={busy}>{L('Close the ticket')}</button><button type="button" className="btn ghost" onClick={() => setClosing(false)}>{L('Cancel')}</button></div>
            </form>
          ) : <button type="button" className="btn danger" onClick={() => setClosing(true)}>{L('Close the ticket')}</button>}
        </div>
      )}
    </section>
  );
}

function Notes({ notes, lead, act, busy }) {
  const { L, locale } = useApp();
  const [text, setText] = useState('');
  return (
    <section>
      <h2>{L('Staff notes')}</h2>
      <p className="muted">{L('The member never sees them.')}</p>
      {notes.map((n) => (
        <div key={n.id} className="tk-note"><small className="muted">{n.by.name} · {fmtDateTime(n.at, locale)}{(n.mine || lead) && <button type="button" disabled={busy} onClick={() => act('deleteNote', { note: n.id })}>{L('Delete')}</button>}</small><p>{n.text}</p></div>
      ))}
      <form onSubmit={async (e) => { e.preventDefault(); if (await act('note', { text })) setText(''); }}>
        <textarea className="input" rows={2} maxLength={1000} value={text} onChange={(e) => setText(e.target.value)} placeholder={L('Write a note…')} aria-label={L('Write a note…')} />
        <button className="btn" disabled={busy || !text.trim()}>{L('Add the note')}</button>
      </form>
    </section>
  );
}
