/** Hoe elk product getekend wordt (zie components/ProductArt). */
export type ArtKind =
  | 'carton' | 'cup' | 'jar' | 'spice' | 'bag' | 'can' | 'bottle' | 'tray' | 'bread' | 'slice' | 'flat' | 'bun' | 'egg'
  | 'cheese' | 'block' | 'round' | 'pear' | 'banana' | 'tree' | 'leafy' | 'herb' | 'long' | 'pepper' | 'onion' | 'mushroom'
  | 'potato' | 'berries' | 'avocado' | 'nuts' | 'shrimp' | 'cube' | 'stack' | 'garlic' | 'lemon' | 'pumpkin' | 'bar'

export interface Art {
  kind: ArtKind
  color: string
  accent?: string
  label?: string
  tile?: string
  leaf?: boolean
  hole?: boolean
  meat?: 'meat' | 'fish'
}

const G = '#2f4a2c', R = '#4a2224', Y = '#4a4020', B = '#24324a', N = '#3a2f28', P = '#3a2440'

export const ART: Record<string, Art> = {
  // Groente
  broccoli: { kind: 'tree', color: '#3f9a3a', accent: '#6fae4b', tile: G },
  sperziebonen: { kind: 'long', color: '#5aa54a', tile: G },
  spinazie: { kind: 'leafy', color: '#2f7d32', accent: '#6fbf5a', tile: G },
  paprika: { kind: 'pepper', color: '#d93a2b', tile: R },
  ui: { kind: 'onion', color: '#c9925a', accent: '#8a5a2b', tile: N },
  tomaat: { kind: 'round', color: '#e04535', leaf: true, tile: R },
  komkommer: { kind: 'long', color: '#2e7d32', tile: G },
  champignons: { kind: 'mushroom', color: '#d8c8b4', accent: '#f3ece2', tile: N },
  courgette: { kind: 'long', color: '#3c8f3a', tile: G },
  bloemkool: { kind: 'tree', color: '#efe7d6', accent: '#7aa85a', tile: G },
  sla: { kind: 'leafy', color: '#7cc35a', accent: '#c4e6a5', tile: G },
  wortel: { kind: 'long', color: '#f08a24', leaf: true, tile: Y },
  wokgroente: { kind: 'bag', color: '#3f9a3a', accent: '#f08a24', label: 'WOK', tile: G },
  prei: { kind: 'long', color: '#cfe5b5', leaf: true, tile: G },
  boerenkool: { kind: 'leafy', color: '#2a5e2c', accent: '#5f9a4f', tile: G },
  andijvie: { kind: 'leafy', color: '#9fd16f', accent: '#e4f3c8', tile: G },
  zuurkool: { kind: 'bag', color: '#e8e0b8', accent: '#9aa86a', label: 'ZUURKOOL', tile: Y },
  spitskool: { kind: 'leafy', color: '#a9d58c', accent: '#e6f4d5', tile: G },
  rodekool: { kind: 'round', color: '#7b2f6b', tile: P },
  rodebiet: { kind: 'round', color: '#8e1f3a', leaf: true, tile: R },
  aubergine: { kind: 'long', color: '#4b2a5c', tile: P },
  pompoen: { kind: 'pumpkin', color: '#e8892c', accent: '#c46a17', tile: Y },
  sugarsnaps: { kind: 'long', color: '#77b84f', tile: G },
  mais: { kind: 'can', color: '#e8c22c', accent: '#d7d7d7', label: 'MAÏS', tile: Y },
  erwten: { kind: 'bag', color: '#5aa54a', accent: '#8fd16f', label: 'ERWTEN', tile: G },
  edamame: { kind: 'bag', color: '#4f9a3f', accent: '#a5d67f', label: 'EDAMAME', tile: G },
  'zoete-aardappel': { kind: 'potato', color: '#d9773a', accent: '#8a4a1e', tile: Y },
  aardappelen: { kind: 'potato', color: '#d8b47a', accent: '#8a6a3a', tile: N },
  avocado: { kind: 'avocado', color: '#2f5a24', accent: '#bcd77a', tile: G },
  // Fruit
  banaan: { kind: 'banana', color: '#f4d03f', tile: Y },
  appel: { kind: 'round', color: '#d8342c', leaf: true, tile: R },
  aardbeien: { kind: 'berries', color: '#e0353a', accent: '#c41f2a', tile: R },
  mango: { kind: 'round', color: '#f2a73b', tile: Y },
  ananas: { kind: 'cup', color: '#f2cc3b', accent: '#3f9a3a', label: 'ANANAS', tile: Y },
  peer: { kind: 'pear', color: '#c9c25a', tile: Y },
  kiwi: { kind: 'round', color: '#8a6a3a', tile: G },
  sinaasappel: { kind: 'round', color: '#f39a24', leaf: true, tile: Y },
  bessen: { kind: 'berries', color: '#3a4a9a', accent: '#5a6ad0', tile: B },
  frambozen: { kind: 'berries', color: '#d8345a', accent: '#b81f45', tile: R },
  rozijnen: { kind: 'bag', color: '#6b3a2a', accent: '#a0623e', label: 'ROZIJNEN', tile: N },
  // Verse kruiden & smaak
  knoflook: { kind: 'garlic', color: '#f1ece2', accent: '#c9bfae', tile: N },
  gember: { kind: 'potato', color: '#d6b27a', accent: '#a07a3e', tile: Y },
  citroen: { kind: 'lemon', color: '#f5d83a', tile: Y },
  peterselie: { kind: 'herb', color: '#3a8f3a', accent: '#d8c8a8', tile: G },
  basilicum: { kind: 'herb', color: '#4fae4a', accent: '#d8c8a8', tile: G },
  bieslook: { kind: 'long', color: '#4a9a3a', tile: G },
  munt: { kind: 'herb', color: '#5fbf6a', accent: '#d8c8a8', tile: G },
  koriander: { kind: 'herb', color: '#5aa83f', accent: '#d8c8a8', tile: G },
  // Vlees, kip & vis
  kipfilet: { kind: 'tray', color: '#f2c9b0', accent: '#d9a080', tile: N },
  kipdij: { kind: 'tray', color: '#e8b08f', accent: '#c98a64', tile: N },
  kalkoen: { kind: 'tray', color: '#f0d0b8', accent: '#d8a888', tile: N },
  gehakt: { kind: 'tray', color: '#b8443e', accent: '#e07a70', tile: R },
  biefreepjes: { kind: 'tray', color: '#a3302c', accent: '#d26a5e', tile: R },
  varkenshaas: { kind: 'tray', color: '#e0928a', accent: '#f0bdb5', tile: R },
  kipgehakt: { kind: 'tray', color: '#efb6a0', accent: '#f8d6c8', tile: N },
  kipshoarma: { kind: 'tray', color: '#d88a4a', accent: '#f0b07a', tile: Y },
  tartaar: { kind: 'tray', color: '#9e2a2a', accent: '#cf5a52', tile: R },
  zalm: { kind: 'tray', color: '#f28a5a', accent: '#fff', meat: 'fish', tile: R },
  kabeljauw: { kind: 'tray', color: '#f2ece2', meat: 'fish', tile: B },
  pangasius: { kind: 'tray', color: '#f5efe6', meat: 'fish', tile: B },
  makreel: { kind: 'tray', color: '#b88a5a', meat: 'fish', tile: N },
  garnalen: { kind: 'shrimp', color: '#f48a6a', accent: '#d8604a', tile: R },
  tonijn: { kind: 'can', color: '#2a5aa0', accent: '#d7d7d7', label: 'TONIJN', tile: B },
  'gerookte-zalm': { kind: 'tray', color: '#f07a4a', meat: 'fish', tile: R },
  // Vega
  tofu: { kind: 'block', color: '#f3eedf', accent: '#ffffff', tile: N },
  tempeh: { kind: 'block', color: '#c9a870', accent: '#e8d4a8', tile: N },
  vegagehakt: { kind: 'tray', color: '#8a5a3a', accent: '#b8865e', tile: G },
  vegakip: { kind: 'tray', color: '#d8b080', accent: '#f0d0a0', tile: G },
  falafel: { kind: 'nuts', color: '#9a6a2e', accent: '#b8843e', tile: N },
  sojayoghurt: { kind: 'cup', color: '#6fae4b', accent: '#ffffff', label: 'SOJA', tile: G },
  sojadrink: { kind: 'carton', color: '#6fae4b', accent: '#ffffff', label: 'SOJA', tile: G },
  // Zuivel & eieren
  kwark: { kind: 'cup', color: '#ffffff', accent: '#3a7ad8', label: 'KWARK', tile: B },
  skyr: { kind: 'cup', color: '#eaf2ff', accent: '#2a5aa0', label: 'SKYR', tile: B },
  yoghurt: { kind: 'cup', color: '#ffffff', accent: '#8ab8f0', label: 'YOGHURT', tile: B },
  'griekse-yoghurt': { kind: 'cup', color: '#ffffff', accent: '#2a8ad8', label: 'GRIEKS', tile: B },
  huttenkase: { kind: 'cup', color: '#ffffff', accent: '#4aa86a', label: 'HÜTTEN', tile: G },
  melk: { kind: 'carton', color: '#ffffff', accent: '#3a7ad8', label: 'MELK', tile: B },
  ei: { kind: 'egg', color: '#f5efe3', accent: '#e8c8a0', tile: N },
  mozzarella: { kind: 'round', color: '#f8f6f0', tile: B },
  feta: { kind: 'block', color: '#f8f6ee', accent: '#ffffff', tile: B },
  halloumi: { kind: 'block', color: '#f2e6c8', accent: '#fff7e0', tile: Y },
  kaas: { kind: 'cheese', color: '#f2c94c', accent: '#ffe08a', tile: Y },
  'geraspte-kaas': { kind: 'bag', color: '#f2c94c', accent: '#2a5aa0', label: 'KAAS', tile: Y },
  // Beleg
  kipbeleg: { kind: 'stack', color: '#f2d2c0', accent: '#e8b8a0', tile: N },
  ham: { kind: 'stack', color: '#f0a8a8', accent: '#e08888', tile: R },
  rosbief: { kind: 'stack', color: '#b8443e', accent: '#d8706a', tile: R },
  hummus: { kind: 'cup', color: '#e8d4a0', accent: '#b88a3e', label: 'HUMMUS', tile: N },
  // Brood & ontbijt
  brood: { kind: 'slice', color: '#c8955a', accent: '#8a5a2b', tile: N },
  wrap: { kind: 'flat', color: '#e0c08a', accent: '#b8924e', tile: N },
  pita: { kind: 'bun', color: '#d8b27a', accent: '#f0d8a8', tile: N },
  krentenbol: { kind: 'bun', color: '#a86a3a', accent: '#5a2a1a', tile: N },
  bagel: { kind: 'bun', color: '#b8803e', accent: '#e8c08a', hole: true, tile: N },
  knackebrod: { kind: 'stack', color: '#d8b07a', accent: '#b88a4e', tile: N },
  rijstwafel: { kind: 'stack', color: '#f2e2c0', accent: '#e0c898', tile: N },
  havermout: { kind: 'bag', color: '#d8b880', accent: '#8a6a3a', label: 'HAVER', tile: N },
  muesli: { kind: 'bag', color: '#c8a060', accent: '#8a3a2a', label: 'MUESLI', tile: N },
  pindakaas: { kind: 'jar', color: '#b8783a', accent: '#d83a2a', label: 'PINDA', tile: N },
  honing: { kind: 'jar', color: '#f0a81e', accent: '#8a5a1e', label: 'HONING', tile: Y },
  // Pasta, rijst & wereldkeuken
  rijst: { kind: 'bag', color: '#c8a870', accent: '#e8d8b8', label: 'RIJST', tile: N },
  pasta: { kind: 'bag', color: '#2a5aa0', accent: '#d8a850', label: 'PASTA', tile: B },
  couscous: { kind: 'bag', color: '#e0b860', accent: '#8a6a2a', label: 'COUSCOUS', tile: Y },
  quinoa: { kind: 'bag', color: '#e8d8b0', accent: '#a0803e', label: 'QUINOA', tile: N },
  bulgur: { kind: 'bag', color: '#c89a50', accent: '#6a4a1e', label: 'BULGUR', tile: N },
  mie: { kind: 'bag', color: '#d83a2a', accent: '#f0c060', label: 'MIE', tile: R },
  gnocchi: { kind: 'bag', color: '#3a8a3a', accent: '#f2e2b0', label: 'GNOCCHI', tile: G },
  kokosmelk: { kind: 'can', color: '#f2f2ee', accent: '#c8c8c8', label: 'KOKOS', tile: N },
  sojasaus: { kind: 'bottle', color: '#3a1a12', accent: '#d83a2a', label: 'SOJA', tile: N },
  ketjap: { kind: 'bottle', color: '#2a120c', accent: '#f0b030', label: 'KETJAP', tile: N },
  // Conserven
  kikkererwten: { kind: 'can', color: '#d8a850', accent: '#d7d7d7', label: 'KIKKER', tile: Y },
  kidneybonen: { kind: 'can', color: '#9a2a2a', accent: '#d7d7d7', label: 'KIDNEY', tile: R },
  zwartebonen: { kind: 'can', color: '#2a2a2a', accent: '#d7d7d7', label: 'BONEN', tile: N },
  linzen: { kind: 'can', color: '#8a5a2a', accent: '#d7d7d7', label: 'LINZEN', tile: N },
  passata: { kind: 'bottle', color: '#c8281e', accent: '#3f9a3a', label: 'PASSATA', tile: R },
  mosterd: { kind: 'jar', color: '#e0b020', accent: '#8a6a1e', label: 'MOSTERD', tile: Y },
  // Noten & vet
  noten: { kind: 'nuts', color: '#b8783a', accent: '#8a5a2a', tile: N },
  olie: { kind: 'bottle', color: '#a8b83a', accent: '#3a5a1e', label: 'OLIJF', tile: G },
  // Gedroogde kruiden
  peper: { kind: 'spice', color: '#2a2a2a', label: 'PEPER', tile: N },
  paprikapoeder: { kind: 'spice', color: '#c8361e', label: 'PAPRIKA', tile: R },
  komijn: { kind: 'spice', color: '#a8783a', label: 'KOMIJN', tile: N },
  kerrie: { kind: 'spice', color: '#e0a020', label: 'KERRIE', tile: Y },
  kaneel: { kind: 'spice', color: '#8a4a1e', label: 'KANEEL', tile: N },
  kurkuma: { kind: 'spice', color: '#f0b010', label: 'KURKUMA', tile: Y },
  chilipoeder: { kind: 'spice', color: '#a8180e', label: 'CHILI', tile: R },
  'italiaanse-kruiden': { kind: 'spice', color: '#5a7a2a', label: 'ITALIË', tile: G },
  'provencaalse-kruiden': { kind: 'spice', color: '#6a8a3a', label: 'PROVENCE', tile: G },
  nasikruiden: { kind: 'spice', color: '#b8602a', label: 'NASI', tile: N },
  'mexicaanse-kruiden': { kind: 'spice', color: '#c84a1e', label: 'TACO', tile: R },
  // Upfront
  'upfront-oats': { kind: 'bag', color: '#f2ede4', accent: '#c8402a', label: 'OATS', tile: N },
  'upfront-oats-choco': { kind: 'bag', color: '#5a3a2a', accent: '#f2ede4', label: 'OATS', tile: N },
  'upfront-granola': { kind: 'bag', color: '#e8d8b8', accent: '#3a6a3a', label: 'GRANOLA', tile: Y },
  'upfront-rijstpudding': { kind: 'bag', color: '#f5f0e6', accent: '#d8b050', label: 'PUDDING', tile: Y },
  'upfront-reep': { kind: 'bar', color: '#3a2a24', accent: '#e8c070', label: 'EIWIT', tile: N },
  'upfront-reep-vegan': { kind: 'bar', color: '#e8d8b0', accent: '#5a8a3a', label: 'EIWIT', tile: G },
  'upfront-chiapudding': { kind: 'bag', color: '#f2b23a', accent: '#5a8a3a', label: 'CHIA', tile: Y },
  'upfront-baked-oats': { kind: 'bag', color: '#f2d24a', accent: '#5a3a2a', label: 'BAKED', tile: Y },
  'upfront-milkshake': { kind: 'bottle', color: '#f2ede4', accent: '#c8402a', label: 'SHAKE', tile: N },
  'upfront-reep-pinda': { kind: 'bar', color: '#b8783a', accent: '#f2e2c0', label: 'EIWIT', tile: N },
  'upfront-jerky': { kind: 'bag', color: '#3a2420', accent: '#c8402a', label: 'JERKY', tile: R },
  bouillon: { kind: 'cube', color: '#c8901e', accent: '#3f9a3a', label: 'BOUILLON', tile: Y },
}
