/* ==========================================================================
   GRIND SEASON — Cloud Firestore board sync
   --------------------------------------------------------------------------
   Bidirectional bridge between the in-memory `state` and Firestore:

     users/{uid}                  XP, season, streak, daily counters, settings
     users/{uid}/todos/{todoId}   one document per quest

   - `open(uid, callbacks)` subscribes to both paths and calls
     `callbacks.onBoardReady({ meta, metaExists, todos })` once both have
     delivered their first snapshot.
   - The app then calls `begin(state)` to establish the baseline.
   - Every later `saveState()` is diffed against that baseline and only the
     changed todo documents / profile document are written.
   - Local pending writes are overlaid on incoming snapshots so fast typing,
     quick undo and slow networks never make the UI jump backwards.
   - Failed writes stay pending, are reported through `onStatus`, and can be
     retried with `retry()` without losing the user's edits.
   ========================================================================== */

'use strict';

const CloudSync = (function createCloudSync() {
  const META_DEBOUNCE_MS = 280;

  let session = null;
  let generation = 0;
  let unsubs = [];
  let readyFired = false;
  let active = false;

  let metaLoaded = false;
  let todosLoaded = false;
  let metaExists = false;
  let remoteMeta = null;
  let remoteTodos = new Map();

  /* Pending local intent. `pendingTodos`: id -> { token, type, data } */
  let pendingTodos = new Map();
  let pendingMeta = null; // { token, data }
  let metaTimer = null;
  let todoSeq = 0;
  let metaSeq = 0;

  /* What the local state currently wants Firestore to contain (JSON strings). */
  let desiredTodos = new Map();
  let desiredMeta = '';

  let todoErrors = new Map();
  let metaError = null;
  let listenerError = null;
  let fatalError = null;
  let fatalNotified = false;
  let lastStatusKey = '';

  function serializeTask(task) {
    return JSON.stringify(serializeTaskForCloud(task));
  }

  function serializeMeta(meta) {
    return JSON.stringify(serializeMetaForCloud(meta || {}));
  }

  /** Deterministic JSON (sorted keys) so equal payloads always compare equal. */
  function stableStringify(value) {
    if (value === null || typeof value !== 'object') return JSON.stringify(value === undefined ? null : value);
    if (Array.isArray(value)) return `[${value.map(stableStringify).join(',')}]`;
    const keys = Object.keys(value).sort();
    return `{${keys.map((key) => `${JSON.stringify(key)}:${stableStringify(value[key])}`).join(',')}}`;
  }

  /** Remote docs carry server fields (updatedAt) and the injected `id`; ignore both. */
  function comparableRemote(doc) {
    if (!doc || typeof doc !== 'object') return '';
    const copy = { ...doc };
    delete copy.updatedAt;
    delete copy.id;
    return stableStringify(copy);
  }

  function emitStatus() {
    if (!session) return;
    let error = null;
    if (listenerError) error = listenerError;
    else if (fatalError && !readyFired) error = null;
    else if (metaError) error = metaError;
    else if (todoErrors.size) error = todoErrors.values().next().value;

    const pending = pendingTodos.size + (pendingMeta ? 1 : 0);
    const key = `${pending}|${Cloud.errorCode(error)}|${Cloud.errorDetail(error)}|${listenerError ? 'listener' : ''}`;
    if (key === lastStatusKey) return;
    lastStatusKey = key;
    session.callbacks.onStatus({ pending, error });
  }

  function detachListeners() {
    const current = unsubs;
    unsubs = [];
    for (const unsubscribe of current) {
      try {
        if (typeof unsubscribe === 'function') unsubscribe();
      } catch (err) {
        // Listener teardown is best-effort.
      }
    }
  }

  /* ---------- Snapshot merging ---------- */

  function collectMergedTodos() {
    const source = new Map();
    for (const [id, data] of remoteTodos) {
      source.set(id, { ...(data || {}), id });
    }
    for (const [id, entry] of pendingTodos) {
      if (entry.type === 'delete') source.delete(id);
      else source.set(id, { ...(entry.data || {}), id });
    }
    return sanitizeTaskList(Array.from(source.values()));
  }

  function handleListenerError(error) {
    if (!session) return;
    if (!readyFired) {
      fatalError = error;
      detachListeners();
      if (!fatalNotified) {
        fatalNotified = true;
        session.callbacks.onFatal(error);
      }
      return;
    }
    listenerError = error;
    detachListeners();
    emitStatus();
  }

  function maybeReady() {
    if (!session || readyFired || fatalError) return;
    if (!metaLoaded || !todosLoaded) return;
    readyFired = true;
    session.callbacks.onBoardReady({
      meta: metaExists ? remoteMeta : null,
      metaExists,
      todos: collectMergedTodos(),
    });
  }

  function attachListeners() {
    if (!session) return;
    const gen = generation;
    const uid = session.uid;

    unsubs.push(Cloud.subscribeMeta(uid, (exists, data) => {
      if (gen !== generation || !session) return;
      metaExists = Boolean(exists);
      remoteMeta = exists ? (data || {}) : null;
      metaLoaded = true;

      if (!readyFired) {
        maybeReady();
        return;
      }
      if (!active) return;

      const merged = pendingMeta ? pendingMeta.data : remoteMeta;
      desiredMeta = merged ? serializeMeta(merged) : '';
      session.callbacks.onMeta(merged, { exists: metaExists });
    }, (error) => {
      if (gen === generation) handleListenerError(error);
    }));

    unsubs.push(Cloud.subscribeTodos(uid, (docs) => {
      if (gen !== generation || !session) return;
      const nextRemote = new Map();
      for (const item of docs || []) {
        if (!item || !isValidTaskId(item.id)) continue;
        nextRemote.set(item.id, item);
      }
      remoteTodos = nextRemote;
      todosLoaded = true;

      if (!readyFired) {
        maybeReady();
        return;
      }
      if (!active) return;

      const merged = collectMergedTodos();
      desiredTodos = new Map(merged.map((task) => [task.id, serializeTask(task)]));
      session.callbacks.onTodos(merged);
    }, (error) => {
      if (gen === generation) handleListenerError(error);
    }));
  }

  /* ---------- Writes ---------- */

  function dispatchMeta(token) {
    if (!session || !pendingMeta || pendingMeta.token !== token) return;
    const uid = session.uid;
    const data = pendingMeta.data;
    Cloud.setMeta(uid, data).then(() => {
      if (!session || session.uid !== uid) return;
      if (pendingMeta && pendingMeta.token === token) {
        pendingMeta = null;
        metaError = null;
        emitStatus();
      }
    }).catch((error) => {
      if (!session || session.uid !== uid) return;
      if (pendingMeta && pendingMeta.token === token) {
        metaError = error;
        emitStatus();
      }
    });
  }

  function queueMetaWrite(data, immediate) {
    const token = ++metaSeq;
    pendingMeta = { token, data };
    if (metaTimer) window.clearTimeout(metaTimer);
    metaTimer = window.setTimeout(() => {
      metaTimer = null;
      dispatchMeta(token);
    }, immediate ? 0 : META_DEBOUNCE_MS);
    emitStatus();
  }

  function dispatchTodo(id, entry) {
    if (!session) return;
    const uid = session.uid;
    const request = entry.type === 'delete'
      ? Cloud.deleteTodo(uid, id)
      : Cloud.setTodo(uid, id, entry.data);

    request.then(() => {
      if (!session || session.uid !== uid) return;
      if (pendingTodos.get(id) === entry) {
        pendingTodos.delete(id);
        todoErrors.delete(id);
        emitStatus();
      }
    }).catch((error) => {
      if (!session || session.uid !== uid) return;
      if (pendingTodos.get(id) === entry) {
        todoErrors.set(id, error);
        emitStatus();
      }
    });
  }

  function queueTodoWrite(id, type, data) {
    const entry = { token: ++todoSeq, type, data: data || null };
    pendingTodos.set(id, entry);
    todoErrors.delete(id);
    dispatchTodo(id, entry);
    emitStatus();
  }

  /* ---------- Public lifecycle ---------- */

  function close() {
    generation += 1;
    detachListeners();
    if (metaTimer) window.clearTimeout(metaTimer);
    metaTimer = null;
    session = null;
    readyFired = false;
    active = false;
    metaLoaded = false;
    todosLoaded = false;
    metaExists = false;
    remoteMeta = null;
    remoteTodos = new Map();
    pendingTodos = new Map();
    pendingMeta = null;
    desiredTodos = new Map();
    desiredMeta = '';
    todoErrors = new Map();
    metaError = null;
    listenerError = null;
    fatalError = null;
    fatalNotified = false;
    lastStatusKey = '';
  }

  function open(uid, callbacks) {
    close();
    if (!uid || typeof uid !== 'string') throw new Error('CloudSync.open requires a user id.');
    session = { uid, callbacks: callbacks || {} };
    lastStatusKey = '';
    attachListeners();
  }

  /**
   * Establishes the local state as the baseline for diffing, then reconciles
   * once: a brand-new board gets its profile doc, and any doc that was repaired
   * or normalized on load (missing `order`, older schema, invalid values) is
   * rewritten so the cloud copy matches the canonical shape.
   */
  function begin(state, options = {}) {
    if (!session) return;
    active = true;
    const metaData = serializeMetaForCloud(state);
    desiredMeta = JSON.stringify(metaData);

    const wanted = new Map();
    for (const task of state.tasks || []) wanted.set(task.id, task);
    desiredTodos = new Map(Array.from(wanted, ([id, task]) => [id, serializeTask(task)]));
    emitStatus();

    const remoteMetaMatches = metaExists && comparableRemote(remoteMeta) === stableStringify(metaData);
    if (!remoteMetaMatches || options.metaDirty) queueMetaWrite(metaData, true);

    for (const [id, task] of wanted) {
      const json = serializeTask(task);
      const remote = remoteTodos.get(id);
      if (!remote || comparableRemote(remote) !== stableStringify(JSON.parse(json))) {
        queueTodoWrite(id, 'set', JSON.parse(json));
      }
    }
    for (const id of Array.from(remoteTodos.keys())) {
      if (!wanted.has(id)) queueTodoWrite(id, 'delete', null);
    }
    emitStatus();
  }

  /** Called by store.saveState() after every local mutation. */
  function saveState(state) {
    if (!session || !active) return;

    const metaData = serializeMetaForCloud(state);
    const metaJson = JSON.stringify(metaData);
    if (metaJson !== desiredMeta) {
      desiredMeta = metaJson;
      queueMetaWrite(metaData, false);
    }

    const nextTodos = new Map();
    for (const task of state.tasks || []) {
      nextTodos.set(task.id, serializeTask(task));
    }

    for (const [id, json] of nextTodos) {
      if (desiredTodos.get(id) !== json) {
        desiredTodos.set(id, json);
        queueTodoWrite(id, 'set', JSON.parse(json));
      }
    }
    for (const id of Array.from(desiredTodos.keys())) {
      if (!nextTodos.has(id)) {
        desiredTodos.delete(id);
        queueTodoWrite(id, 'delete', null);
      }
    }

    emitStatus();
  }

  /** Re-subscribes after the very first board load failed. */
  function retryInitial() {
    if (!session) return;
    fatalError = null;
    fatalNotified = false;
    listenerError = null;
    metaLoaded = false;
    todosLoaded = false;
    metaExists = false;
    remoteMeta = null;
    remoteTodos = new Map();
    readyFired = false;
    active = false;
    generation += 1;
    lastStatusKey = '';
    detachListeners();
    attachListeners();
  }

  /** Retries failed writes and/or a dropped listener. */
  function retry() {
    if (!session) return;
    if (fatalError && !readyFired) {
      retryInitial();
      return;
    }

    if (listenerError) {
      listenerError = null;
      generation += 1;
      detachListeners();
      attachListeners();
    }

    if (pendingMeta) {
      if (metaTimer) window.clearTimeout(metaTimer);
      metaTimer = null;
      metaError = null;
      dispatchMeta(pendingMeta.token);
    }

    for (const [id, entry] of Array.from(pendingTodos.entries())) {
      todoErrors.delete(id);
      dispatchTodo(id, entry);
    }
    emitStatus();
  }

  return {
    open,
    begin,
    saveState,
    retryInitial,
    retry,
    close,
    isActive() { return Boolean(session && active); },
  };
})();
