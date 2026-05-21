'use client'

interface HeatmapDay {
  date: string
  count: number
}

interface StreakHeatmapProps {
  reflections: Array<{ createdAt: string }>
  days?: number
}

export default function StreakHeatmap({ reflections, days = 70 }: StreakHeatmapProps) {
  const counts: Record<string, number> = {}
  for (const r of reflections) {
    const d = new Date(r.createdAt).toISOString().split('T')[0]
    counts[d] = (counts[d] ?? 0) + 1
  }

  const heatmap: HeatmapDay[] = []
  for (let i = days - 1; i >= 0; i--) {
    const d = new Date()
    d.setDate(d.getDate() - i)
    const key = d.toISOString().split('T')[0]
    heatmap.push({ date: key, count: counts[key] ?? 0 })
  }

  return (
    <div className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm overflow-x-auto">
      <p className="text-sm font-semibold text-gray-600 mb-3">
        Activity (last {Math.round(days / 7)} weeks)
      </p>
      <div className="flex gap-1">
        {heatmap.map((day) => (
          <div
            key={day.date}
            title={`${day.date}: ${day.count} reflection${day.count !== 1 ? 's' : ''}`}
            className={`w-3 h-3 rounded-sm flex-shrink-0 ${
              day.count === 0
                ? 'bg-gray-100'
                : day.count === 1
                ? 'bg-teal-200'
                : day.count === 2
                ? 'bg-teal-400'
                : 'bg-teal-600'
            }`}
          />
        ))}
      </div>
    </div>
  )
}
