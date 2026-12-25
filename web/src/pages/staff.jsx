import { Link } from 'react-router-dom';
import { api } from '../api.js';
import { useApp } from '../app.jsx';
import { Avatar, ErrorView, Loading, PageHeader, useAsync } from '../ui.jsx';

export default function Staff() {
  const { t, names, me, site } = useApp();
  const { data, error, loading } = useAsync(() => api('/staff'), []);
  const canOpen = me.member || site.settings.membersPublic;
  return (
    <>
      <PageHeader icon="shield" title={names.staff} />
      <section className="content">
        {error ? <ErrorView error={error} /> : loading ? <Loading /> : data.groups.length === 0 ? <p className="muted">{t('staffEmpty')}</p> : data.groups.map((g) => (
          <div key={g.role.id} className="staff-group">
            <h3 style={g.role.color ? { color: g.role.color } : undefined}>{g.role.name} <span className="muted">— {g.members.length}</span></h3>
            <div className="grid members">
              {g.members.map((m) => {
                const inner = <><Avatar src={m.avatar} size={56} /><strong>{m.name}</strong></>;
                return canOpen
                  ? <Link key={m.id} to={`/members/${m.id}`} className="card member-card" style={{ '--c': g.role.color }}>{inner}</Link>
                  : <div key={m.id} className="card member-card">{inner}</div>;
              })}
            </div>
          </div>
        ))}
      </section>
    </>
  );
}
