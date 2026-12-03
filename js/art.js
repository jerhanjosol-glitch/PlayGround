/* Original procedural splashes and line icons — no third-party art. */
const uid = (() => { let n = 0; return () => `a${++n}`; })();

export function icon(name, cls = '') {
  const paths = ICON_PATHS[name] || ICON_PATHS.star;
  return `<svg class="${cls}" viewBox="0 0 24 24" aria-hidden="true">${paths}</svg>`;
}

const ICON_PATHS = {
  sword: '<path d="M5 19 19 5l-1 7-6 6Z"/><path d="M4 20h4M8 16l-4 4M13 4h6v6"/>',
  dagger: '<path d="m6 18 12-12-1 6-5 5Z"/><path d="m8 16-4 4M5 12l3 3"/>',
  shield: '<path d="M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6Z"/><path d="M12 7v8M8 11h8"/>',
  shieldbash: '<path d="M12 3 20 6v6c0 5-4 8-8 9-4-1-8-4-8-9V6Z"/><path d="M4 12h10"/><path d="m11 7 4 5-4 5"/>',
  cyclone: '<path d="M20 5c-7-1-13 3-12 9 1 4 6 5 9 3 2-2 1-5-1-6-3-1-6 1-6 4"/><path d="M5 20c3 0 5-1 7-3"/>',
  sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9 7 7M17 17l2.1 2.1M19.1 4.9 17 7M7 17l-2.1 2.1"/>',
  arrow: '<path d="M3 21 21 3M14 3h7v7"/><path d="m5 13 6 6"/>',
  wind: '<path d="M3 8h11c3 0 3-4 0-4-2 0-2 2-1 3"/><path d="M3 12h15c4 0 4 5 0 5-2 0-3-1-3-2.5"/><path d="M3 16h7"/>',
  fan: '<path d="M3 21 21 3M3 3l4 12M21 21 9 17"/><path d="M8 8h.01M12 12h.01M16 16h.01"/>',
  storm: '<path d="M6 15a4 4 0 1 1 1-7.9A6 6 0 0 1 19 9a3 3 0 0 1 0 6h-2"/><path d="m13 12-3 5h4l-2 5"/>',
  smoke: '<path d="M4 16c-1-3 2-6 5-5 0-3 4-5 6-2 3-1 5 2 4 5 2 1 1 4-1 4H6c-2 0-2-2-2-2Z"/><path d="M8 21h8"/>',
  moon: '<path d="M20 15A8 8 0 0 1 9 4a9 9 0 1 0 11 11Z"/><path d="m16 3 1 2 2 1-2 1-1 2-1-2-2-1 2-1Z"/>',
  star: '<path d="m12 2 2.9 6.1 6.6.9-4.8 4.6 1.2 6.6-5.9-3.2-5.9 3.2L7.3 13.6 2.5 9l6.6-.9Z"/>',
  orbit: '<circle cx="12" cy="12" r="3"/><ellipse cx="12" cy="12" rx="9" ry="4" transform="rotate(-30 12 12)"/><circle cx="19" cy="7" r="1" fill="currentColor"/>',
  nova: '<circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4M5 5l3 3M16 16l3 3M19 5l-3 3M8 16l-3 3"/>',
  wall: '<path d="M4 21V5h16v16M4 10h16M4 15h16M8 5v5M16 10v5M8 15v6M14 5v5"/>',
  quake: '<path d="M3 18h3l2-7 3 11 3-14 2 10 2-5 3 5"/><path d="M4 21h16"/>',
  fortress: '<path d="M4 21V8l4-2V3h3v3h2V3h3v3l4 2v13Z"/><path d="M9 21v-6h6v6M7 11h.01M17 11h.01"/>',
  heal: '<path d="M12 21s-8-4.8-8-11a4.7 4.7 0 0 1 8-3.3A4.7 4.7 0 0 1 20 10c0 6.2-8 11-8 11Z"/><path d="M8 11h8M12 7v8"/>',
  wave: '<path d="M2 9c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 15c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 21c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/>',
  whirl: '<path d="M20 12a8 8 0 1 1-2.3-5.7"/><path d="M20 4v5h-5"/><path d="M7 12a5 5 0 0 0 5 5"/>',
  ocean: '<path d="M3 12c2-4 4-4 6 0s4 4 6 0 4-4 6 0M3 17c2-3 4-3 6 0s4 3 6 0 4-3 6 0"/><path d="M12 2v5M8 5l4 2 4-2"/>',
  boots: '<path d="M7 3v9l-3 6v3h8v-5l4-3c2-2 2-4 2-7"/><path d="M4 18h8M10 7h4"/>',
  axe: '<path d="M6 21 18 3"/><path d="M12 8c4-3 8-1 9 0-1 4-5 6-9 4M5 14c-3 3-2 7 0 8 3-1 5-5 3-8"/>',
  fury: '<path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3Z"/><path d="m18 17 3 3M3 4l3 3"/>',
  crystal: '<path d="m12 2 6 6-6 14L6 8Z"/><path d="M6 8h12M12 2v20"/>',
  talisman: '<path d="M6 3h12v18H6Z"/><path d="M9 7h6M9 11h6M9 15h3M9 18h6"/>',
  immortal: '<path d="M12 2 21 7v7c0 5-5 7-9 8-4-1-9-3-9-8V7Z"/><path d="M12 6v10M8 11h8"/>',
  ice: '<path d="M12 2v20M3.3 7l17.4 10M20.7 7 3.3 17M12 6l-2-2M12 6l2-2M12 18l-2 2M12 18l2 2"/>',
  gold: '<circle cx="12" cy="12" r="8"/><path d="M12 7v10M9 9h4.5a2 2 0 0 1 0 4H9M9 13h4.5a2 2 0 0 1 0 4"/>',
  target: '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="3"/><path d="M12 2v4M12 18v4M2 12h4M18 12h4"/>',
  flag: '<path d="M5 21V3M5 4h12l-3 4 3 4H5"/>',
  crown: '<path d="m3 8 4 4 5-7 5 7 4-4-2 11H5Z"/><path d="M5 19h14"/>',
  bolt: '<path d="M13 2 4 14h6l-1 8 9-12h-6Z"/>',
  skull: '<path d="M5 10a7 7 0 1 1 14 0c0 3-2 5-3 6v3H8v-3c-1-1-3-3-3-6Z"/><circle cx="9" cy="10" r="1.4" fill="currentColor"/><circle cx="15" cy="10" r="1.4" fill="currentColor"/><path d="M10 18v3M14 18v3"/>'
};

export function heroArt(hero, opts = {}) {
  const c = hero.colors;
  const id = `${hero.id}${uid()}`;
  const female = ['aurelia', 'nyx', 'seraphine', 'mira'].includes(hero.id);
  const slim = female;
  const glow = c.glow;
  const weapon = hero.id;

  const cape = female
    ? `<path d="M152 232C91 266 48 397 57 530c45-38 76-51 115-57 18-54 21-144 3-241Z" fill="url(#cape${id})"/>
       <path d="M268 235c64 39 102 169 89 301-44-35-76-49-111-55-18-55-6-154 22-246Z" fill="url(#cape${id})" opacity=".9"/>`
    : `<path d="M148 230C78 285 47 422 67 541c41-30 75-38 117-41 15-58 10-157-36-270Z" fill="url(#cape${id})"/>
       <path d="M273 232c70 50 104 187 84 309-42-30-76-38-118-41-15-58-10-157 34-268Z" fill="url(#cape${id})" opacity=".92"/>`;

  const shoulders = female
    ? `<path d="M137 247c-22 15-36 43-41 84l42 14 18-68Z" fill="url(#armor${id})" stroke="url(#rim${id})" stroke-width="1.5"/>
       <path d="M283 247c22 15 36 43 41 84l-42 14-18-68Z" fill="url(#armor${id})" stroke="url(#rim${id})" stroke-width="1.5"/>
       <path d="M119 280c-13 34-22 87-28 143l31 17 31-157Z" fill="url(#dark${id})"/>
       <path d="M301 280c13 34 22 87 28 143l-31 17-31-157Z" fill="url(#dark${id})"/>`
    : `<path d="M128 241c-33 15-53 49-59 101l54 22 24-92Z" fill="url(#armor${id})" stroke="url(#rim${id})" stroke-width="1.5"/>
       <path d="M292 241c33 15 53 49 59 101l-54 22-24-92Z" fill="url(#armor${id})" stroke="url(#rim${id})" stroke-width="1.5"/>
       <path d="M99 304c-17 33-32 91-39 147l40 16 41-163Z" fill="url(#dark${id})"/>
       <path d="M321 304c17 33 32 91 39 147l-40 16-41-163Z" fill="url(#dark${id})"/>`;

  const hair = female
    ? `<path d="M161 148c-6-45 18-84 57-87 43-3 67 28 64 70-2 26-8 48-12 80l-23 9-8-55c-23 11-47 8-65-1l-4 66-24-2c4-28 18-51 15-80Z" fill="url(#hair${id})"/>
       <path d="M168 108c13-34 50-46 78-30 18 10 28 28 29 47-19-14-41-16-63-11-17 4-32 8-44-6Z" fill="${c.hair}" opacity=".55"/>`
    : `<path d="M159 147c-7-44 14-81 52-84 42-3 65 29 63 73-1 19-5 31-8 48l-20-2-7-48c-20 9-41 9-61 1l-3 49-18 1c0-14 4-24 2-38Z" fill="url(#hair${id})"/>
       <path d="M163 111c14-30 47-42 75-28 17 8 27 25 29 42-22-13-43-16-66-10-15 4-27 6-38-4Z" fill="${c.hair}" opacity=".35"/>`;

  const head = female
    ? `<path d="M179 119c9-18 27-28 48-25 24 3 40 22 38 48-1 26-12 49-31 56-16 6-31-2-41-17-10-16-13-39-14-62Z" fill="url(#skin${id})"/>
       <path d="M213 95c17 1 31 12 37 27-12-8-27-11-43-8-10 2-17 6-24 12 3-15 14-27 30-31Z" fill="#fff" opacity=".16"/>
       <path d="M188 138c6 8 14 12 23 11l-3 13c-9 1-17-4-23-11Z" fill="${c.skin}" opacity=".72"/>`
    : `<path d="M177 117c8-18 27-29 49-26 25 3 42 23 40 50-2 27-13 48-33 54-17 5-32-4-42-20-10-16-13-37-14-58Z" fill="url(#skin${id})"/>
       <path d="M187 115c7-16 22-25 39-25-11 5-19 12-24 22-6 11-7 21-5 32-6-8-9-19-10-29Z" fill="#fff" opacity=".14"/>
       <path d="M201 148c9 4 18 4 27-1l-3 10c-7 3-15 2-22-2Z" fill="${c.skin}" opacity=".7"/>`;

  const eyeY = female ? 139 : 142;
  const eyes = `
    <path d="M188 ${eyeY - 4}q10-5 19 0l-2 4q-8-3-15 1Z" fill="#171019" opacity=".92"/>
    <path d="M226 ${eyeY - 4}q10-5 19 0l-2 4q-8-3-15 1Z" fill="#171019" opacity=".92"/>
    <path d="M191 ${eyeY - 1}q7-2 13 1" fill="none" stroke="${c.accent}" stroke-width="1.4" stroke-linecap="round" filter="url(#eyeGlow${id})"/>
    <path d="M230 ${eyeY - 1}q7-2 13 1" fill="none" stroke="${c.accent}" stroke-width="1.4" stroke-linecap="round" filter="url(#eyeGlow${id})"/>
    <circle cx="198" cy="${eyeY}" r="1.7" fill="${c.accent}" filter="url(#eyeGlow${id})"/>
    <circle cx="236" cy="${eyeY}" r="1.7" fill="${c.accent}" filter="url(#eyeGlow${id})"/>
    <path d="M187 ${eyeY - 8}q10-4 19-1M226 ${eyeY - 8}q10-4 19-1" fill="none" stroke="${c.dark}" stroke-width="1.6" stroke-linecap="round" opacity=".7"/>`;
  const faceMark = female
    ? `<path d="M214 146c-2 5-2 9 2 12l-4 2" fill="none" stroke="${c.dark}" stroke-width="1.1" opacity=".45"/>
       <path d="M205 169c6 3 13 2 19-2" fill="none" stroke="${c.secondary}" stroke-width="2.2" stroke-linecap="round" opacity=".7"/>
       <path d="M190 157c7 3 14 4 22 2" fill="none" stroke="#fff" stroke-width=".8" opacity=".15"/>`
    : `<path d="M213 146c-2 5-2 9 2 12l-4 2" fill="none" stroke="${c.dark}" stroke-width="1.1" opacity=".45"/>
       <path d="M204 169c6 2 13 2 19-1" fill="none" stroke="${c.secondary}" stroke-width="2" stroke-linecap="round" opacity=".65"/>
       <path d="M196 163c8 4 17 4 26 0" fill="none" stroke="${c.dark}" stroke-width="1" opacity=".4"/>`;
  const headExtra = hero.id === 'aurelia'
    ? `<path d="M171 112c8-20 27-32 47-30 12 1 22 7 29 17-17-8-36-7-51 4-10 8-15 18-16 30Z" fill="${c.accent}" opacity=".28"/>
       <path d="M165 112c3-6 7-9 12-10l4 6-10 8ZM268 118c-3-7-7-11-12-12l-4 6 10 9Z" fill="${c.accent}" opacity=".55"/>
       <path d="M178 93c9-16 30-25 48-18" fill="none" stroke="${c.accent}" stroke-width="1.6" opacity=".5"/>`
    : hero.id === 'nyx'
    ? `<path d="M177 128c9-7 20-9 31-7 14 2 24 9 29 19l-12 4-5-8-31 2-8 10-10-6Z" fill="${c.dark}" opacity=".92"/>
       <path d="M187 136q11-3 20 1M227 137q9-4 18-1" stroke="${c.accent}" stroke-width="1.1" opacity=".65" fill="none"/>
       <path d="M163 104c6-16 22-27 41-27l-7 13-19 8Z" fill="${c.hair}" opacity=".55"/>`
    : hero.id === 'seraphine'
    ? `<path d="M171 103c4-16 18-27 35-29l-4 11-15 8ZM258 100c-4-15-16-25-31-27l4 11 14 8Z" fill="${c.accent}" opacity=".4"/>
       <path d="m213 63 4 12 12 4-12 4-4 12-4-12-12-4 12-4Z" fill="${c.accent}" opacity=".85" filter="url(#eyeGlow${id})"/>
       <path d="M177 101c11-18 33-26 52-16" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity=".5"/>`
    : hero.id === 'bastion'
    ? `<path d="M181 153c8 8 17 12 26 12 10 0 20-4 27-13l-2 20c-8 8-16 11-25 11-10 0-18-4-25-12Z" fill="${c.hair}" opacity=".72"/>
       <path d="M190 158c7 4 14 5 21 3M230 157c-7 4-14 5-21 3" stroke="${c.dark}" stroke-width="1.1" opacity=".45" fill="none"/>
       <path d="M163 110c3-18 18-31 37-33l-9 13-19 10Z" fill="${c.hair}" opacity=".5"/>`
    : `<path d="M173 105c5-17 20-29 39-30l-5 12-18 9ZM256 104c-5-16-19-28-37-29l5 12 17 9Z" fill="${c.accent}" opacity=".32"/>
       <path d="M177 98c11-17 31-24 49-16" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity=".45"/>
       <path d="M165 106c2-4 5-7 9-8l3 5-8 6Z" fill="${c.accent}" opacity=".45"/>`;

  const chest = female
    ? `<path d="M155 238c10-7 26-11 42-12l15 2 15-2c16 1 31 5 41 12l14 103c-16 18-43 27-69 27-27 0-53-9-69-27Z" fill="url(#armor${id})" stroke="url(#rim${id})" stroke-width="1.3"/>
       <path d="M178 239c8 31 14 61 10 115M266 239c-8 31-14 61-10 115" stroke="${c.dark}" stroke-width="1.4" opacity=".6" fill="none"/>
       <path d="M187 236c2 15 10 25 26 31 16-6 24-16 26-31" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity=".55"/>`
    : `<path d="M147 237c14-13 38-17 64-17s50 4 64 17l9 109c-18 16-45 25-73 25-29 0-55-9-73-25Z" fill="url(#armor${id})" stroke="url(#rim${id})" stroke-width="1.3"/>
       <path d="M213 220v149M177 231l8 126M250 231l-8 126" stroke="${c.dark}" stroke-width="1.3" opacity=".55"/>
       <path d="M177 244h72M170 307h86" stroke="${c.accent}" stroke-width="1" opacity=".22"/>`;

  let weaponSvg = '';
  if (weapon === 'aurelia') {
    weaponSvg = `
      <g filter="url(#bladeGlow${id})">
        <path d="M327 336 386 86l16 8-21 241Z" fill="url(#blade${id})" stroke="#fff6cf" stroke-width="1"/>
        <path d="M353 172 378 91l5 2-9 84Z" fill="#fff" opacity=".55"/>
      </g>
      <path d="M306 329c19 9 38 13 56 10l5 16c-22 4-46 0-65-10Z" fill="url(#rim${id})"/>
      <path d="M334 338c-3 16-2 30 3 43l16-3c-6-14-8-27-6-42Z" fill="${c.dark}" stroke="${c.accent}" stroke-width="1" opacity=".95"/>
      <path d="M339 361 328 393" stroke="${c.accent}" stroke-width="2" opacity=".7"/>`;
  } else if (weapon === 'kael') {
    weaponSvg = `
      <g filter="url(#bladeGlow${id})">
        <path d="M112 113C61 199 56 348 105 483" fill="none" stroke="url(#bow${id})" stroke-width="8" stroke-linecap="round"/>
        <path d="M112 113C78 211 75 358 105 483" fill="none" stroke="${c.accent}" stroke-width="1.5" opacity=".6"/>
        <path d="M112 116 105 482" stroke="#e8ffff" stroke-width="1" opacity=".55"/>
        <path d="M110 210 197 297" stroke="url(#blade${id})" stroke-width="3"/>
        <path d="m196 292 12 18-19-6Z" fill="${c.accent}"/>
      </g>
      <path d="M91 288c-9 0-18 6-23 15l16 8c4-5 8-8 14-10Z" fill="${c.skin}"/>`;
  } else if (weapon === 'nyx') {
    weaponSvg = `
      <g filter="url(#bladeGlow${id})">
        <path d="m92 372 16-98 15 4-9 100Z" fill="url(#blade${id})" stroke="${c.accent}" stroke-width=".8"/>
        <path d="m303 395 26-106 16 4-24 106Z" fill="url(#blade${id})" stroke="${c.accent}" stroke-width=".8"/>
        <path d="m108 274-24 9 17 11Z" fill="${c.accent}"/>
        <path d="m329 289-25-7 15 15Z" fill="${c.accent}"/>
      </g>
      <path d="M95 370c-4 9-3 18 2 25l16-4c-5-7-7-13-7-21Z" fill="${c.dark}" stroke="${c.primary}" stroke-width="1"/>
      <path d="M314 390c-4 12-1 21 5 27l16-5c-7-7-10-14-9-24Z" fill="${c.dark}" stroke="${c.primary}" stroke-width="1"/>`;
  } else if (weapon === 'seraphine') {
    weaponSvg = `
      <g filter="url(#bladeGlow${id})">
        <path d="M326 442 350 99h8l-4 349Z" fill="url(#staff${id})" stroke="${c.accent}" stroke-width="1"/>
        <circle cx="351" cy="82" r="29" fill="url(#orb${id})" stroke="${c.accent}" stroke-width="1.5"/>
        <circle cx="351" cy="82" r="40" fill="none" stroke="${c.accent}" stroke-width=".7" opacity=".4" stroke-dasharray="4 6"/>
        <path d="m351 59 5 18 18 5-18 5-5 18-5-18-18-5 18-5Z" fill="#fff" opacity=".92"/>
        <circle cx="316" cy="141" r="2.4" fill="${c.accent}"/><circle cx="386" cy="187" r="1.6" fill="${c.accent}"/>
      </g>`;
  } else if (weapon === 'bastion') {
    weaponSvg = `
      <g filter="url(#bladeGlow${id})">
        <path d="M67 265c-16 39-18 105 2 151 18-13 44-13 62 0 20-46 18-112 2-151-22-9-44-9-66 0Z" fill="url(#shield${id})" stroke="${c.accent}" stroke-width="2"/>
        <path d="M99 288c11 0 20 8 20 19s-9 19-20 19-20-8-20-19 9-19 20-19Z" fill="none" stroke="${c.accent}" stroke-width="2" opacity=".65"/>
        <path d="M99 288v38M80 307h38M78 356h42" stroke="${c.accent}" stroke-width="1.2" opacity=".5"/>
        <path d="M82 271c10-3 23-3 34 0" stroke="#fff" opacity=".45" stroke-width="1"/>
      </g>`;
  } else if (weapon === 'mira') {
    weaponSvg = `
      <g filter="url(#bladeGlow${id})">
        <path d="M318 307c-11 21-10 54 5 68 17-10 37-7 49 5 13-19 13-48 0-68-19-9-36-11-54-5Z" fill="url(#orb${id})" opacity=".55"/>
        <circle cx="349" cy="289" r="31" fill="url(#orb${id})" stroke="${c.accent}" stroke-width="1.4"/>
        <path d="M327 288c9 8 18 10 27 2s15-7 22 1" fill="none" stroke="#fff" stroke-width="1.5" opacity=".7"/>
        <path d="M331 301c8 6 14 7 21 2s12-4 17 1" fill="none" stroke="${c.accent}" stroke-width="1" opacity=".7"/>
        <circle cx="358" cy="276" r="2" fill="#fff"/>
        <circle cx="386" cy="330" r="2" fill="${c.accent}"/><circle cx="306" cy="340" r="1.5" fill="${c.accent}"/>
      </g>`;
  }

  const halo = `
    <circle cx="214" cy="252" r="185" fill="none" stroke="${glow}" stroke-width=".7" opacity=".12"/>
    <circle cx="214" cy="252" r="166" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity=".16" stroke-dasharray="2 10"/>
    <path d="M214 56v27M214 414v26M66 252h27M335 252h27" stroke="${c.accent}" stroke-width="1" opacity=".38"/>`;

  return `
<svg viewBox="0 0 420 560" preserveAspectRatio="xMidYMax meet" xmlns="http://www.w3.org/2000/svg">
  <defs>
    <linearGradient id="cape${id}" x1=".1" y1=".1" x2=".8" y2="1">
      <stop stop-color="${c.cape}"/><stop offset=".55" stop-color="${c.secondary}" stop-opacity=".85"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <linearGradient id="armor${id}" x1=".1" y1="0" x2=".8" y2="1">
      <stop stop-color="${c.accent}" stop-opacity=".95"/><stop offset=".18" stop-color="${c.primary}"/><stop offset=".7" stop-color="${c.armor}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <linearGradient id="dark${id}" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${c.secondary}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <linearGradient id="skin${id}" x1=".2" y1="0" x2=".8" y2="1">
      <stop stop-color="${c.skin}"/><stop offset=".7" stop-color="${c.skin}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <linearGradient id="hair${id}" x1=".2" y1="0" x2=".8" y2="1">
      <stop stop-color="${c.hair}"/><stop offset=".45" stop-color="${c.hair}" stop-opacity=".85"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <linearGradient id="rim${id}" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${c.accent}"/><stop offset=".55" stop-color="${c.primary}"/><stop offset="1" stop-color="${c.secondary}"/>
    </linearGradient>
    <linearGradient id="blade${id}" x1="0" y1="1" x2="1" y2="0">
      <stop stop-color="${c.secondary}"/><stop offset=".45" stop-color="${c.primary}"/><stop offset=".8" stop-color="${c.accent}"/><stop offset="1" stop-color="#fff"/>
    </linearGradient>
    <linearGradient id="bow${id}" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${c.dark}"/><stop offset=".5" stop-color="${c.primary}"/><stop offset="1" stop-color="${c.accent}"/>
    </linearGradient>
    <linearGradient id="staff${id}" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${c.dark}"/><stop offset=".5" stop-color="${c.primary}"/><stop offset=".85" stop-color="${c.accent}"/>
    </linearGradient>
    <radialGradient id="orb${id}" cx=".38" cy=".3" r=".7">
      <stop stop-color="#fff"/><stop offset=".2" stop-color="${c.accent}"/><stop offset=".65" stop-color="${c.primary}"/><stop offset="1" stop-color="${c.secondary}"/>
    </radialGradient>
    <linearGradient id="shield${id}" x1="0" y1="0" x2="1" y2="1">
      <stop stop-color="${c.armor}"/><stop offset=".55" stop-color="${c.primary}"/><stop offset="1" stop-color="${c.dark}"/>
    </linearGradient>
    <filter id="eyeGlow${id}" x="-100%" y="-100%" width="300%" height="300%">
      <feGaussianBlur stdDeviation="3" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <filter id="bladeGlow${id}" x="-40%" y="-40%" width="180%" height="180%">
      <feGaussianBlur stdDeviation="5" result="b"/><feMerge><feMergeNode in="b"/><feMergeNode in="SourceGraphic"/></feMerge>
    </filter>
    <radialGradient id="aura${id}" cx=".5" cy=".42" r=".5">
      <stop stop-color="${glow}" stop-opacity=".3"/><stop offset=".6" stop-color="${glow}" stop-opacity=".08"/><stop offset="1" stop-color="${glow}" stop-opacity="0"/>
    </radialGradient>
  </defs>
  <ellipse cx="210" cy="278" rx="202" ry="240" fill="url(#aura${id})"/>
  ${halo}
  <ellipse cx="216" cy="538" rx="118" ry="16" fill="#000" opacity=".32"/>
  ${cape}
  ${weaponSvg}
  <g>
    ${shoulders}
    <path d="M182 424c-3 48-10 80-20 109l45 7 8-105 8 105 45-7c-10-29-17-61-20-109Z" fill="url(#dark${id})"/>
    <path d="M178 467c17-4 33-5 49-3M235 464c15-2 30-1 44 3" stroke="${c.primary}" stroke-width="1.2" opacity=".5" fill="none"/>
    <path d="M168 530c-6 10-6 19 2 24l42-2-4-23ZM250 529l-4 25 43 2c8-5 7-14 1-25Z" fill="${c.dark}" stroke="${c.primary}" stroke-width="1"/>
    ${chest}
    <path d="M196 217h34v27c0 15-8 24-17 27-9-3-17-12-17-27Z" fill="url(#skin${id})"/>
    ${head}
    ${hair}
    <path d="M205 157c-7 7-9 15-6 22 4 8 13 12 22 8 7-3 11-10 10-18-8 5-18 4-26-12Z" fill="${c.skin}" opacity=".38"/>
    ${eyes}
    <path d="M213 156c4 3 4 7 0 10" fill="none" stroke="${c.dark}" stroke-width="1.3" opacity=".65"/>
    <path d="M202 171c8 4 17 3 24-2" fill="none" stroke="${c.dark}" stroke-width="1.3" opacity=".42"/>
    <path d="M154 244c17-9 37-13 59-13M266 244c-17-9-37-13-59-13" fill="none" stroke="${c.accent}" stroke-width="1.2" opacity=".38"/>
    <path d="M171 318c10 17 26 29 42 34 17-5 33-17 43-34l-8 36c-11 11-23 16-35 16s-24-5-35-16Z" fill="${c.dark}" opacity=".35"/>
  </g>
  <g opacity=".8">
    <circle cx="328" cy="197" r="2.6" fill="${c.accent}"/><circle cx="350" cy="238" r="1.4" fill="${c.accent}"/><circle cx="82" cy="348" r="2" fill="${c.accent}"/><circle cx="111" cy="188" r="1.4" fill="${c.accent}"/><circle cx="286" cy="113" r="1.2" fill="${c.accent}"/>
    <path d="m292 158 2 6 6 2-6 2-2 6-2-6-6-2 6-2Z" fill="${c.accent}" opacity=".7"/>
    <path d="m124 396 1.5 4 4 1.5-4 1.5-1.5 4-1.5-4-4-1.5 4-1.5Z" fill="${c.accent}" opacity=".55"/>
  </g>
</svg>`;
}

export function miniPortrait(hero) {
  return heroArt(hero);
}
