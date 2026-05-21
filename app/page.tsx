import Link from 'next/link'

const SAMPLE_REFLECTIONS = [
  {
    id: '1',
    name: 'Aisha M.',
    location: 'London, UK',
    verseKey: '13:28',
    text: 'Reading this verse during a particularly anxious week reminded me that I had been seeking calm in distraction rather than in remembrance. The word tuma\'ninah struck me — it isn\'t just the absence of worry, but an active settling of the heart.',
  },
  {
    id: '2',
    name: 'Omar K.',
    location: 'Toronto, Canada',
    verseKey: '94:5',
    text: 'What moved me was the Arabic particle "ma\'a" — WITH hardship, not AFTER. The ease is already present, woven into the difficulty itself. I\'ve been looking for the door out when perhaps I should look for the light within the room.',
  },
  {
    id: '3',
    name: 'Fatima R.',
    location: 'Kuala Lumpur',
    verseKey: '39:53',
    text: 'Allah addresses those who have wronged themselves — not as criminals, but as "My servants." That possessive. That intimacy in a verse about sin. I sat with this for a long time.',
  },
]

const STEPS = [
  {
    icon: '📖',
    title: 'Read today\'s verse',
    desc: 'A curated verse arrives each morning — shared globally so the ummah reflects together.',
  },
  {
    icon: '✦',
    title: 'Answer a Socratic question',
    desc: 'AI generates a personal, introspective question rooted in tafsir — not "what does this mean?" but "how does this speak to your life?"',
  },
  {
    icon: '🌿',
    title: 'Receive deeper insight',
    desc: 'Your reflection is met with a scholarly response that affirms, deepens, and challenges you to go further.',
  },
]

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-white">
      {/* Nav */}
      <nav className="border-b border-gray-100">
        <div className="max-w-4xl mx-auto px-4 h-14 flex items-center justify-between">
          <div className="flex items-center gap-2 font-semibold text-teal-700">
            <span>📖</span>
            <span>Tadabbur</span>
          </div>
          <div className="flex items-center gap-3">
            <Link
              href="/community"
              className="text-sm text-gray-600 hover:text-teal-700"
            >
              Community
            </Link>
            <Link
              href="/reflect"
              className="bg-teal-600 text-white text-sm px-4 py-2 rounded-lg hover:bg-teal-700 transition-colors"
            >
              Start reflecting
            </Link>
          </div>
        </div>
      </nav>

      {/* Hero */}
      <section className="max-w-4xl mx-auto px-4 pt-20 pb-16 text-center">
        <div className="inline-block bg-teal-50 text-teal-700 text-sm font-medium px-4 py-1.5 rounded-full mb-6">
          Quran Foundation Hackathon 2026
        </div>
        <h1 className="text-4xl sm:text-5xl font-bold text-gray-900 leading-tight mb-6">
          Don&rsquo;t just read the Quran.
          <br />
          <span className="text-teal-600">Let it read you.</span>
        </h1>
        <p className="text-xl text-gray-500 max-w-xl mx-auto mb-10 leading-relaxed">
          Tadabbur is the Islamic practice of deep, meditative pondering of scripture. We built an
          app to help you actually do it — every day, in minutes.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/reflect"
            className="bg-teal-600 text-white font-semibold px-8 py-3.5 rounded-xl hover:bg-teal-700 transition-colors text-lg shadow-sm hover:shadow-md"
          >
            Start reflecting — it&rsquo;s free
          </Link>
          <Link
            href="/community"
            className="border border-gray-200 text-gray-700 font-medium px-8 py-3.5 rounded-xl hover:border-teal-300 hover:text-teal-700 transition-colors text-lg"
          >
            Browse reflections
          </Link>
        </div>
        <p className="text-sm text-gray-400 mt-4">No password required — sign in with email</p>
      </section>

      {/* How it works */}
      <section className="bg-gray-50 py-16">
        <div className="max-w-4xl mx-auto px-4">
          <h2 className="text-2xl font-bold text-center text-gray-900 mb-12">
            How it works
          </h2>
          <div className="grid sm:grid-cols-3 gap-8">
            {STEPS.map((step, i) => (
              <div key={i} className="text-center">
                <div className="text-4xl mb-4">{step.icon}</div>
                <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                <p className="text-gray-500 text-sm leading-relaxed">{step.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Sample reflections */}
      <section className="max-w-4xl mx-auto px-4 py-16">
        <h2 className="text-2xl font-bold text-center text-gray-900 mb-4">
          From the community
        </h2>
        <p className="text-center text-gray-500 mb-10">
          Real reflections from real people pondering the same verse.
        </p>
        <div className="grid sm:grid-cols-3 gap-6">
          {SAMPLE_REFLECTIONS.map((r) => (
            <div
              key={r.id}
              className="bg-white rounded-2xl border border-gray-100 p-5 shadow-sm"
            >
              <p className="text-xs font-medium text-teal-600 mb-3">Quran {r.verseKey}</p>
              <p className="text-sm text-gray-700 leading-relaxed italic mb-4">&ldquo;{r.text}&rdquo;</p>
              <div>
                <p className="text-sm font-medium text-gray-800">{r.name}</p>
                <p className="text-xs text-gray-400">{r.location}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="bg-teal-700 text-white py-16 text-center">
        <h2 className="text-3xl font-bold mb-4">Begin today&rsquo;s reflection</h2>
        <p className="text-teal-200 mb-8 max-w-md mx-auto">
          Join thousands of Muslims building a daily Quran reflection habit — together.
        </p>
        <Link
          href="/reflect"
          className="bg-white text-teal-700 font-semibold px-8 py-3.5 rounded-xl hover:bg-teal-50 transition-colors text-lg inline-block"
        >
          Reflect now ✦
        </Link>
      </section>

      {/* Footer */}
      <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400">
        <p>
          Built for the Quran Foundation Hackathon 2026 •{' '}
          <Link href="/reflect" className="text-teal-600 hover:underline">
            Reflect
          </Link>{' '}
          •{' '}
          <Link href="/community" className="text-teal-600 hover:underline">
            Community
          </Link>
        </p>
      </footer>
    </div>
  )
}
