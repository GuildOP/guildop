// Whole pages to start from. Links stay empty: a button without a link is only shown in the editor.
const go = { en: 'See it' };
const card = (title, more = {}) => ({ title, price: '', text: '', image: '', label: go, url: '', ...more });
const link = (label) => ({ label, url: '' });
const banner = (title, text, label = '') => ({ type: 'banner', title, text, image: '', label, url: '' });
const discord = { type: 'discord', title: '', text: { en: 'Come and say hello, everyone is welcome.' } };

export const KITS = [
  { name: { en: 'Merch store' }, title: { en: 'Store' }, blocks: [
    banner({ en: 'Wear our colors' }, { en: 'Every purchase helps to keep the server alive.' }, { en: 'Visit the store' }),
    { type: 'cards', items: [card({ en: 'T-shirt' }, { price: '25 $' }), card({ en: 'Hoodie' }, { price: '45 $' }), card({ en: 'Mug' }, { price: '15 $' })] },
    { type: 'faq', items: [{ q: { en: 'How long does delivery take?' }, a: { en: 'Write your delivery times here.' } }, { q: { en: 'Can I return an item?' }, a: { en: 'Write your return policy here.' } }] },
  ] },
  { name: { en: 'All our links' }, title: { en: 'Our links' }, blocks: [
    { type: 'buttons', wide: true, items: ['YouTube', 'Twitch', 'TikTok', 'Instagram', 'X', { en: 'Store' }].map(link) },
    discord,
  ] },
  { name: { en: 'Partners' }, title: { en: 'Our partners' }, blocks: [
    { type: 'cards', items: [1, 2, 3].map(() => card({ en: 'Name of the partner' }, { text: { en: 'What they do, in one sentence.' } })) },
    { type: 'notice', tone: 'info', text: { en: 'Want to become a partner? Write to the staff on Discord.' } },
  ] },
  { name: { en: 'Join the team' }, title: { en: 'Join the team' }, blocks: [
    banner({ en: 'We are recruiting' }, { en: 'Help us take care of the community.' }, { en: 'Apply' }),
    { type: 'text', text: { en: '## What we look for\n\n- Someone patient and fair\n- A few hours a week\n- A good knowledge of the server' } },
    { type: 'faq', items: [{ q: { en: 'How do I apply?' }, a: { en: 'Fill the form on Discord. We answer everyone.' } }] },
  ] },
  { name: { en: 'Event' }, title: { en: 'Our next event' }, blocks: [
    banner({ en: 'Name of the event' }, { en: 'Date, time and place.' }, { en: 'Sign up' }),
    { type: 'text', text: { en: '## Program\n\n1. Welcome\n2. Matches\n3. Prizes' } },
    discord,
  ] },
  { name: { en: 'Support us' }, title: { en: 'Support us' }, blocks: [
    { type: 'text', text: { en: 'The server is free and will stay free. If you want to help, here is how.' } },
    { type: 'cards', items: [card({ en: 'Boost the server' }, { label: '' }), card({ en: 'Make a donation' }), card({ en: 'Buy from the store' })] },
    { type: 'notice', tone: 'good', text: { en: 'Thank you to everyone who helps us!' } },
  ] },
];
