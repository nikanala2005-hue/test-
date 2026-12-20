"use client";

import { useActionState } from "react";
import { Mail, Send } from "lucide-react";
import { subscribeNewsletterAction } from "@/lib/actions/newsletter";

export function Newsletter() {
  const [state, formAction, pending] = useActionState(subscribeNewsletterAction, null as { error?: string; success?: string } | null);

  return (
    <section className="container-page mt-12">
      <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-l from-turquoise via-turquoise to-turquoise-soft px-6 py-9 md:px-12 md:py-11">
        <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-white/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 left-6 h-44 w-44 rounded-full bg-white/20 blur-2xl" />

        <div className="relative grid items-center gap-6 md:grid-cols-2">
          <div className="text-navy">
            <span className="chip mb-3 bg-white/50 font-semibold text-navy">
              <Mail size={13} /> خبرنامه PaperNest
            </span>
            <h2 className="text-xl font-extrabold leading-8 md:text-2xl">به خانواده بزرگ PaperNest بپیوندید</h2>
            <p className="mt-2 text-[13px] leading-7 text-navy/75">
              با عضویت در خبرنامه از جدیدترین محصولات و پیشنهادهای ویژه باخبر شوید.
            </p>
          </div>

          <div>
            <form action={formAction} className="flex flex-col gap-2 sm:flex-row">
              <label className="sr-only" htmlFor="newsletter-email">
                ایمیل شما
              </label>
              <input
                id="newsletter-email"
                name="email"
                type="email"
                required
                placeholder="ایمیل خود را وارد کنید"
                dir="ltr"
                className="h-12 w-full rounded-full border border-white/60 bg-white/95 px-5 text-sm text-ink outline-none placeholder:text-right placeholder:text-muted focus:border-primary/40"
              />
              <button type="submit" disabled={pending} className="btn-primary h-12 shrink-0 px-6 text-sm shadow-soft">
                {pending ? "در حال ثبت…" : "عضویت"}
                {!pending && <Send size={15} />}
              </button>
            </form>
            <div aria-live="polite" className="mt-2 min-h-[20px] text-[12px]">
              {state?.error && <p className="text-red-600">{state.error}</p>}
              {state?.success && <p className="font-semibold text-navy">✓ {state.success}</p>}
            </div>
            <p className="text-[10px] text-navy/60">
              با عضویت، با سیاست حریم خصوصی ما موافقت می‌کنید. هر زمان می‌توانید لغو عضویت کنید.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
