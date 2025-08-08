export const UpgradeTrees = {
  player: {
    speed1: { name: 'Vitesse I', req: [], effect: s => s.player.speed += 40 },
    speed2: { name: 'Vitesse II', req: ['speed1'], effect: s => s.player.speed += 40 },
  },
  wall: {
    armor1: { name: 'Blindage I', req: [], effect: (s,e)=> e.upgrades.armor=(e.upgrades.armor||0)+1 },
  },
  turret: {
    dmg1: { name: 'Dégâts I', req: [], effect: (s,e)=> e.upgrades.dmg=(e.upgrades.dmg||0)+1 },
    rof1: { name: 'Cadence I', req: [], effect: (s,e)=> e.upgrades.rof=(e.upgrades.rof||0)+1 },
  }
};

export function applyUpgrade(scene, ent, tree, key) {
  const node = UpgradeTrees[tree]?.[key];
  if (!node) return false;
  if (!node.req.every(k => ent.upgrades[k])) return false;
  node.effect(scene, ent);
  ent.upgrades[key] = true;
  return true;
}
