import { Engine } from './src/core/Engine.js';
import { Scene } from './src/game/Scene.js';
import { UI } from './src/ui/UI.js';
import { Menu } from './src/ui/Menu.js';

const canvas = /** @type {HTMLCanvasElement} */ (document.getElementById('gameCanvas'));
const engine = new Engine(canvas);
const ui = new UI();

// Export the menu instance globally
window.__MENU__ = new Menu((settings) => {
  const scene = new Scene(engine, ui);
  engine.setScene(scene);
  engine.start();
  window.__GAME__ = { engine, ui, scene, menu: window.__MENU__ };
});

window.__MENU__.show();
