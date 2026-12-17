import PageMeta from '../components/PageMeta'
import PageHero from '../components/PageHero'
import Reveal from '../components/Reveal'
import Button from '../components/Button'
import { history, team } from '../data/content'
import { getStats } from '../lib/store'
import { faNum } from '../lib/format'

const img = (id, w = 1600) =>
  `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=${w}&q=80`

const principles = [
  {
    label: 'فلسفه',
    title: 'خویشتن‌داری، غایی‌ترین تجمل است',
    text: 'آن‌قدر حذف می‌کنیم تا تنها ضروری باقی بماند. تناسبات، نور و مصالح همان کاری را انجام می‌دهند که تزیین هرگز از عهده‌اش برنمی‌آید.',
  },
  {
    label: 'مأموریت',
    title: 'ساختن آنچه از گذر مد فراتر می‌رود',
    text: 'طراحی و اجرای فضاهایی با کیفیت ماندگار — مکان‌هایی که امروز زیبا به مالکان خود خدمت می‌کنند و پنجاه سال بعد هم همچنان درست حس می‌شوند.',
  },
  {
    label: 'چشم‌انداز',
    title: 'استانداردی آرام‌تر برای جهانِ ساخته‌شده',
    text: 'اثبات اینکه معماریِ اندیشیده و کم‌اثر می‌تواند مطلوب‌ترین معماری باشد؛ پروژه‌ای پس از پروژه‌ای.',
  },
]

export default function About() {
  const stats = getStats()

  return (
    <>
      <PageMeta
        title="درباره ما — آرکووا | معماری و ساخت‌وساز"
        description="استودیویی در نیویورک از معماران، سازندگان و طراحان که از سال ۲۰۱۱ میلادی معماری مسکونی و تجاریِ ماندگار می‌آفرینند."
      />

      <PageHero
        label="درباره آرکووا"
        title={
          <>
            معماری
            <br />
            اندیشیده.
          </>
        }
        description="استودیویی از معماران، سازندگان و طراحان که همچون یک تیم واحد کار می‌کنند — از نخستین اسکیس تا واپسین جزئیات."
        image={img('1518005020951-eccb494ad742', 2200)}
      />

      <section className="bg-ivory py-20 lg:py-28">
        <div className="shell grid gap-10 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold-muted" />
              <p className="label text-gold-muted">استودیو</p>
            </div>
          </Reveal>
          <Reveal className="lg:col-span-9" delay={100}>
            <p className="max-w-3xl font-display text-[clamp(1.6rem,2.7vw,2.4rem)] font-medium leading-[1.5] text-ink">
              آرکووا بر باوری ساده بنیان شد: فضاهایی که در آن‌ها زندگی می‌کنیم، زندگی‌ای را که
              می‌سازیم شکل می‌دهد. ما با صبر، دقت و احترامی عمیق به مکان طراحی و اجرا می‌کنیم.
            </p>
            <div className="mt-10 grid gap-8 text-[14px] leading-[1.9] text-ink/65 sm:grid-cols-2">
              <p>
                استودیوی ما معماری، طراحی داخلی و ساخت‌وساز را زیر یک سقف گرد هم آورده است. این
                یکپارچگی آگاهانه است — شکاف‌هایی را از میان برمی‌دارد که جاه‌طلبی معمولاً در
                فاصله‌ی نقشه و اجرا از میان می‌رود. کسی که پله‌ی شما را طراحی کرده، همان کسی است
                که نهاییِ نرده‌ی آن را تأیید می‌کند.
              </p>
              <p>
                در این پانزده سال بیش از ۳۲۰ پروژه در سراسر ایالات متحده به پایان رسانده‌ایم؛ از
                خانه‌های دامنه‌ای کالیفرنیا تا برج LEED Platinum در میدتاون. مقیاس تغییر می‌کند؛
                استاندارد هرگز.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell grid gap-10 md:grid-cols-3 md:gap-8">
          {principles.map((item, index) => (
            <Reveal key={item.label} delay={index * 110} className="border-t border-white/12 pt-8">
              <p className="label text-gold">{item.label}</p>
              <h2 className="mt-5 font-display text-2xl font-medium leading-[1.5] text-white">
                {item.title}
              </h2>
              <p className="mt-4 text-[13px] leading-[1.9] text-white/55">{item.text}</p>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="relative overflow-hidden bg-ink">
        <img
          src={img('1600607687939-ce8a6c25118c', 2200)}
          alt="نمای داخلی یک اقامتگاه معاصر آرکووا با بلوط گرم و سنگ"
          className="h-[420px] w-full object-cover lg:h-[520px]"
          loading="lazy"
        />
        <div className="absolute inset-0 bg-[#0B0D0E]/65" />
        <div className="absolute inset-0 flex items-center">
          <div className="shell">
            <Reveal>
              <p className="label text-gold">به قلم ما</p>
              <blockquote className="mt-6 max-w-3xl font-display text-[clamp(1.7rem,3.4vw,2.9rem)] font-medium leading-[1.5] text-white">
                «یک ساختمان باید اجتناب‌ناپذیر حس شود — گویی نمی‌شد آن را در هیچ جای دیگری
                نشاند و به هیچ گونه دیگری ساخت.»
              </blockquote>
              <p className="mt-6 text-[12px] leading-[1.8] text-white/50">
                النا مارکتی — بنیان‌گذار و مدیر ارشد
              </p>
            </Reveal>
          </div>
        </div>
      </section>

      <section className="bg-ivory py-20 lg:py-28">
        <div className="shell grid gap-12 lg:grid-cols-12">
          <Reveal className="lg:col-span-3">
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold-muted" />
              <p className="label text-gold-muted">مسیر ما</p>
            </div>
            <h2 className="mt-6 font-display text-[clamp(2rem,3vw,2.8rem)] font-medium leading-[1.4] text-ink">
              پانزده سال
              <br />
              ساخت‌وساز
            </h2>
          </Reveal>
          <div className="lg:col-span-9">
            <ol className="border-t border-ink/10">
              {history.map((item, index) => (
                <Reveal
                  as="li"
                  key={item.year}
                  delay={index * 70}
                  className="grid gap-2 border-b border-ink/10 py-6 sm:grid-cols-[110px_1fr] sm:gap-8"
                >
                  <span className="num font-display text-xl text-gold-muted">{item.year}</span>
                  <div>
                    <h3 className="text-[13px] font-semibold leading-[1.8] text-ink">
                      {item.title}
                    </h3>
                    <p className="mt-2 max-w-lg text-[14px] leading-[1.9] text-ink/55">
                      {item.text}
                    </p>
                  </div>
                </Reveal>
              ))}
            </ol>
          </div>
        </div>
      </section>

      <section className="bg-ink py-20 text-white lg:py-24">
        <div className="shell">
          <Reveal>
            <div className="flex items-center gap-3">
              <span className="h-px w-7 bg-gold" />
              <p className="label text-gold">تیم ما</p>
            </div>
            <h2 className="mt-6 max-w-xl font-display text-[clamp(2rem,3.2vw,2.9rem)] font-medium leading-[1.4]">
              استودیویی کوچک
              <br />
              با حافظه‌ای بلند
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {team.map((member, index) => (
              <Reveal key={member.name} delay={index * 90}>
                <div className="group border border-white/12 p-7 transition-colors duration-500 hover:border-gold/45">
                  <span className="font-display text-4xl text-gold/80">{member.initials}</span>
                  <h3 className="mt-8 font-display text-xl text-white">{member.name}</h3>
                  <p className="mt-2 text-[11.5px] leading-[1.8] text-white/40">{member.role}</p>
                </div>
              </Reveal>
            ))}
          </div>

          <div className="mt-14 grid grid-cols-2 gap-8 border-t border-white/10 pt-10 lg:grid-cols-4">
            {stats.map((stat) => (
              <div key={stat.id}>
                <p className="num font-display text-4xl text-white">
                  {faNum(stat.value)}
                  {stat.suffix}
                </p>
                <p className="mt-2 text-[11.5px] leading-[1.8] text-white/45">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-ivory py-20 lg:py-24">
        <div className="shell flex flex-col items-start justify-between gap-8 border border-ink/10 px-8 py-12 md:flex-row md:items-center lg:px-12">
          <div>
            <p className="label text-gold-muted">آغاز گفت‌وگو</p>
            <h2 className="mt-4 max-w-lg font-display text-[clamp(1.8rem,3vw,2.6rem)] font-medium leading-[1.5] text-ink">
              از مکانی که می‌خواهید بسازید، برایمان بگویید.
            </h2>
          </div>
          <Button to="/contact" variant="gold">
            شروع پروژه شما
          </Button>
        </div>
      </section>
    </>
  )
}
