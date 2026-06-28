/**
 * Maps free-form step labels to a friendly emoji icon, so generic flow
 * diagrams still feel illustrated on the smart board.
 */

interface IconRule {
  test: RegExp;
  icon: string;
}

const RULES: IconRule[] = [
  { test: /\b(sun|sunlight|solar|surya)\b/i, icon: '☀️' },
  { test: /\b(leaf|leaves|plant|tree|patta)\b/i, icon: '🍃' },
  { test: /\b(co2|carbon|carbon dioxide)\b/i, icon: '💨' },
  { test: /\b(water|h2o|paani|rain|barish)\b/i, icon: '💧' },
  { test: /\b(glucose|sugar|food|khana)\b/i, icon: '🍬' },
  { test: /\b(oxygen|o2)\b/i, icon: '🫧' },
  { test: /\b(cloud|clouds|badal)\b/i, icon: '☁️' },
  { test: /\b(evaporat|vapou?r|steam|bhaap)\b/i, icon: '♨️' },
  { test: /\b(river|sea|ocean|lake|nadi)\b/i, icon: '🌊' },
  { test: /\b(grass|ghaas)\b/i, icon: '🌱' },
  { test: /\b(rabbit|hare|khargosh)\b/i, icon: '🐇' },
  { test: /\b(fox|lomdi)\b/i, icon: '🦊' },
  { test: /\b(deer|hiran)\b/i, icon: '🦌' },
  { test: /\b(lion|tiger|sher)\b/i, icon: '🦁' },
  { test: /\b(snake|saanp)\b/i, icon: '🐍' },
  { test: /\b(eagle|hawk|bird|chidiya)\b/i, icon: '🦅' },
  { test: /\b(battery|cell)\b/i, icon: '🔋' },
  { test: /\b(switch)\b/i, icon: '🎚️' },
  { test: /\b(bulb|lamp|light|led)\b/i, icon: '💡' },
  { test: /\b(wire|current|electric)\b/i, icon: '⚡' },
  { test: /\b(mercury)\b/i, icon: '☿️' },
  { test: /\b(venus)\b/i, icon: '♀️' },
  { test: /\b(earth|prithvi)\b/i, icon: '🌍' },
  { test: /\b(mars|mangal)\b/i, icon: '🔴' },
  { test: /\b(jupiter)\b/i, icon: '🪐' },
  { test: /\b(saturn)\b/i, icon: '🪐' },
  { test: /\b(moon|chand)\b/i, icon: '🌙' },
  { test: /\b(star|tara)\b/i, icon: '⭐' },
  { test: /\b(heart|dil)\b/i, icon: '❤️' },
  { test: /\b(brain|dimag)\b/i, icon: '🧠' },
  { test: /\b(seed|beej)\b/i, icon: '🌰' },
  { test: /\b(flower|phool)\b/i, icon: '🌸' },
  { test: /\b(root|jad)\b/i, icon: '🪵' },
  { test: /\b(energy|urja)\b/i, icon: '⚡' },
  { test: /\b(fire|aag|heat|garmi)\b/i, icon: '🔥' },
  { test: /\b(air|hawa|wind)\b/i, icon: '🌬️' },
];

/** Return an emoji for a label, falling back to a numbered marker. */
export function iconFor(label: string, index = 0): string {
  for (const rule of RULES) {
    if (rule.test.test(label)) return rule.icon;
  }
  const numbers = ['1️⃣', '2️⃣', '3️⃣', '4️⃣', '5️⃣', '6️⃣', '7️⃣', '8️⃣', '9️⃣', '🔟'];
  return numbers[index] ?? '🔹';
}
