import { WorkCard } from '../components/Cards'
import { works } from '../content/work'

export default function WorkList() {
  return (
    <div className="page">
      <p className="eyebrow">Work</p>
      <h1>Things I’ve built</h1>
      <div className="grid grid--2">
        {works.map((w) => (
          <WorkCard key={w.slug} work={w} />
        ))}
      </div>
    </div>
  )
}
