import { useEffect, useState } from 'react'

function AeroBackground() {
  const [AeroShards, setAeroShards] = useState(null)

  useEffect(() => {
    let mounted = true

    import('./AeroShards.jsx')
      .then(({ default: Component }) => {
        if (mounted) setAeroShards(() => Component)
      })
      .catch((error) => {
        console.warn('AeroShards background unavailable; using the static backdrop.', error)
      })

    return () => {
      mounted = false
    }
  }, [])

  return (
    <div className="aero-background" aria-hidden="true">
      {AeroShards && (
        <AeroShards
          className="aero-background__shader"
          shardColor="#9aaca7"
          accentColor="#82956d"
          lightMode
          placement="full"
          material="glass"
          count={320}
          depthOfField={0.65}
          glow={0.2}
          grain={0.025}
          vignette={0.4}
          intro={false}
          mouseInteraction={false}
          markers="none"
          pulseOnClick={false}
          holdToGather={false}
          paused
          dpr={0.75}
          onError={(error) => console.warn('AeroShards background unavailable; using the static backdrop.', error)}
        />
      )}
    </div>
  )
}

export default AeroBackground
