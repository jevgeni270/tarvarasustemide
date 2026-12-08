const assert = require('node:assert/strict');
const fs = require('node:fs');
const vm = require('node:vm');

const source = fs.readFileSync('script.js', 'utf8');
const wanted = { Left: 37, Up: 38, Right: 39, Down: 40 };

function start() {
  const tiles = [], handlers = new Map(), alerts = [];
  const score = { innerHTML: '0' };
  const dom = {
    querySelector: () => ({ appendChild: tile => tiles.push(tile) }),
    getElementById: () => score,
    createElement: () => {
      let text = '0';
      return { get innerHTML() { return text; }, set innerHTML(v) { text = String(v); } };
    },
    addEventListener: (name, fn) => handlers.set(name, fn),
    removeEventListener: name => handlers.delete(name)
  };
  let positions = [0, 7], i = 0;
  const math = Object.create(Math);
  math.random = () => (positions[i++ % positions.length] + 0.5) / 16;
  vm.runInNewContext(source, { document: dom, Math: math, alert: s => alerts.push(s) }, {filename:'script.js'});
  handlers.get('DOMContentLoaded')();
  return {
    board: () => tiles.map(tile => Number(tile.innerHTML)),
    score: () => Number(score.innerHTML),
    alerts,
    seed: (values, spawn) => {
      tiles.forEach((tile, index) => tile.innerHTML = values[index] ?? 0);
      positions = [spawn];
    },
    press: direction => handlers.get('keyup')?.({keyCode:wanted[direction]})
  };
}
const initial = start();
assert.equal(initial.board().length,16);
assert.equal(initial.board().filter(v => v===2).length,2);
assert.equal(initial.score(),0);
console.log('Algseis: 16 ruutu, kaks numbrit 2, skoor 0.');
for (const [direction, from, to] of [['Left',5,4],['Right',5,7],['Up',5,1],['Down',5,13]]) {
  const game = start();
  const values = Array(16).fill(0);
  values[from]=2;
  game.seed(values,15);
  game.press(direction);
  assert.equal(game.board()[to],2);
  assert.equal(game.board()[from],0);
  assert.equal(game.score(),0);
  console.log('Arrow'+direction+': OK');
}
const merge = start();
merge.seed([2,2],15);
merge.press('Left');
assert.equal(merge.board()[0],4);
assert.equal(merge.score(),4);
console.log('Sama rea 2 + 2: ruudus 4, skoor 4.');

const game = start();
game.seed([2,4,8,2,2,16,32,64,16,32,64,128,64,128,0,256],15);
const before = game.board(), scoreBefore=game.score();
game.press('Left');
const after = game.board();
console.log('BUG-001 enne: '+JSON.stringify(before)+'; skoor '+scoreBefore);
console.log('BUG-001 pärast: '+JSON.stringify(after)+'; skoor '+game.score());
assert.equal(game.alerts.length,0);
assert.deepEqual(after,[2,4,8,4,16,32,64,0,16,32,64,128,64,128,256,2]);
assert.equal(game.score(),4);
console.log('BUG-001: kinnitatud JavaScripti loogikakontrollis.');
