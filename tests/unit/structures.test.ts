import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CircularQueue, LinkedList, Stack } from '../../src/structures';
import { mulberry32 } from '../../src/rng';

test('stack matches a native array over random push and pop operations', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const s = new Stack();
    const model: number[] = [];
    for (let op = 0; op < 60; op++) {
      if (rnd() < 0.6 || model.length === 0) {
        const v = Math.floor(rnd() * 100);
        s.push(v);
        model.push(v);
      } else {
        assert.equal(s.pop(), model.pop(), `seed=${seed} op=${op}`);
      }
      assert.deepEqual(s.toArray(), model);
    }
  }
});

test('stack reports overflow and underflow without changing its contents', () => {
  const s = new Stack(2);
  assert.equal(s.pop(), undefined);
  assert.equal(s.push(1), true);
  assert.equal(s.push(2), true);
  assert.equal(s.push(3), false);
  assert.deepEqual(s.toArray(), [1, 2]);
  const t = s.trace();
  assert.equal(t.ok, false);
  assert.ok(t.steps.some((st) => st.action === 'error'));
});

test('stack TOP pointer follows the top value', () => {
  const s = new Stack();
  s.push(10);
  s.push(20);
  s.pop();
  const t = s.trace();
  const last = t.steps.at(-2);
  assert.equal(last?.pointers.TOP, 0);
  assert.equal(t.steps.at(-1)?.action, 'done');
});

test('circular queue is first in, first out across wrap-around', () => {
  const q = new CircularQueue(4);
  for (const v of [1, 2, 3, 4]) assert.equal(q.enqueue(v), true);
  assert.equal(q.enqueue(5), false, 'full queue rejects');
  assert.equal(q.dequeue(), 1);
  assert.equal(q.dequeue(), 2);
  assert.equal(q.enqueue(5), true, 'slot freed by dequeue is reused');
  assert.equal(q.enqueue(6), true);
  assert.deepEqual(q.toArray(), [3, 4, 5, 6]);
  assert.equal(q.dequeue(), 3);
  assert.equal(q.dequeue(), 4);
  assert.equal(q.dequeue(), 5);
  assert.equal(q.dequeue(), 6);
  assert.equal(q.dequeue(), undefined);
});

test('circular queue matches a native array model over random operations', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const cap = 1 + Math.floor(rnd() * 6);
    const q = new CircularQueue(cap);
    const model: number[] = [];
    for (let op = 0; op < 80; op++) {
      if (rnd() < 0.55) {
        const v = Math.floor(rnd() * 50);
        const ok = q.enqueue(v);
        assert.equal(ok, model.length < cap, `seed=${seed} op=${op}`);
        if (ok) model.push(v);
      } else {
        assert.equal(q.dequeue(), model.shift(), `seed=${seed} op=${op}`);
      }
      assert.deepEqual(q.toArray(), model);
    }
  }
});

test('circular queue rejects an invalid capacity', () => {
  assert.throws(() => new CircularQueue(0), RangeError);
  assert.throws(() => new CircularQueue(1.5), RangeError);
});

test('circular queue pointers move as values enter and leave', () => {
  const q = new CircularQueue(3);
  q.enqueue(7);
  q.enqueue(8);
  q.dequeue();
  const steps = q.trace().steps;
  const afterDequeue = steps.find((st) => st.action === 'dequeue');
  assert.equal(afterDequeue?.pointers.FRONT, 1);
  assert.equal(afterDequeue?.pointers.REAR, 1);
});

test('linked list matches a native array model over random inserts and deletes', () => {
  for (let seed = 1; seed <= 30; seed++) {
    const rnd = mulberry32(seed);
    const list = new LinkedList();
    const model: number[] = [];
    for (let op = 0; op < 50; op++) {
      const r = rnd();
      const v = Math.floor(rnd() * 20);
      if (r < 0.3) {
        list.insertHead(v);
        model.unshift(v);
      } else if (r < 0.6) {
        list.insertTail(v);
        model.push(v);
      } else {
        const idx = model.indexOf(v);
        assert.equal(list.delete(v), idx !== -1, `seed=${seed} op=${op}`);
        if (idx !== -1) model.splice(idx, 1);
      }
      assert.deepEqual(list.toArray(), model);
    }
  }
});

test('linked list find returns the index of the first match or -1', () => {
  const list = new LinkedList([4, 9, 4]);
  assert.equal(list.find(4), 0);
  assert.equal(list.find(9), 1);
  assert.equal(list.find(100), -1);
});

test('linked list delete reports a miss and keeps the list unchanged', () => {
  const list = new LinkedList([1, 2]);
  assert.equal(list.delete(5), false);
  assert.deepEqual(list.toArray(), [1, 2]);
});

test('linked list HEAD moves when the head changes', () => {
  const list = new LinkedList([3]);
  list.insertHead(1);
  const insert = list.trace().steps.find((st) => st.action === 'insert');
  assert.equal(insert?.pointers.HEAD, 0);
  assert.deepEqual(insert?.items, [1, 3]);
});

test('every trace ends with a done step holding the final contents', () => {
  const s = new Stack(5, [1, 2]);
  s.push(3);
  const t = s.trace();
  assert.deepEqual(t.final, [1, 2, 3]);
  assert.deepEqual(t.steps.at(-1)?.items, [1, 2, 3]);
});
