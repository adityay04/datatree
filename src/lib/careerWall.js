const branchColors = {
  Engineering: ['#244d59', '#142833', '#52d2c2'],
  'Data & AI': ['#453d70', '#201c42', '#c4a9ff'],
  Security: ['#682f42', '#301b2c', '#ff8594'],
  Infrastructure: ['#244a70', '#182943', '#78b9ff'],
  Design: ['#67402c', '#38231f', '#ffb17a'],
  Product: ['#31543c', '#1d3028', '#b5e779'],
}

function escapeXml(value) {
  return value.replace(/[&<>"']/g, (character) => ({
    '&': '&amp;',
    '<': '&lt;',
    '>': '&gt;',
    '"': '&quot;',
    "'": '&apos;',
  })[character])
}

function createArtwork(role, index) {
  const [start, end, accent] = branchColors[role.category] ?? branchColors.Engineering
  const title = escapeXml(role.title)
  const category = escapeXml(role.category.toUpperCase())
  const offset = (index * 47) % 120
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="600" height="400" viewBox="0 0 600 400"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="${start}"/><stop offset="1" stop-color="${end}"/></linearGradient><radialGradient id="r"><stop stop-color="${accent}" stop-opacity=".45"/><stop offset="1" stop-color="${accent}" stop-opacity="0"/></radialGradient></defs><rect width="600" height="400" fill="url(#g)"/><circle cx="${420 + offset}" cy="110" r="220" fill="url(#r)"/><path d="M0 315 Q160 ${220 + offset / 3} 310 315 T640 300" fill="none" stroke="${accent}" stroke-opacity=".38" stroke-width="2"/><path d="M0 350 Q160 ${255 + offset / 3} 310 350 T640 335" fill="none" stroke="${accent}" stroke-opacity=".2" stroke-width="2"/><text x="36" y="286" fill="${accent}" font-family="Arial,sans-serif" font-size="15" font-weight="700" letter-spacing="3">${category}</text><text x="34" y="333" fill="#ffffff" font-family="Arial,sans-serif" font-size="30" font-weight="600">${title}</text><circle cx="488" cy="94" r="28" fill="none" stroke="${accent}" stroke-opacity=".65"/><circle cx="488" cy="94" r="8" fill="${accent}" fill-opacity=".72"/></svg>`

  return `data:image/svg+xml,${encodeURIComponent(svg)}`
}

export function createCareerWallItems(roles) {
  return roles.map((role, index) => ({
    id: role.id,
    image: createArtwork(role, index),
    title: role.title,
    role,
  }))
}
