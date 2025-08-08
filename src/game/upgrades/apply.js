import { Trees } from './trees.js';

export function applyUpgrade(entity, treeName, key) {
  const tree = Trees[treeName];
  if (!tree) return false;
  const node = tree[key];
  if (!node) return false;
  if (!entity.upgrades) entity.upgrades = {};
  if (!node.req.every(k => entity.upgrades[k])) return false;
  node.effect(entity);
  entity.upgrades[key] = true;
  return true;
}
