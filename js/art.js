// 글 삽화: 배경은 SVG로 그리고, 등장하는 것은 그림 글자로 놓음. 'park;👧,46,66,24' = 배경;그림,가로,세로,크기
const sky = c => `<rect width="100" height="100" fill="${c}"/>`, sun = (x, y) => `<circle cx="${x}" cy="${y}" r="7" fill="#ffd66b"/>`, cloud = (x, y, s = 1) => `<g fill="#fff" transform="translate(${x} ${y}) scale(${s})"><circle cx="-6" r="4"/><circle r="6"/><circle cx="7" cy="1" r="4"/><rect x="-8" width="17" height="5" rx="2.500"/></g>`;
const hill = (y, c, d = 8) => `<path d="M0 ${y} Q25 ${y - d} 50 ${y} T100 ${y} V100 H0Z" fill="${c}"/>`, house = (x, y, c, r) => `<rect x="${x}" y="${y}" width="15" height="${80 - y}" fill="${c}"/><path d="M${x - 2} ${y} L${x + 7.5} ${y - 9} L${x + 17} ${y}Z" fill="${r}"/>`;
const flakes = [[8, 12], [26, 34], [44, 8], [58, 30], [74, 10], [92, 36], [36, 20], [84, 22], [14, 50]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.300" fill="#fff"/>`).join('');
const BG = {
  park: sky('#d9f0f7') + sun(82, 14) + cloud(28, 16) + hill(62, '#c4e3a4') + hill(76, '#a9d486', 5) + '<path d="M40 100 Q48 82 60 76 L66 76 Q58 84 60 100Z" fill="#f0dcb4"/>',
  meadow: sky('#dff2f8') + sun(18, 14) + cloud(66, 16) + hill(58, '#d3eab0') + hill(72, '#b4db8c', 6),
  field: sky('#dbeff8') + cloud(24, 16) + cloud(70, 24, .8) + '<rect y="60" width="100" height="40" fill="#b5dc8f"/><path d="M0 70H100M0 84H100" stroke="#a3cf7b" stroke-width="5"/><path d="M0 60H100" stroke="#fff" stroke-width="1"/>',
  sea: sky('#bfe6f2') + '<path d="M0 14 Q12 10 25 14 T50 14 T75 14 T100 14 V0 H0Z" fill="#e9f8fc"/><rect y="40" width="100" height="60" fill="#a5d8ea"/>' + '<path d="M0 88 Q30 82 60 88 T100 86 V100 H0Z" fill="#f3dfb4"/>' + [[26, 58], [30, 48], [72, 30], [76, 22], [68, 38]].map(([x, y]) => `<circle cx="${x}" cy="${y}" r="1.600" fill="none" stroke="#fff" stroke-width=".8"/>`).join(''),
  sea2: sky('#dff2f8') + sun(84, 14) + cloud(48, 14) + '<path d="M0 60 L16 24 L32 60Z" fill="#cbb391"/><path d="M10 38 L16 24 L22 38 L16 42Z" fill="#fff"/><path d="M26 44 Q38 52 40 62 L30 62 Q30 52 24 46Z" fill="#8fd0e6"/><rect y="60" width="100" height="40" fill="#9ad4e8"/><path d="M0 68 Q12 64 25 68 T50 68 T75 68 T100 68" fill="none" stroke="#fff" stroke-width="1"/>',
  town: sky('#fdf0d9') + cloud(50, 14) + house(34, 50, '#f3cfa8', '#c98454') + house(52, 44, '#f7e0b6', '#b5712f') + '<rect y="78" width="100" height="22" fill="#ead9bd"/><path d="M0 89H100" stroke="#fff" stroke-width="1.500" stroke-dasharray="7 5"/>',
  farm: sky('#dff2f8') + sun(16, 14) + cloud(46, 16) + hill(56, '#cfe7a9') + '<rect y="78" width="100" height="22" fill="#c99a68"/><path d="M0 84H100M0 92H100" stroke="#b58552" stroke-width="2"/>',
  library: sky('#f7e6cb') + '<rect x="6" y="10" width="56" height="54" fill="#d9ad78"/>' + [12, 30, 48].map(y => [...'abcdefghij'].map((_, i) => `<rect x="${9 + i * 5.1}" y="${y + (i * 7) % 4}" width="4" height="${13 - (i * 7) % 4}" fill="${['#e58f6b', '#7fb5a8', '#f0c268', '#9aa7d6', '#c9796b'][(i + y) % 5]}"/>`).join('')).join('') + '<rect y="76" width="100" height="24" fill="#e2bf90"/>',
  room: sky('#fbeed6') + '<rect x="56" y="12" width="30" height="28" rx="2" fill="#cfeaf4" stroke="#c98f55" stroke-width="2"/><path d="M71 12V40M56 26H86" stroke="#c98f55" stroke-width="1.500"/><rect y="80" width="100" height="20" fill="#e2bf90"/><ellipse cx="50" cy="90" rx="34" ry="6" fill="#f3d3b0"/>',
  station: sky('#fdf0d9') + '<path d="M4 18H96L88 8H12Z" fill="#c98454"/><rect x="12" y="18" width="3" height="62" fill="#b5895c"/><rect x="85" y="18" width="3" height="62" fill="#b5895c"/><circle cx="34" cy="32" r="7" fill="#fff" stroke="#b5712f" stroke-width="1.500"/><path d="M34 28V32H37" stroke="#46290f" fill="none"/><rect y="80" width="100" height="20" fill="#ddc6a2"/><path d="M0 80H100" stroke="#f0c268" stroke-width="2"/>',
  snow: sky('#dcebf7') + flakes + hill(66, '#eef6fc') + hill(78, '#fff', 5),
  night: sky('#c6d0ef') + flakes + hill(70, '#b3c0e4') + hill(82, '#dfe6f8', 5)
};
export function art(spec, label = '') {
  const [bg, ...xs] = spec.split(';'), s = document.createElementNS('http://www.w3.org/2000/svg', 'svg'); s.setAttribute('viewBox', '0 0 100 100'); s.setAttribute('class', 'art'); s.setAttribute('role', 'img'); s.setAttribute('aria-label', label);
  s.innerHTML = '<clipPath id="artc"><rect width="100" height="100" rx="7"/></clipPath><g clip-path="url(#artc)">' + BG[bg] + xs.map(x => { const [e, a, b, z] = x.split(','); return `<text x="${a}" y="${b}" font-size="${z}" text-anchor="middle" dominant-baseline="central">${e}</text>`; }).join('') + '</g>'; return s;
}
export const BACKS = Object.keys(BG);
