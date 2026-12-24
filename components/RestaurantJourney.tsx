"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import JourneyVideo from "./JourneyVideo";

const DURATION = 20;
const scenes = [
  { kicker: "01 — البرجر", title: "طبقة فوق طبقة", text: "أول طبقة تنزل، والباقي ييجي من كل اتجاه… لحد ما آخر طبقة تنزل بقوة وتكمل البرجر." },
  { kicker: "02 — البيتزا", title: "بيتزا تطير", text: "من قلب الجمر، بيتزا تطير وتنزل بقوة. عجينة مخبوزة على الحطب وجبنة ذايبة." },
  { kicker: "03 — الجبنة", title: "كمّل سكرول… الجبنة تمغط", text: "كل ما نزلت بالسكرول، القطعة ترتفع والجبنة تمغط أكثر. هيك بالزبط لما توصلك سخنة." },
  { kicker: "04 — جمر", title: "برجر وبيتزا. بس.", text: "ما بنعمل غيرهم، وعشان هيك بنعملهم صح. اطلب هلقيت عبر واتساب." },
];
const sceneRanges = [[0, 7], [7, 11], [11, 17], [17, 20]] as const;
const whatsappHref = `https://wa.me/972597867603?text=${encodeURIComponent("مرحباً جمر، بدي أطلب")}`;

const burgers = [
  { name: "برجر جمر الكلاسيك", desc: "لحم بقري مشوي على الجمر، جبنة شيدر ذايبة، خس وبندورة وصوص جمر." },
  { name: "دبل سماش", desc: "قطعتين لحم مضغوطين على الصاج، جبنة مضاعفة وبصل مكرمل." },
  { name: "برجر الجبنة الممغط", desc: "جبنة زيادة تنسحب مع كل قضمة، مخلل وصوص حار خفيف." },
];
const pizzas = [
  { name: "بيبروني على الحطب", desc: "عجينة رقيقة، صوص بندورة، موزاريلا وبيبروني مقرمش من الأطراف." },
  { name: "مارغريتا جمر", desc: "بندورة وموزاريلا وريحان طازج، على عجينة مخمرة ببطء." },
  { name: "أربع أجبان", desc: "موزاريلا وشيدر وبارميزان وجبنة زرقاء، لمحبي الجبنة بجد." },
];

export default function RestaurantJourney() {
  const root = useRef<HTMLElement>(null);
  const [progress, setProgress] = useState(0);
  const [activeScene, setActiveScene] = useState(0);
  const lenisRef = useRef<Lenis | null>(null);

  const goToScene = (index: number) => {
    const journey = document.getElementById("journey");
    if (!journey) return;
    const [a, b] = sceneRanges[index];
    const top = journey.offsetTop + (((a + b) / 2) / DURATION) * window.innerHeight * 4.2;
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.2 });
    else window.scrollTo({ top, behavior: "smooth" });
  };

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    const lenis = new Lenis({ duration: 1.25, smoothWheel: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const copies = gsap.utils.toArray<HTMLElement>(".scene-copy");
      let targetProgress = 0;
      let displayedProgress = 0;
      let raf = 0;

      const renderProgress = (p: number) => {
        setProgress(p);
        const time = p * DURATION;
        const found = sceneRanges.findIndex(([a, b]) => time >= a && time < b);
        const activeIdx = time >= DURATION ? scenes.length - 1 : Math.max(0, found);
        setActiveScene(activeIdx);
        copies.forEach((copy, i) => {
          const [a, b] = sceneRanges[i];
          const len = b - a;
          const fade = Math.min(0.7, len * 0.22);
          let opacity = 0;
          if (time >= a && time < b) {
            opacity = time < a + fade ? (i === 0 ? 1 : (time - a) / fade)
              : time > b - fade ? (i === scenes.length - 1 ? 1 : (b - time) / fade) : 1;
          }
          if (i === scenes.length - 1 && time >= b) opacity = 1;
          gsap.set(copy, { opacity, pointerEvents: i === activeIdx && opacity > 0.9 ? "auto" : "none", visibility: opacity > 0.01 ? "visible" : "hidden" });
          const enter = i === 0 ? Math.min(1, Math.max(0, (time + 0.9) / 0.9)) : Math.min(1, Math.max(0, (time - a) / 0.9));
          const ease = 1 - Math.pow(1 - enter, 3);
          const kicker = copy.querySelector(".kicker"), title = copy.querySelector(".title-line"),
            lead = copy.querySelector(".lead"), cta = copy.querySelector(".cta-row");
          if (kicker) gsap.set(kicker, { opacity: ease, x: (1 - ease) * 28 });
          if (title) gsap.set(title, { opacity: ease, yPercent: (1 - ease) * 110 });
          if (lead) gsap.set(lead, { opacity: Math.min(1, Math.max(0, (enter - 0.18) / 0.82)), y: (1 - ease) * 22 });
          if (cta) gsap.set(cta, { opacity: Math.min(1, Math.max(0, (enter - 0.35) / 0.65)), scale: 0.92 + 0.08 * ease, y: (1 - ease) * 14 });
        });
        gsap.set(".scroll-hint", { opacity: p > 0.025 ? 0 : 1 });
      };

      const animate = () => {
        raf = 0;
        displayedProgress += (targetProgress - displayedProgress) * 0.2;
        if (Math.abs(targetProgress - displayedProgress) < 0.0004) displayedProgress = targetProgress;
        renderProgress(displayedProgress);
        if (displayedProgress !== targetProgress) raf = requestAnimationFrame(animate);
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(animate); };

      renderProgress(0);
      ScrollTrigger.create({
        trigger: ".journey",
        start: "top top",
        end: "+=420%",
        pin: true,
        anticipatePin: 1,
        onUpdate: (self) => { targetProgress = self.progress; kick(); },
        onRefresh: (self) => { targetProgress = self.progress; displayedProgress = self.progress; renderProgress(displayedProgress); },
      });
      return () => cancelAnimationFrame(raf);
    }, root);

    return () => {
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <main ref={root} id="top">
      <a className="skip-link" href="#menu">تخطي إلى المنيو</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="جمر">جمر<span>.</span></a>
        <nav aria-label="التنقل الرئيسي">
          <a href="#journey">الرحلة</a>
          <a href="#menu">المنيو</a>
          <a className="nav-cta" href="#order">اطلب الآن</a>
        </nav>
      </header>

      <section className="journey" id="journey" aria-label="رحلة البرجر والبيتزا">
        <div className="stage">
          <JourneyVideo progress={progress} />
          <div className="copy-wrap">
            {scenes.map((scene, i) => (
              <article className="scene-copy" key={scene.title}>
                <p className="kicker">{scene.kicker}</p>
                {i === 0
                  ? <h1 className="title-reveal"><span className="title-line">{scene.title}</span></h1>
                  : <h2 className="title-reveal"><span className="title-line">{scene.title}</span></h2>}
                <p className="lead">{scene.text}</p>
                {i === scenes.length - 1 && (
                  <span className="cta-row">
                    <a className="cta light" href={whatsappHref} target="_blank" rel="noreferrer">اطلب عبر واتساب</a>
                    <a className="cta" href="#menu">شوف المنيو</a>
                  </span>
                )}
              </article>
            ))}
          </div>
          <p className="scroll-hint" aria-hidden="true">انزل بالسكرول ↓</p>
          <div className="dots" role="group" aria-label="مشاهد الرحلة">
            {scenes.map((scene, i) => (
              <button key={scene.kicker} type="button" className={i === activeScene ? "dot active" : "dot"}
                aria-label={`المشهد ${i + 1}: ${scene.title}`} aria-current={i === activeScene || undefined}
                onClick={() => goToScene(i)} />
            ))}
          </div>
        </div>
      </section>

      <section className="menu" id="menu" aria-label="المنيو">
        <div className="menu-block">
          <div className="menu-head">
            <p className="kicker">المنيو</p>
            <h2>البرجر</h2>
          </div>
          <div className="menu-grid">
            <figure className="menu-photo">
              <Image src="/images/burger.jpg" alt="برجر جمر" width={880} height={669} sizes="(max-width: 768px) 100vw, 40vw" />
            </figure>
            <ul className="menu-list">
              {burgers.map((item) => (
                <li key={item.name}>
                  <div><h3>{item.name}</h3><p>{item.desc}</p></div>
                  <span className="price">السعر عند الطلب</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="menu-block">
          <div className="menu-head">
            <p className="kicker">المنيو</p>
            <h2>البيتزا</h2>
          </div>
          <div className="menu-grid reverse">
            <figure className="menu-photo">
              <Image src="/images/pizza.jpg" alt="بيتزا جمر والجبنة تمغط" width={880} height={640} sizes="(max-width: 768px) 100vw, 40vw" />
            </figure>
            <ul className="menu-list">
              {pizzas.map((item) => (
                <li key={item.name}>
                  <div><h3>{item.name}</h3><p>{item.desc}</p></div>
                  <span className="price">السعر عند الطلب</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="order" id="order" aria-label="اطلب الآن">
        <div className="order-inner">
          <p className="kicker">جمر</p>
          <h2>جعان؟ اطلب هلقيت</h2>
          <p className="lead">برجر وبيتزا على الجمر، يوصلولك سخنين. السعر عند الطلب، والتوصيل حسب المنطقة.</p>
          <a className="cta light big" href={whatsappHref} target="_blank" rel="noreferrer">اطلب عبر واتساب</a>
        </div>
      </section>

      <footer className="site-footer">
        <p>جمر — برجر وبيتزا فقط.</p>
        <a href={whatsappHref} target="_blank" rel="noreferrer">واتساب</a>
      </footer>

      <a className="wa-pill" href={whatsappHref} target="_blank" rel="noreferrer" aria-label="اطلب عبر واتساب">واتساب</a>
    </main>
  );
}
