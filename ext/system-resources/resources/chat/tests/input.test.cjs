const test = require('node:test');
const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const ts = require('typescript');

const read = extension =>
  fs.readFileSync(path.join(__dirname, '../html/App.' + extension), 'utf8');
const compiled = ts.transpileModule(read('ts'), {
  compilerOptions: { target: ts.ScriptTarget.ES2020, module: ts.ModuleKind.CommonJS },
});

function mount() {
  const calls = [];
  const intervals = new Set();
  const timeouts = new Set();
  let listener;
  const modules = {
    vue: { defineComponent: options => options },
    './config': { default: { style: {}, templates: {}, fadeTimeout: 500 } },
    './utils': { post(url, data) {
      if (new URL(url).pathname === '/chatResult') calls.push(JSON.parse(data));
    } },
    './Message.vue': {},
    './Suggestions.vue': {},
  };
  const sandbox = {
    exports: {},
    require(name) {
      assert.ok(Object.hasOwn(modules, name), name);
      return modules[name];
    },
    window: {
      addEventListener(name, fn) { assert.equal(name, 'message'); listener = fn; },
      removeEventListener(name, fn) { assert.equal(fn, listener); listener = undefined; },
      setInterval(fn) { intervals.add(fn); return fn; },
      setTimeout(fn) { timeouts.add(fn); return fn; },
    },
    clearInterval: id => intervals.delete(id),
    clearTimeout: id => timeouts.delete(id),
    setTimeout: fn => fn(),
  };
  vm.runInNewContext(compiled.outputText, sandbox);
  const component = sandbox.exports.default;
  const app = Object.assign(component.data(), component.methods, { $refs: { input: { style: {} } } });
  Object.defineProperty(app, 'modeIdxGet', { get: component.computed.modeIdxGet });
  component.mounted.call(app);
  const fire = type => listener?.({ data: { type } });
  const enter = (overrides = {}) => {
    let prevented = false;
    app.keyDown({ key: 'Enter', keyCode: 13, preventDefault() { prevented = true; }, ...overrides });
    return prevented;
  };
  return { app, fire, enter, calls, intervals, timeouts, unmount: () => component.beforeUnmount.call(app) };
}

test('repeated open keeps one timer and host close discards a draft silently', () => {
  const { app, fire, calls, intervals } = mount();
  fire('ON_CLOSE');
  fire('ON_OPEN');
  app.message = 'draft';
  fire('ON_OPEN');
  assert.equal(intervals.size, 1);
  assert.equal(app.message, 'draft');
  fire('ON_CLOSE');
  fire('ON_CLOSE');
  assert.equal(app.message, '');
  assert.equal(app.showInput, false);
  assert.equal(intervals.size, 0);
  assert.deepEqual(calls, []);
});

test('one Enter keydown sends exactly once and releases focus', () => {
  const { app, fire, enter, calls, intervals } = mount();
  assert.match(read('vue'), /@keydown="keyDown"/);
  assert.doesNotMatch(read('vue'), /@keypress\.enter/);
  fire('ON_OPEN');
  app.message = 'hello';
  assert.equal(enter(), true);
  enter();
  fire('ON_CLOSE');
  assert.deepEqual(calls, [{ message: 'hello', mode: 'all' }]);
  assert.equal(intervals.size, 0);
});

test('composition and key repeat never submit the current draft', () => {
  const { app, fire, enter, calls } = mount();
  fire('ON_OPEN');
  app.message = 'こんにちは';
  assert.equal(enter({ isComposing: true }), false);
  assert.equal(enter({ keyCode: 229 }), false);
  assert.equal(enter({ repeat: true }), true);
  assert.deepEqual(calls, []);
  enter();
  assert.deepEqual(calls, [{ message: 'こんにちは', mode: 'all' }]);
});

test('Escape and empty Enter each cancel once', () => {
  const { app, fire, enter, calls } = mount();
  assert.match(read('vue'), /@keyup\.esc="hideInput\(true\)"/);
  fire('ON_OPEN');
  app.message = 'private draft';
  app.hideInput(true);
  app.hideInput(true);
  fire('ON_CLOSE');
  fire('ON_OPEN');
  enter();
  assert.deepEqual(calls, [{ canceled: true }, { canceled: true }]);
});

test('unmount removes the listener and active timers', () => {
  const { fire, app, intervals, timeouts, unmount } = mount();
  fire('ON_OPEN');
  app.resetShowWindowTimer();
  unmount();
  assert.equal(intervals.size, 0);
  assert.equal(timeouts.size, 0);
  app.showInput = false;
  fire('ON_OPEN');
  assert.equal(app.showInput, false);
});
