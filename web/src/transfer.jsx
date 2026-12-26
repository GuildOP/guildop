import { useState } from 'react';
import { api } from './api.js';
import { useApp } from './app.jsx';
import { fmtDate } from './ui.jsx';

const HOSTING = 'https://guildop.xyz/host';

// The bot leaves this server at the end of the trial.
export function TrialNotice({ guild }) {
  const { L, locale } = useApp();
  if (!guild.trialEnds) return null;
  return (
    <div className="card pad trial">
      <div><b>{L('Trial until {date}').replace('{date}', fmtDate(guild.trialEnds, locale))}</b><p>{L('Then the bot leaves and everything about this server is erased. Save your settings first: your own bot starts with them.')}</p></div>
      <div className="row"><a className="btn success" href={`/api/admin/guilds/${guild.id}/settings-file`} download>{L('Save my settings')}</a><a className="btn" href={HOSTING}>{L('Get your own bot')}</a></div>
    </div>
  );
}

// Settings of this server, to and from a file.
export function Transfer({ guild, onDone }) {
  const { L } = useApp();
  const [state, setState] = useState(null); // 'busy', { error } or the answer
  const send = async (e) => {
    const file = e.target.files[0];
    e.target.value = '';
    if (!file || !confirm(L('The settings in this file replace the ones of this server. Continue?'))) return;
    setState('busy');
    try {
      let body;
      try { body = JSON.parse(await file.text()); } catch { throw new Error(L('This is not a settings file of GuildOP.')); }
      setState(await api(`/admin/guilds/${guild.id}/settings-file`, { method: 'POST', body }));
      onDone();
    } catch (err) { setState({ error: err.data?.message ?? err.message }); }
  };
  return (
    <section className="card pad transfer">
      <h3>{L('Move your settings')}</h3>
      <p className="muted">{L('Going from the trial to your own bot, or to another host? Save the settings here, then open the file on the other dashboard. Passwords and API keys are not in the file.')}</p>
      <div className="row">
        <a className="btn" href={`/api/admin/guilds/${guild.id}/settings-file`} download>{L('Save my settings')}</a>
        <label className={`btn${state === 'busy' ? ' off' : ''}`}>{state === 'busy' ? L('One moment…') : L('Open a settings file')}<input type="file" accept=".json,application/json" className="sr-file" disabled={state === 'busy'} onChange={send} /></label>
      </div>
      <div role="status">
        {state?.error && <p className="bad">{state.error}</p>}
        {state?.done && <>
          <p className="ok">✓ {L('Modules set up: {n}').replace('{n}', state.done.length)}{state.embeds > 0 && ` · ${L('Embeds: {n}').replace('{n}', state.embeds)}`}</p>
          {state.failed.length > 0 && <ul>{state.failed.map((f) => <li key={f.title}><b>{f.title}</b>: {f.why}</li>)}</ul>}
          {state.secrets.length > 0 && <p>{L('Type the passwords and API keys again in: {list}').replace('{list}', state.secrets.join(', '))}</p>}
          <p>{L('Post your panels again (tickets, roles, verification): a message belongs to the bot that sent it. Then remove the old bot from your server, so nothing is done twice.')}</p>
        </>}
      </div>
    </section>
  );
}
