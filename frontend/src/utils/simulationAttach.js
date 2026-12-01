const ATTACHABLE_STATUSES = new Set([
  'starting',
  'running',
  'paused',
  'stopping',
  'saving_memory',
  'completed',
  'stopped',
  'failed',
])

export function platformsCompleted(data) {
  if (!data) return false

  const twitterCompleted = data.twitter_completed === true
  const redditCompleted = data.reddit_completed === true
  const twitterEnabled = (data.twitter_actions_count > 0) || data.twitter_running || twitterCompleted
  const redditEnabled = (data.reddit_actions_count > 0) || data.reddit_running || redditCompleted

  if (!twitterEnabled && !redditEnabled) return false
  if (twitterEnabled && !twitterCompleted) return false
  if (redditEnabled && !redditCompleted) return false
  return true
}

export function isSavingMemoryStatus(data) {
  if (!data) return false
  if (data.runner_status === 'saving_memory' || data.memory_ingestion_pending === true) {
    return true
  }
  return platformsCompleted(data) && [
    'running',
    'starting',
    'paused',
    'stopping',
  ].includes(data.runner_status)
}

export function shouldAttachToRun(data) {
  if (!data) return false
  return ATTACHABLE_STATUSES.has(data.runner_status)
}

export function isTerminalRun(data) {
  const status = data?.runner_status
  return status === 'completed' || status === 'stopped' || status === 'failed'
}
