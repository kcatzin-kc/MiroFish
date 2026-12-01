import assert from 'node:assert/strict'
import test from 'node:test'

import {
  isSavingMemoryStatus,
  isTerminalRun,
  shouldAttachToRun,
} from './simulationAttach.js'
import { claimSimulationAttach } from './simulationAttachGuard.js'

test('an idle run is started instead of attached', () => {
  assert.equal(shouldAttachToRun({ runner_status: 'idle' }), false)
  assert.equal(shouldAttachToRun(null), false)
})

test('a live, finished, or saving run is attached and not force-started', () => {
  for (const runner_status of [
    'running',
    'starting',
    'paused',
    'stopping',
    'saving_memory',
    'completed',
    'stopped',
    'failed',
  ]) {
    assert.equal(shouldAttachToRun({ runner_status }), true)
  }
  assert.equal(isTerminalRun({ runner_status: 'completed' }), true)
  assert.equal(isTerminalRun({ runner_status: 'saving_memory' }), false)
})

test('finished platforms still waiting on memory are saving, not running', () => {
  assert.equal(isSavingMemoryStatus({
    runner_status: 'running',
    twitter_completed: true,
    reddit_completed: true,
    twitter_actions_count: 10,
    reddit_actions_count: 4,
  }), true)
  assert.equal(isSavingMemoryStatus({
    runner_status: 'saving_memory',
    memory_ingestion_pending: true,
  }), true)
  assert.equal(isSavingMemoryStatus({
    runner_status: 'running',
    twitter_completed: false,
    reddit_completed: true,
    twitter_actions_count: 3,
    reddit_actions_count: 3,
  }), false)
})

test('a second mount waits on the in-flight attach', async () => {
  const first = claimSimulationAttach('sim-guard')
  const second = claimSimulationAttach('sim-guard')
  assert.equal(first.leader, true)
  assert.equal(second.leader, false)

  let released = false
  const waiting = second.ready.then(() => {
    released = true
  })
  assert.equal(released, false)
  first.release()
  await waiting
  assert.equal(released, true)

  const third = claimSimulationAttach('sim-guard')
  assert.equal(third.leader, true)
  third.release()
})
