export const Trees = {
  turret: {
    dmg1: { name: 'Dégâts I', req: [], effect: (t)=> t.dmg=(t.dmg||1)+0.5 },
    rng1: { name: 'Portée I', req: [], effect: (t)=> t.range+=40 },
    spd1: { name: 'Cadence I', req: [], effect: (t)=> t.cooldown=Math.max(0.2,(t.cooldown||0.6)-0.1) },
  }
};
