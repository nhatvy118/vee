import { WorkCard } from '../components/Cards'
import { works } from '../content/profile'

export default function WorkList() {
  return (
    <div className="page">
      <p className="eyebrow">Dự án</p>
      <h1>Những thứ mình đã làm</h1>
      <div className="grid grid--2">
        {works.map((w) => (
          <WorkCard key={w.slug} work={w} />
        ))}
      </div>
    </div>
  )
}
