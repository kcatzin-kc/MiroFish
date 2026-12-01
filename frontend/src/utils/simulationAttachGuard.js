const claims = new Map()

// One in-flight attach/start per simulation. A second Step3 mount waits
// instead of sending another /start.
export function claimSimulationAttach(simulationId) {
  const existing = claims.get(simulationId)
  if (existing) {
    return { leader: false, ready: existing.ready, release() {} }
  }

  let releaseClaim
  const ready = new Promise((resolve) => {
    releaseClaim = resolve
  })
  const record = { ready }
  claims.set(simulationId, record)

  return {
    leader: true,
    ready,
    release() {
      releaseClaim()
      if (claims.get(simulationId) === record) {
        claims.delete(simulationId)
      }
    },
  }
}
