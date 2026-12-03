import { useMagnetic } from '../hooks/useMagnetic.js'

/** Any element (default <a>) with a magnetic hover. `as` can also be a component like Link. */
export default function Magnetic({ as: Tag = 'a', strength = 0.3, ...props }) {
  const ref = useMagnetic(strength)
  return <Tag ref={ref} {...props} />
}
