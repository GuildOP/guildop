// GitHub events -> Discord embeds. Commits and merged pull requests go to the changelog channel,
// published releases go to the patch notes channel.

const COLOR = 0xd97757;
const LIMIT = 4000; // embed description max is 4096

const plural = (n, one, many) => `${n} ${n === 1 ? one : many}`;
const unix = (iso) => Math.floor(new Date(iso).getTime() / 1000);

// Commit message -> title and blocks. Git wraps lines at about 72 characters, so continuation
// lines are joined back into their paragraph or bullet. Trailers such as Co-Authored-By are dropped.
export function parseMessage(message) {
  const lines = message.replace(/\r/g, '').split('\n');
  const title = lines.shift().trim();
  const blocks = [];
  for (const raw of lines) {
    const line = raw.trimEnd();
    if (/^(co-authored-by|signed-off-by):/i.test(line.trim())) continue;
    if (!line.trim()) {
      blocks.push(null);
      continue;
    }
    const bullet = line.match(/^\s*[-*]\s+(.*)$/);
    const last = blocks.at(-1);
    if (bullet) blocks.push({ bullet: true, text: bullet[1] });
    else if (last) last.text += ` ${line.trim()}`;
    else blocks.push({ bullet: false, text: line.trim() });
  }
  return { title, blocks: blocks.filter(Boolean) };
}

function commitSection(c) {
  const { title, blocks } = parseMessage(c.message);
  const body = blocks.map((b) => (b.bullet ? `- ${b.text}` : `> ${b.text}`)).join('\n');
  const author = c.author?.username ?? c.author?.name ?? '?';
  const files = `\`+${c.added?.length ?? 0}\` \`~${c.modified?.length ?? 0}\` \`-${c.removed?.length ?? 0}\``;
  return [`### [\`${c.id.slice(0, 7)}\`](${c.url}) ${title}`, body, `-# ${author} · ${files} · <t:${unix(c.timestamp)}:R>`].filter(Boolean).join('\n');
}

const sender = (p) => ({ name: p.sender?.login ?? 'GitHub', url: p.sender?.html_url, icon_url: p.sender?.avatar_url });
const message = (embed) => ({ embeds: [embed], allowed_mentions: { parse: [] } });

function renderPush(p) {
  const commits = p.commits ?? [];
  const branch = p.ref.replace(/^refs\/heads\//, '');
  const sections = [];
  let length = 0;
  for (const c of commits) {
    const section = commitSection(c);
    if (length + section.length + 2 > LIMIT - 200) break;
    sections.push(section);
    length += section.length + 2;
  }
  const hidden = commits.length - sections.length;
  if (hidden > 0) sections.push(`-# … ${plural(hidden, 'more commit', 'more commits')} · [compare](${p.compare})`);
  return message({
    color: COLOR,
    author: sender(p),
    title: `${p.repository.full_name} · ${branch}${p.forced ? ' (force push)' : ''} · ${plural(commits.length, 'commit', 'commits')}`.slice(0, 256),
    url: p.compare,
    description: sections.join('\n\n').slice(0, 4096),
    footer: { text: `${p.repository.full_name}@${branch}` },
    timestamp: p.head_commit?.timestamp ?? new Date().toISOString(),
  });
}

function renderMergedPull(p) {
  const pr = p.pull_request;
  return message({
    color: 0x8957e5,
    author: { name: pr.user?.login ?? 'GitHub', url: pr.user?.html_url, icon_url: pr.user?.avatar_url },
    title: `Merged: ${pr.title} (#${pr.number})`.slice(0, 256),
    url: pr.html_url,
    description: (pr.body ?? '').slice(0, 1500),
    footer: { text: `${p.repository.full_name} · +${pr.additions ?? 0} −${pr.deletions ?? 0} in ${plural(pr.changed_files ?? 0, 'file', 'files')}` },
    timestamp: pr.merged_at ?? new Date().toISOString(),
  });
}

function renderRelease(p) {
  const r = p.release;
  return message({
    color: 0x3fb950,
    author: sender(p),
    title: `${p.repository.name} ${r.name || r.tag_name}`.slice(0, 256),
    url: r.html_url,
    description: (r.body || 'No release notes.').slice(0, 4000),
    footer: { text: `${p.repository.full_name} · ${r.tag_name}${r.prerelease ? ' · pre-release' : ''}` },
    timestamp: r.published_at ?? new Date().toISOString(),
  });
}

// Returns { target: 'changelog' | 'releases', body } or null when the event is not worth a message.
export function renderEvent(event, p) {
  if (event === 'push' && p.commits?.length && p.ref?.startsWith('refs/heads/') && !p.deleted) return { target: 'changelog', body: renderPush(p) };
  if (event === 'pull_request' && p.action === 'closed' && p.pull_request?.merged) return { target: 'changelog', body: renderMergedPull(p) };
  if (event === 'release' && p.action === 'published' && !p.release?.draft) return { target: 'releases', body: renderRelease(p) };
  return null;
}
