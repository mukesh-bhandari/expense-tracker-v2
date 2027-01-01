import { useNavigate } from 'react-router-dom'
import { ArrowRight, Calendar, Check, Receipt, Scale, UserPlus, Users } from 'lucide-react'
import { Avatar, Brand, Button } from '../../components/ui'
import { formatNPR } from '../../lib/format'

const previewSettlements = [
  { from: 'Aayush', to: 'Ramesh', amount: 212.5 },
  { from: 'Maya', to: 'Ramesh', amount: 612.5 },
  { from: 'Maya', to: 'Sita', amount: 900 },
]

const previewSplits = [
  { name: 'Aayush', amount: 612.5, state: 'pending' },
  { name: 'Sita', amount: 612.5, state: 'paid' },
  { name: 'Ramesh', amount: 612.5, state: 'paid' },
  { name: 'Maya', amount: 612.5, state: 'pending' },
]

function Home() {
  const navigate = useNavigate()

  return (
    <div className="min-h-dvh overflow-x-hidden bg-[#F7F6F1] text-ink">
      <header className="mx-auto flex max-w-[1440px] items-center justify-between px-5 py-5 sm:px-8 lg:px-16 lg:py-7">
        <Brand size="md" />
        <nav className="hidden items-center gap-8 text-[13.5px] text-ink2 lg:flex" aria-label="Primary">
          <a href="#how" className="transition hover:text-pine">
            How it works
          </a>
          <a href="#features" className="transition hover:text-pine">
            Features
          </a>
          <button type="button" onClick={() => navigate('/login')} className="font-medium transition hover:text-pine">
            Sign in
          </button>
        </nav>
        <div className="flex items-center gap-2 lg:hidden">
          <button
            type="button"
            onClick={() => navigate('/login')}
            className="px-2 py-2 text-xs font-semibold text-pine"
          >
            Sign in
          </button>
        </div>
        <span className="hidden lg:inline-flex">
          <Button size="sm" className="h-11 rounded-[14px] px-6 text-[13px]" onClick={() => navigate('/signup')}>
            Get started
          </Button>
        </span>
      </header>

      <main>
        <section className="relative mx-auto max-w-[1440px] px-5 pb-10 pt-4 sm:px-8 lg:px-16 lg:pb-16 lg:pt-10">
          <div
            aria-hidden="true"
            className="pointer-events-none absolute right-[4%] top-[8%] hidden h-24 w-24 rounded-full bg-lime-soft lg:block"
          />
          <div
            aria-hidden="true"
            className="pointer-events-none absolute bottom-[6%] right-[6%] hidden h-40 w-40 rounded-full bg-mint/70 lg:block"
          />

          <div className="relative grid gap-10 lg:grid-cols-[minmax(0,1fr)_580px] lg:items-center lg:gap-8">
            <div className="max-w-[620px]">
              <p className="inline-flex rounded-full bg-mint px-4 py-2 text-[9.5px] font-bold uppercase tracking-[0.08em] text-pine">
                For roommates · trips · families
              </p>
              <h1 className="mt-6 text-[37px] font-semibold leading-[1.08] tracking-[-0.035em] text-ink sm:text-[46px] lg:text-[58px]">
                Share expenses.
                <br />
                Skip the awkward
                <br />
                <span className="text-pine">math.</span>
              </h1>
              <p className="mt-6 max-w-[520px] text-[14px] leading-[1.6] text-muted lg:text-[16.5px]">
                Split rent, trips and everyday bills with the people you share them with — without the spreadsheet.
              </p>

              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <Button
                  size="lg"
                  iconRight={<ArrowRight size={18} />}
                  onClick={() => navigate('/signup')}
                  className="w-full sm:w-auto sm:min-w-[226px]"
                >
                  Create free account
                </Button>
                <Button
                  size="lg"
                  variant="secondary"
                  onClick={() => navigate('/login')}
                  className="w-full sm:w-auto sm:min-w-[128px]"
                >
                  Sign in
                </Button>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-[11px] text-muted lg:text-[12.5px]">
                {['Equal & custom splits', 'NPR + BS dates', 'Free to use'].map((item) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    <span className="flex h-[18px] w-[18px] items-center justify-center rounded-full bg-mint text-pine">
                      <Check size={11} strokeWidth={2.5} />
                    </span>
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="relative mx-auto w-full max-w-[520px] lg:max-w-none">
              <div className="relative ml-2 rounded-[26px] bg-deep p-5 text-paper shadow-[0_24px_60px_rgba(16,37,30,0.18)] sm:ml-4 lg:ml-[40px] lg:mr-4 lg:rounded-[34px] lg:p-7">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="text-[15px] font-semibold lg:text-[20px]">Trip to Pokhara</p>
                    <p className="mt-1 text-[10px] text-mint2 lg:text-xs">4 members · 3 expenses</p>
                  </div>
                  <span className="rounded-full bg-deep2 px-3 py-1.5 text-[9.5px] font-semibold text-lime lg:text-[10.5px]">
                    3 open
                  </span>
                </div>

                <div className="mt-5 lg:mt-7">
                  <p className="eyebrow text-mint2">Total spent</p>
                  <p className="num mt-1.5 text-[28px] font-medium leading-none tracking-[-0.02em] lg:text-[46px]">
                    {formatNPR(7250)}
                  </p>
                </div>

                <div className="mt-5 border-t border-white/10 pt-4 lg:mt-7 lg:pt-5">
                  <div className="space-y-3.5">
                    {previewSettlements.map((row) => (
                      <div key={`${row.from}-${row.to}`} className="flex items-center gap-2 text-[11px] lg:text-[13.5px]">
                        <Avatar name={row.from} size="xs" className="lg:h-8 lg:w-8" />
                        <span className="font-medium text-paper">{row.from}</span>
                        <span className="text-[9.5px] text-mint2 lg:text-[11.5px]">owes</span>
                        <Avatar name={row.to} size="xs" className="lg:h-8 lg:w-8" />
                        <span className="font-medium text-paper">{row.to}</span>
                        <span className="num ml-auto font-medium text-lime">{formatNPR(row.amount)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-4 flex justify-end lg:mt-5">
                    <span className="inline-flex items-center gap-2 rounded-full bg-lime px-4 py-2 text-[10.5px] font-bold text-ink">
                      Settle up <ArrowRight size={13} />
                    </span>
                  </div>
                </div>
              </div>

              <div className="relative z-20 hidden lg:-mt-6 lg:grid lg:grid-cols-[330px_214px] lg:justify-between lg:gap-6">
              <div className="w-[330px] rounded-[24px] border border-line bg-paper p-4 shadow-[0_20px_50px_rgba(16,37,30,0.14)]">
                <div className="flex items-start gap-2.5">
                  <span className="flex h-9 w-9 items-center justify-center rounded-[12px] bg-[#EDF4EF] text-pine">
                    <Receipt size={18} />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[14.5px] font-semibold">Lakeside dinner</p>
                      <p className="num text-[14px] font-semibold">{formatNPR(2450)}</p>
                    </div>
                    <p className="mt-0.5 text-[10.5px] text-muted">Paid by Ramesh · 12 Poush</p>
                  </div>
                </div>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  {previewSplits.map((split) => (
                    <div
                      key={split.name}
                      className={
                        split.state === 'paid'
                          ? 'flex h-8 items-center gap-1.5 rounded-[10px] border border-[#D5ECE0] bg-[#ECF7F1] px-2 text-[10.5px]'
                          : 'flex h-8 items-center gap-1.5 rounded-[10px] border border-[#F4E1C9] bg-[#FFF7EC] px-2 text-[10.5px]'
                      }
                    >
                      <span
                        className={
                          split.state === 'paid'
                            ? 'flex h-4 w-4 items-center justify-center rounded-full bg-paid text-white'
                            : 'h-4 w-4 rounded-full border-[1.5px] border-amber bg-paper'
                        }
                      >
                        {split.state === 'paid' && <Check size={10} strokeWidth={2.6} />}
                      </span>
                      <span className="min-w-0 flex-1 truncate text-ink2">{split.name}</span>
                      <span className="num text-ink">{formatNPR(split.amount)}</span>
                    </div>
                  ))}
                </div>
                <p className="mt-3 text-[10px] text-muted">Tap a split to mark it paid</p>
              </div>

              <div className="w-[214px] justify-self-end rounded-[24px] border border-[#C3E5D5] bg-mint p-4 shadow-[0_18px_44px_rgba(16,37,30,0.12)]">
                <div className="flex items-center gap-2.5">
                  <span className="flex h-8 w-8 items-center justify-center rounded-full bg-pine text-paper">
                    <Check size={17} strokeWidth={2.4} />
                  </span>
                  <div>
                    <p className="text-[14px] font-semibold">All settled up.</p>
                    <p className="text-[10px] text-muted">Every split, clear.</p>
                  </div>
                </div>
                <div className="mt-4 flex items-center gap-2">
                  <span className="flex -space-x-1.5">
                    {['A', 'S', 'R', 'M'].map((letter) => (
                      <span
                        key={letter}
                        className="flex h-6 w-6 items-center justify-center rounded-full bg-paper text-[9px] font-bold text-pine ring-2 ring-mint"
                      >
                        {letter}
                      </span>
                    ))}
                  </span>
                  <span className="text-[9.5px] text-pine">0 awkward texts</span>
                </div>
              </div>
              </div>
            </div>
          </div>
        </section>

        <section id="how" className="mx-auto max-w-[1440px] px-5 pb-5 sm:px-8 lg:px-16">
          <div className="grid gap-5 rounded-[24px] border border-line bg-cream p-6 sm:grid-cols-3 lg:p-7">
            {[
              { n: '1', title: 'Create a room', text: 'For a trip, a flat or a team.', tone: 'bg-deep text-lime' },
              { n: '2', title: 'Invite your people', text: 'By email — they join in one tap.', tone: 'bg-deep text-lime' },
              { n: '3', title: 'Add & settle', text: 'Split equally or fine-tune shares.', tone: 'bg-pine text-lime' },
            ].map((step) => (
              <div key={step.n} className="flex items-center gap-3.5">
                <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${step.tone}`}>
                  {step.n}
                </span>
                <div>
                  <p className="text-[14.5px] font-semibold text-ink">{step.title}</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">{step.text}</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section id="features" className="mx-auto max-w-[1440px] px-5 pb-16 pt-5 sm:px-8 lg:px-16 lg:pb-20">
          <div className="grid gap-5 sm:grid-cols-3">
            {[
              { icon: <Scale size={18} />, title: 'Split your way', text: 'Equal shares by default. Skip or customize any share when life isn’t equal.' },
              { icon: <Calendar size={18} />, title: 'Nepali dates built in', text: 'Log expenses with NPR amounts and Bikram Sambat dates.' },
              { icon: <Users size={18} />, title: 'Invite-only rooms', text: 'Trips, rent and office lunches each keep their own balance.' },
            ].map((feature) => (
              <div key={feature.title} className="rounded-[22px] border border-line bg-paper p-5">
                <span className="flex h-10 w-10 items-center justify-center rounded-[13px] bg-pine-soft text-pine">
                  {feature.icon}
                </span>
                <h2 className="mt-4 text-[15px] font-semibold text-ink">{feature.title}</h2>
                <p className="mt-2 text-[12px] leading-relaxed text-muted">{feature.text}</p>
              </div>
            ))}
          </div>
        </section>

        <section className="mx-auto max-w-[1440px] px-5 pb-16 sm:px-8 lg:px-16">
          <div className="flex flex-col items-start justify-between gap-6 rounded-[28px] bg-deep px-6 py-8 text-paper sm:flex-row sm:items-center lg:px-10 lg:py-10">
            <div>
              <p className="eyebrow text-lime">Ready when you are</p>
              <h2 className="mt-2 text-[24px] font-semibold leading-tight tracking-[-0.02em] lg:text-[30px]">
                Start your first room in under a minute.
              </h2>
              <p className="mt-2 text-[12px] text-mint2 lg:text-[13px]">
                Invite your people, add an expense, and let the math take care of itself.
              </p>
            </div>
            <Button
              size="lg"
              variant="lime"
              icon={<UserPlus size={17} />}
              onClick={() => navigate('/signup')}
              className="w-full shrink-0 sm:w-auto"
            >
              Get started free
            </Button>
          </div>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1440px] flex-col items-center justify-between gap-2 px-5 py-6 text-[10.5px] text-muted sm:flex-row sm:px-8 lg:px-16">
          <Brand size="sm" />
          <p>© 2026 ExpenseTracker. Shared expenses, made calm.</p>
        </div>
      </footer>
    </div>
  )
}

export default Home
