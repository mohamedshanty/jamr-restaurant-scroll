"use client";

import { useEffect, useRef, useState } from "react";
import Image from "next/image";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import JourneyVideo, { type JourneyVideoHandle } from "./JourneyVideo";

const DURATION = 24;
const HOLD = 0.12; // آخر 12% من السكرول ثابتة على الفريم الأخير
const scenes = [
  { kicker: "01 — الجمر", title: "بيبدأ من الجمر", text: "لحم بينشوي على جمر حقيقي، وجبنة بتذوب فوقه وهو سخن. هيك الطعم بينعمل." },
  { kicker: "02 — البرجر", title: "طبقة فوق طبقة", text: "خس وبندورة وجبنة ذايبة على لحم مشوي. برجر جمر جاهز يتاكل، مش بس للتصوير." },
  { kicker: "03 — البيتزا", title: "طالعة من فرن الحجر", text: "عجينة رقيقة مقرمشة من الأطراف، صوص بندورة وموزاريلا على نار حقيقية." },
  { kicker: "04 — الجبنة", title: "شدّها، الجبنة بتمغط", text: "قطعة سخنة وجبنة بتمغط معك لآخر لحظة. هيك بتوصل لعندك." },
  { kicker: "05 — جمر", title: "برجر وبيتزا. بس.", text: "ما بنعمل غيرهم، وعشان هيك بنعملهم صح. جعان؟ اطلب هلقيت عالواتساب." },
];
// مطابقة للقطات الفيديو: الجمر والشوّاية والشيدر، البرجر، (شرار وأسود بدون نص)، الفرن، شد الجبنة، الختام
const sceneRanges = [[0, 8.8], [8.8, 12.6], [14.4, 18], [18, 21.6], [21.6, 24]] as const;
const whatsappHref = `https://wa.me/972597867603?text=${encodeURIComponent("مرحباً جمر، بدي أطلب")}`;
const orderHref = (item: string) =>
  `https://wa.me/972597867603?text=${encodeURIComponent(`مرحباً جمر، بدي أطلب: ${item}`)}`;

const burgers = [
  { name: "برجر جمر الكلاسيك", desc: "لحم بقري مشوي على الجمر، جبنة شيدر ذايبة، خس وبندورة وصوص جمر." },
  { name: "دبل سماش", desc: "قطعتين لحم مضغوطين على الجمر، جبنة مضاعفة وبصل مكرمل." },
  { name: "برجر الجبنة الممغط", desc: "جبنة زيادة تنسحب مع كل قضمة، مخلل وصوص حار خفيف." },
];
const pizzas = [
  { name: "بيبروني على الحطب", desc: "عجينة رقيقة، صوص بندورة، موزاريلا وبيبروني مقرمش من الأطراف." },
  { name: "مارغريتا جمر", desc: "بندورة وموزاريلا وريحان طازج، على عجينة مخمرة ببطء." },
  { name: "أربع أجبان", desc: "موزاريلا وشيدر وبارميزان وجبنة زرقاء، لمحبي الجبنة بجد." },
];

export default function RestaurantJourney() {
  const root = useRef<HTMLElement>(null);
  const [activeScene, setActiveScene] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const activeSceneRef = useRef(0);
  const videoHandle = useRef<JourneyVideoHandle>(null);
  const lenisRef = useRef<Lenis | null>(null);

  const goToScene = (index: number) => {
    const journey = document.getElementById("journey");
    if (!journey) return;
    const [a, b] = sceneRanges[index];
    const top = journey.offsetTop + (((a + b) / 2) / DURATION) * (1 - HOLD) * window.innerHeight * 5;
    if (lenisRef.current) lenisRef.current.scrollTo(top, { duration: 1.2 });
    else window.scrollTo({ top, behavior: "smooth" });
  };

  useEffect(() => {
    // شاشة التحميل: بتختفي لما الخطوط والـ poster يجهزوا (أقل اشي 300ms وأقصى اشي 1500ms)
    const start = performance.now();
    let done = false;
    const finish = () => { if (!done) { done = true; setLoaded(true); } };
    const max = window.setTimeout(finish, 1500);
    const poster = new window.Image();
    poster.src = window.matchMedia("(max-width: 768px)").matches ? "/video/poster-mobile.jpg" : "/video/poster-desktop.jpg";
    Promise.all([document.fonts.ready, poster.decode().catch(() => undefined)]).then(() => {
      window.setTimeout(finish, Math.max(0, 300 - (performance.now() - start)));
    });
    return () => window.clearTimeout(max);
  }, []);

  useEffect(() => {
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduce || !root.current) return;
    gsap.registerPlugin(ScrollTrigger);
    // على الجوال: لما شريط المتصفح يختفي أو يرجع ما نعيد حساب السكرول، عشان ما ينط
    ScrollTrigger.config({ ignoreMobileResize: true });
    const lenis = new Lenis({ lerp: 0.14, smoothWheel: true, anchors: true });
    lenisRef.current = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const ctx = gsap.context(() => {
      const copies = gsap.utils.toArray<HTMLElement>(".scene-copy");
      const stageEl = document.querySelector<HTMLElement>(".stage");
      let targetProgress = 0;
      let displayedProgress = 0;
      let raf = 0;

      const renderProgress = (p: number) => {
        videoHandle.current?.setProgress(p);
        const time = p * DURATION;
        const found = sceneRanges.findIndex(([a, b]) => time >= a && time < b);
        // بين المشاهد (الشرار والشاشة السودا) خلي النقطة على آخر مشهد بدل ما ترجع للأول
        const activeIdx = time >= DURATION ? scenes.length - 1 : found === -1 ? activeSceneRef.current : found;
        if (activeIdx !== activeSceneRef.current) {
          activeSceneRef.current = activeIdx;
          setActiveScene(activeIdx);
        }
        stageEl?.classList.toggle("final", activeIdx === scenes.length - 1);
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
        displayedProgress += (targetProgress - displayedProgress) * 0.32;
        if (Math.abs(targetProgress - displayedProgress) < 0.0004) displayedProgress = targetProgress;
        renderProgress(displayedProgress);
        if (displayedProgress !== targetProgress) raf = requestAnimationFrame(animate);
      };
      const kick = () => { if (!raf) raf = requestAnimationFrame(animate); };

      renderProgress(0);
      ScrollTrigger.create({
        trigger: ".journey",
        start: "top top",
        end: "+=500%",
        pin: true,
        anticipatePin: 1,
        onToggle: (self) => document.body.classList.toggle("in-journey", self.isActive),
        onUpdate: (self) => { targetProgress = Math.min(1, self.progress / (1 - HOLD)); kick(); },
        onRefresh: (self) => { targetProgress = Math.min(1, self.progress / (1 - HOLD)); displayedProgress = targetProgress; renderProgress(displayedProgress); },
      });
      const header = document.querySelector(".site-header");
      const menuEl = document.getElementById("menu");
      const onScrollHeader = () => {
        if (header && menuEl) header.classList.toggle("solid", menuEl.getBoundingClientRect().top <= 80);
      };
      lenis.on("scroll", onScrollHeader);
      window.addEventListener("scroll", onScrollHeader, { passive: true });
      onScrollHeader();
      return () => cancelAnimationFrame(raf);
    }, root);

    return () => {
      document.body.classList.remove("in-journey");
      ctx.revert();
      gsap.ticker.remove(tick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  return (
    <main ref={root} id="top">
      <div className={loaded ? "loader done" : "loader"} aria-hidden="true">
        <span className="brand">جمر<span>.</span></span>
        <span className="loader-dot" />
      </div>
      <a className="skip-link" href="#menu">روح للمنيو</a>
      <header className="site-header">
        <a className="brand" href="#top" aria-label="جمر">جمر<span>.</span></a>
        <nav aria-label="التنقل الرئيسي">
          <a href="#journey">الرحلة</a>
          <a href="#menu">المنيو</a>
          <a className="nav-cta" href="#order">اطلب هلقيت</a>
        </nav>
      </header>

      <section className="journey" id="journey" aria-label="رحلة البرجر والبيتزا">
        <div className="stage">
          <JourneyVideo ref={videoHandle} />
          <div className="copy-wrap">
            {scenes.map((scene, i) => (
              <article className="scene-copy" key={scene.title}>
                <p className="kicker">{scene.kicker}</p>
                {i === 0
                  ? <h1 className="title-reveal"><span className="sr-only">جمر، برجر وبيتزا على الجمر في الرمال، غزة — </span><span className="title-line">{scene.title}</span></h1>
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


      <section className="top-section" aria-label="الأكثر طلباً">
        <div className="menu-head">
          <p className="kicker">الأكثر طلباً</p>
          <h2>اللي بيطلبوه الكل</h2>
        </div>
        <div className="top-grid">
          {[
            { name: "برجر جمر الكلاسيك", img: "/images/top-burger.jpg", desc: "لحم على الجمر وجبنة شيدر ذايبة وصوص جمر." },
            { name: "بيبروني على الحطب", img: "/images/top-pizza.jpg", desc: "بيبروني مقرمش وموزاريلا على عجينة رقيقة." },
            { name: "برجر الجبنة الممغط", img: "/images/top-cheese.jpg", desc: "جبنة زيادة تنسحب مع كل قضمة." },
          ].map((item) => (
            <article className="top-card" key={item.name}>
              <Image src={item.img} alt={item.name} width={640} height={540} sizes="(max-width: 768px) 100vw, 33vw" />
              <div className="top-card-body">
                <h3>{item.name}</h3>
                <p>{item.desc}</p>
                <div className="top-card-row">
                  <span className="price">السعر عند الطلب</span>
                  <a className="item-order" href={orderHref(item.name)} target="_blank" rel="noreferrer">اطلب هادا</a>
                </div>
              </div>
            </article>
          ))}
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
                  <span className="item-actions">
                    <span className="price">السعر عند الطلب</span>
                    <a className="item-order" href={orderHref(item.name)} target="_blank" rel="noreferrer" aria-label={`اطلب ${item.name} عبر واتساب`}>اطلب هادا</a>
                  </span>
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
                  <span className="item-actions">
                    <span className="price">السعر عند الطلب</span>
                    <a className="item-order" href={orderHref(item.name)} target="_blank" rel="noreferrer" aria-label={`اطلب ${item.name} عبر واتساب`}>اطلب هادا</a>
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>


      <section className="info-section" id="info" aria-label="وين وإيمتى">
        <div className="menu-head">
          <p className="kicker">وين وإيمتى</p>
          <h2>تعال أو اطلب توصيل</h2>
        </div>
        <div className="info-grid">
          <div className="info-card"><h3>العنوان</h3><p>الرمال، مدينة غزة</p></div>
          <div className="info-card"><h3>ساعات الدوام</h3><p>كل يوم<br />12 الظهر – 12 بالليل</p></div>
          <div className="info-card"><h3>مناطق التوصيل</h3><p>الرمال، الجندي، الشاطئ، تل الهوى</p></div>
          <div className="info-card"><h3>تابعنا</h3><p><a href="https://instagram.com/jamr.gaza" target="_blank" rel="noreferrer">إنستغرام <bdi dir="ltr">@jamr.gaza</bdi></a><br /><a href={whatsappHref} target="_blank" rel="noreferrer">واتساب للطلب</a></p></div>
        </div>
      </section>

      <section className="order" id="order" aria-label="اطلب هلقيت">
        <div className="order-inner">
          <p className="kicker">جمر</p>
          <h2>جعان؟ اطلب هلقيت</h2>
          <p className="lead">برجر وبيتزا على الجمر، يوصلولك سخنين لباب البيت.</p>
          <a className="cta light big" href={whatsappHref} target="_blank" rel="noreferrer">اطلب عبر واتساب</a>
        </div>
      </section>

      <footer className="site-footer">
        <div className="footer-cols">
          <div>
            <a className="brand" href="#top">جمر<span>.</span></a>
            <p>برجر وبيتزا بس، على الجمر والحطب.<br />الرمال، مدينة غزة</p>
          </div>
          <nav aria-label="روابط الفوتر">
            <a href="#journey">الرحلة</a>
            <a href="#menu">المنيو</a>
            <a href="#info">وين وإيمتى</a>
            <a href="#order">اطلب هلقيت</a>
          </nav>
          <div>
            <p>كل يوم 12 الظهر – 12 بالليل</p>
            <p><a href={whatsappHref} target="_blank" rel="noreferrer">واتساب</a> · <a href="https://instagram.com/jamr.gaza" target="_blank" rel="noreferrer">إنستغرام</a></p>
          </div>
        </div>
        <p className="footer-bottom">© 2026 جمر — برجر وبيتزا على الجمر، غزة.</p>
      </footer>

      <a className="wa-pill" href={whatsappHref} target="_blank" rel="noreferrer" aria-label="اطلب عبر واتساب">واتساب</a>
    </main>
  );
}
