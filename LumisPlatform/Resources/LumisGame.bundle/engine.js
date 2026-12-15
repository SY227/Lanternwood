/* Lumi's Star Cup. The engine stores story checkpoints and how each was reached. */
(function (root, factory) {
  'use strict';
  if (typeof module === 'object' && module.exports) {
    module.exports = factory(require('./content.js'));
  } else {
    root.STAR_CUP_ENGINE = factory(root.STAR_CUP_CONTENT);
  }
}(typeof globalThis !== 'undefined' ? globalThis : this, function (content) {
  'use strict';

  const VERSION = 'star-cup-grade2-focus-1';
  const LEGACY_VERSION = 'star-cup-grade2-6';
  const WORLD_IDS = ['echo', 'cloud', 'cave', 'shore', 'peak', 'fortress'];
  const KEYS = ['schema', 'content', 'world', 'lesson', 'phase', 'history', 'settings', 'completed'];
  const focusedKeys = KEYS.concat('outcomes');
  const worldIds = content.worlds.map(world => world.id);
  if (worldIds.length !== WORLD_IDS.length || !worldIds.every((id, i) => id === WORLD_IDS[i])) {
    throw new Error('Unexpected Star Cup story order.');
  }

  const lessonIds = content.worlds.flatMap(world => {
    if (!Array.isArray(world.lessons) || world.lessons.length !== 4) {
      throw new Error('Each world needs four questions.');
    }
    return world.lessons.map(q => q.id);
  });
  if (!lessonIds.every(id => typeof id === 'string' && id.length > 0) ||
      new Set(lessonIds).size !== lessonIds.length) {
    throw new Error('Every question needs a unique ID.');
  }
  const legacyIds = worldIds.flatMap(world => Array.from({length: 8}, (_, i) => world + '-0' + (i + 1)));

  function record(value) {
    return value !== null && typeof value === 'object' && !Array.isArray(value);
  }

  function exactKeys(value, expected) {
    return record(value) && Object.keys(value).length === expected.length &&
      expected.every(key => Object.prototype.hasOwnProperty.call(value, key));
  }

  function create() {
    return {
      schema: 1, content: VERSION, world: 0, lesson: 0, phase: 'opening',
      history: [], settings: {sound: true, motion: true}, completed: [], outcomes: {}
    };
  }

  // A story save must describe one reachable checkpoint in this version's route.
  // Full semantic validation happens before importing or mapping an older backup.
  function validRoute(state, legacy) {
    const width = legacy ? 8 : 4;
    const ids = legacy ? legacyIds : lessonIds;
    if (!exactKeys(state, legacy ? KEYS : focusedKeys) || state.schema !== 1 ||
        state.content !== (legacy ? LEGACY_VERSION : VERSION) ||
        !Number.isInteger(state.world) || state.world < 0 || state.world >= worldIds.length ||
        !Number.isInteger(state.lesson) || state.lesson < 0 || state.lesson >= width ||
        !Array.isArray(state.history) || state.history.length > ids.length ||
        !Array.isArray(state.completed) || !exactKeys(state.settings, ['sound', 'motion']) ||
        typeof state.settings.sound !== 'boolean' || typeof state.settings.motion !== 'boolean') return false;

    const n = state.history.length;
    for (let i = 0; i < n; i++) {
      if (state.history[i] !== ids[i]) return false;
    }
    if (!legacy && (!exactKeys(state.outcomes, state.history) ||
        !Object.values(state.outcomes).every(value => ['solved', 'guided', 'carried'].includes(value)))) return false;
    if (state.completed.length !== Math.floor(n / width)) return false;
    for (let i = 0; i < state.completed.length; i++) {
      if (state.completed[i] !== worldIds[i]) return false;
    }

    const base = state.world * width;
    const last = state.world === worldIds.length - 1;
    switch (state.phase) {
      case 'opening': return state.world === 0 && state.lesson === 0 && n === 0;
      case 'arrival': return state.lesson === 0 && n === base;
      case 'fortress': return last && state.lesson === 0 && n === base;
      case 'lesson': return n === base + state.lesson;
      case 'interlude': return state.lesson > 0 && state.lesson % 2 === 0 && n === base + state.lesson;
      case 'reward': return state.lesson === width - 1 && n === base + width;
      case 'transition': return !last && state.lesson === width - 1 && n === base + width;
      case 'finale':
      case 'finished': return last && state.lesson === width - 1 && n === ids.length;
      default: return false;
    }
  }

  function validate(state) {
    return validRoute(state, false);
  }

  function copy(state) {
    if (!validate(state)) throw new TypeError('Invalid Star Cup progress.');
    return {...state, history: state.history.slice(), settings: {...state.settings},
      completed: state.completed.slice(), outcomes: {...state.outcomes}};
  }

  function migrate(old) {
    // Two older checkpoints represent one quarter of the shorter level. A carried
    // checkpoint is journey credit; it makes no claim about a new puzzle answer.
    const state = create();
    state.world = old.world;
    state.lesson = Math.floor(old.lesson / 2);
    state.phase = old.phase === 'interlude' && old.lesson !== 4 ? 'lesson' : old.phase;
    state.settings = {...old.settings};
    state.completed = old.completed.slice();
    state.history = lessonIds.slice(0, Math.floor(old.history.length / 2));
    for (const id of state.history) state.outcomes[id] = 'carried';
    return state;
  }

  function hydrate(raw) {
    if (raw === undefined || raw === null) return {state: create(), recovered: false};
    let parsed = raw;
    if (typeof raw === 'string') {
      try { parsed = JSON.parse(raw); }
      catch (_) { return {state: create(), recovered: true, error: 'invalid-json'}; }
    }
    if (validate(parsed)) return {state: copy(parsed), recovered: false};
    if (validRoute(parsed, true)) return {state: migrate(parsed), recovered: false, migrated: true};
    return {state: create(), recovered: true, error: 'invalid-progress'};
  }

  function advance(state) {
    const next = copy(state);
    switch (next.phase) {
      case 'opening': next.phase = 'arrival'; break;
      case 'arrival': next.phase = next.world === worldIds.length - 1 ? 'fortress' : 'lesson'; break;
      case 'fortress':
      case 'interlude': next.phase = 'lesson'; break;
      case 'reward': next.phase = next.world === worldIds.length - 1 ? 'finale' : 'transition'; break;
      case 'transition': next.world += 1; next.lesson = 0; next.phase = 'arrival'; break;
      case 'finale': next.phase = 'finished'; break;
    }
    return next;
  }

  function completeLesson(state, id, outcome = 'solved') {
    const next = copy(state);
    if (next.phase !== 'lesson' || id !== lessonIds[next.history.length]) {
      throw new RangeError('Only the current question can be completed.');
    }
    if (outcome !== 'guided' && outcome !== 'solved') throw new TypeError('Invalid question outcome.');
    next.history.push(id);
    next.outcomes[id] = outcome;
    if (next.lesson === 3) {
      next.completed.push(worldIds[next.world]);
      next.phase = 'reward';
    } else {
      next.lesson += 1;
      if (next.lesson === 2) next.phase = 'interlude';
    }
    return next;
  }

  function setSettings(state, patch) {
    const next = copy(state);
    if (!record(patch) || Object.keys(patch).some(key =>
      (key !== 'sound' && key !== 'motion') || typeof patch[key] !== 'boolean')) {
      throw new TypeError('Settings accept only sound and motion booleans.');
    }
    Object.assign(next.settings, patch);
    return next;
  }

  return Object.freeze({create, validate, hydrate, advance, completeLesson, setSettings});
}));
