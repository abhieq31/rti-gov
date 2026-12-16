import assert from 'node:assert/strict';
import test from 'node:test';
import {
  addDays,
  appealDecisionDue,
  daysRemaining,
  demoTimeline,
  formatDue,
  indiaToday,
  parseDue,
  statutoryDue,
  suggestAuthorityCode,
} from '../lib/rti.ts';

test('a normal request is due 30 calendar days later', () => {
  const filed = new Date(2026, 7, 22);
  assert.equal(formatDue(statutoryDue(filed, false)), '21 Sep 2026');
});

test('life or liberty is the calendar date 48 hours later', () => {
  const filed = new Date(2026, 11, 16, 23, 30);
  assert.equal(formatDue(statutoryDue(filed, true)), '18 Dec 2026');
});

test('a first appeal is due 45 calendar days later', () => {
  const filed = new Date(2026, 11, 16);
  assert.equal(formatDue(appealDecisionDue(filed)), '30 Jan 2027');
});

test('parseDue reads short months, long months and a Closed prefix', () => {
  const sep = new Date(2026, 8, 21).setHours(0, 0, 0, 0);
  assert.equal(parseDue('21 Sep 2026'), sep);
  assert.equal(parseDue('21 September 2026'), sep);
  assert.equal(parseDue('Closed 14 Aug 2026'), new Date(2026, 7, 14).setHours(0, 0, 0, 0));
  assert.equal(Number.isNaN(parseDue('not a date')), true);
});

test('days remaining is negative after the due date and null when closed', () => {
  const today = new Date(2026, 11, 16);
  assert.equal(daysRemaining('1 Dec 2026', today), -15);
  assert.equal(daysRemaining('16 Dec 2026', today), 0);
  assert.equal(daysRemaining('21 Dec 2026', today), 5);
  assert.equal(daysRemaining('Closed 1 Dec 2026', today), null);
});

test('sample dates follow the India calendar, including after UTC midnight', () => {
  const eveningUtc = new Date(Date.UTC(2026, 11, 16, 20, 0, 0));
  assert.equal(formatDue(indiaToday(eveningUtc)), '17 Dec 2026');
});

test('the sample request stays inside the 30-day window', () => {
  const today = new Date(2026, 11, 16);
  const clock = demoTimeline(today);
  const left = daysRemaining(clock.requestDue, today);
  assert.equal(clock.requestFiled, formatDue(addDays(today, -8)));
  assert.ok(left !== null && left > 0 && left <= 30);
  const appealLeft = daysRemaining(clock.primaryAppealDue, today);
  assert.ok(appealLeft !== null && appealLeft > 0 && appealLeft <= 45);
});

test('a sentence suggests a central authority code', () => {
  assert.equal(suggestAuthorityCode('Inspection report for my railway station'), 'MORLY');
  assert.equal(suggestAuthorityCode('EPFO pension circular'), 'EPFO');
  assert.equal(suggestAuthorityCode('national highway tender'), 'NHAI');
  assert.equal(suggestAuthorityCode('the colour of the office wall'), undefined);
});
