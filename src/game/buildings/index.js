import { Turret } from './Turret.js';

const registry = new Map();

export function register(kind, cls) { registry.set(kind, cls); }
export function create(kind, x, y, opts={}) {
  const C = registry.get(kind);
  if (!C) throw new Error('Unknown building: '+kind);
  return new C(x, y, opts);
}

register('turret', Turret);
