import { useState, type FormEvent } from 'react'
import { ArrowRight, Menu, X, Globe2, Truck, Users, BookOpen, BriefcaseBusiness, Network, ShieldCheck, GraduationCap, MapPin, Mail, Phone, ChevronRight, Camera, Headphones, CheckCircle2 } from 'lucide-react'
import { isSupabaseConfigured, supabase } from './lib/supabase'
import AccessPanel from './components/AccessPanel'

type Lang = 'en' | 'bn'
const copy = {
  en: {
    about: 'About TPN', knowledge: 'Knowledge Sharing', jobs: 'Jobs', gallery: 'Photo Gallery', support: 'Help & Support',
    register: 'Become a Member', login: 'Member Login', admin: 'Admin Login', eyebrow: 'A stronger network. A smarter industry.',
    headline: 'Connecting Professionals,\nDriving Excellence.', intro: 'A shared platform for Transport, Logistics, Fleet and Supply Chain professionals to connect, share knowledge and discover career opportunities.',
    explore: 'Explore the Network', learn: 'Discover TPN', connect: 'Connect', grow: 'Grow', learn2: 'Learn',
    aboutTitle: 'Built for the people who keep the world moving.', aboutText: 'TPN brings transport and supply-chain professionals together to build meaningful connections, exchange practical knowledge and create new opportunities across the industry.',
    mission: 'Our Mission', missionText: 'Build a connected professional community that advances transport and logistics through collaboration, knowledge and opportunity.',
    benefits: 'Why join TPN?', benefitsText: 'A professional home for learning, meaningful connections and career growth.',
    directory: 'Professional Network', directoryText: 'Connect with people across transport, logistics, fleet and distribution.',
    knowledgeText: 'Share experience, practical insights and industry knowledge with peers.',
    career: 'Career Opportunities', careerText: 'Discover opportunities and share openings with a focused professional community.',
    community: 'One network. Many possibilities.', communityText: 'Whether you work in transport operations, logistics, fleet management or supply chain, there is a place for you at TPN.',
    join: 'Become part of the network', joinText: 'Take the next step in your professional journey. Apply for TPN membership today.',
    apply: 'Apply for Membership', latest: 'Explore opportunities', footer: 'Connecting Professionals, Driving Excellence.',
    contact: 'Contact Us', quick: 'Quick Links', rights: 'All rights reserved.', setup: 'Platform setup in progress',
    setupText: 'The website interface is ready to connect. Add your Supabase project keys and apply the database migration to activate accounts and live content.',
    name: 'Full name', email: 'Email address', phone: 'Phone / WhatsApp', company: 'Organization / Company', designation: 'Designation',
    area: 'Professional area', introField: 'Short introduction', password: 'Password', send: 'Submit application', formTitle: 'Membership application',
    choose: 'Choose your professional area', other: 'Other', transport: 'Transport', logistics: 'Logistics', supply: 'Supply Chain', fleet: 'Fleet Management', distribution: 'Distribution',
    sent: 'Your form is ready. Connect Supabase to submit applications securely.', required: 'Please complete the required fields.'
  },
  bn: {
    about: 'টিপিএন সম্পর্কে', knowledge: 'জ্ঞান বিনিময়', jobs: 'চাকরি', gallery: 'ফটো গ্যালারি', support: 'সহায়তা',
    register: 'সদস্য হোন', login: 'সদস্য লগইন', admin: 'অ্যাডমিন লগইন', eyebrow: 'শক্তিশালী নেটওয়ার্ক। দক্ষ শিল্পখাত।',
    headline: 'পেশাজীবীদের সংযোগ,\nউৎকর্ষের অগ্রযাত্রা।', intro: 'পরিবহন, লজিস্টিকস, ফ্লিট ও সাপ্লাই চেইন পেশাজীবীদের সংযোগ, জ্ঞান বিনিময় এবং ক্যারিয়ারের সুযোগ তৈরির একটি সম্মিলিত প্ল্যাটফর্ম।',
    explore: 'নেটওয়ার্ক দেখুন', learn: 'টিপিএন জানুন', connect: 'সংযুক্ত হোন', grow: 'এগিয়ে যান', learn2: 'শিখুন',
    aboutTitle: 'যাঁরা বিশ্বকে সচল রাখেন, তাঁদের জন্য একটি প্ল্যাটফর্ম।', aboutText: 'টিপিএন পরিবহন ও সাপ্লাই চেইন পেশাজীবীদের একত্র করে অর্থবহ যোগাযোগ, বাস্তব অভিজ্ঞতা বিনিময় এবং নতুন সম্ভাবনা তৈরিতে কাজ করে।',
    mission: 'আমাদের লক্ষ্য', missionText: 'সহযোগিতা, জ্ঞান ও সুযোগের মাধ্যমে পরিবহন ও লজিস্টিকস খাতকে এগিয়ে নিতে একটি সংযুক্ত পেশাজীবী কমিউনিটি গড়ে তোলা।',
    benefits: 'কেন টিপিএন-এ যোগ দেবেন?', benefitsText: 'শেখা, পেশাগত যোগাযোগ এবং ক্যারিয়ার উন্নয়নের একটি নির্ভরযোগ্য পরিসর।',
    directory: 'পেশাজীবী নেটওয়ার্ক', directoryText: 'পরিবহন, লজিস্টিকস, ফ্লিট ও ডিস্ট্রিবিউশন খাতের মানুষের সঙ্গে যুক্ত হোন।',
    knowledgeText: 'সহকর্মীদের সঙ্গে অভিজ্ঞতা, বাস্তব জ্ঞান ও শিল্পখাতের ধারণা ভাগ করুন।',
    career: 'ক্যারিয়ারের সুযোগ', careerText: 'পেশাজীবী কমিউনিটিতে চাকরির সুযোগ খুঁজুন এবং নিয়োগের খবর জানান।',
    community: 'একটি নেটওয়ার্ক। অসংখ্য সম্ভাবনা।', communityText: 'আপনি পরিবহন, লজিস্টিকস, ফ্লিট ম্যানেজমেন্ট বা সাপ্লাই চেইনে কাজ করুন—টিপিএন-এ আপনার জন্য জায়গা রয়েছে।',
    join: 'নেটওয়ার্কের অংশ হোন', joinText: 'আপনার পেশাগত যাত্রায় পরবর্তী পদক্ষেপ নিন। আজই টিপিএন সদস্যপদের আবেদন করুন।',
    apply: 'সদস্যপদের আবেদন', latest: 'সুযোগগুলো দেখুন', footer: 'পেশাজীবীদের সংযোগ, উৎকর্ষের অগ্রযাত্রা।',
    contact: 'যোগাযোগ', quick: 'দ্রুত লিংক', rights: 'সর্বস্বত্ব সংরক্ষিত।', setup: 'প্ল্যাটফর্ম সেটআপ চলছে',
    setupText: 'ওয়েবসাইটের ইন্টারফেস তৈরি হয়েছে। অ্যাকাউন্ট ও লাইভ কনটেন্ট চালু করতে Supabase keys যোগ করুন এবং database migration প্রয়োগ করুন।',
    name: 'পূর্ণ নাম', email: 'ইমেইল', phone: 'ফোন / হোয়াটসঅ্যাপ', company: 'প্রতিষ্ঠান / কোম্পানি', designation: 'পদবি',
    area: 'পেশাগত ক্ষেত্র', introField: 'সংক্ষিপ্ত পরিচিতি', password: 'পাসওয়ার্ড', send: 'আবেদন জমা দিন', formTitle: 'সদস্যপদের আবেদন',
    choose: 'পেশাগত ক্ষেত্র নির্বাচন করুন', other: 'অন্যান্য', transport: 'পরিবহন', logistics: 'লজিস্টিকস', supply: 'সাপ্লাই চেইন', fleet: 'ফ্লিট ম্যানেজমেন্ট', distribution: 'ডিস্ট্রিবিউশন',
    sent: 'আবেদন জমা দিতে Supabase সংযোগ প্রয়োজন।', required: 'অনুগ্রহ করে প্রয়োজনীয় তথ্য পূরণ করুন।'
  }
}
const features = [
  { icon: Users, key: 'directory', desc: 'directoryText' },
  { icon: BookOpen, key: 'knowledge', desc: 'knowledgeText' },
  { icon: BriefcaseBusiness, key: 'career', desc: 'careerText' },
]
function App() {
  const [lang, setLang] = useState<Lang>('en')
  const [mobileOpen, setMobileOpen] = useState(false)
  const [showForm, setShowForm] = useState(false)
  const [accessMode, setAccessMode] = useState<'member' | 'admin' | null>(null)
  const [notice, setNotice] = useState('')
  const t = copy[lang]
  const nav = [{ label: t.about, href: '#about' }, { label: t.knowledge, href: '#knowledge' }, { label: t.jobs, href: '#jobs' }, { label: t.gallery, href: '#gallery' }, { label: t.support, href: '#contact' }]
  const openForm = () => { setShowForm(true); setMobileOpen(false); document.getElementById('membership')?.scrollIntoView({ behavior: 'smooth' }) }
  const [submitting, setSubmitting] = useState(false)
  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) { setNotice(t.sent); return }
    const form = event.currentTarget
    const data = new FormData(form)
    const areaLabel = String(data.get('professional_area') || '')
    const areaMap: Record<string, string> = {
      [copy.en.transport]: 'Transport', [copy.bn.transport]: 'Transport',
      [copy.en.logistics]: 'Logistics', [copy.bn.logistics]: 'Logistics',
      [copy.en.supply]: 'Supply Chain', [copy.bn.supply]: 'Supply Chain',
      [copy.en.fleet]: 'Fleet Management', [copy.bn.fleet]: 'Fleet Management',
      [copy.en.distribution]: 'Distribution', [copy.bn.distribution]: 'Distribution',
      [copy.en.other]: 'Other', [copy.bn.other]: 'Other',
    }
    setSubmitting(true)
    setNotice('')
    const { error } = await supabase.auth.signUp({
      email: String(data.get('email') || '').trim(),
      password: String(data.get('password') || ''),
      options: {
        data: {
          full_name: String(data.get('full_name') || '').trim(),
          phone: String(data.get('phone') || '').trim(),
          organization: String(data.get('organization') || '').trim(),
          designation: String(data.get('designation') || '').trim(),
          professional_area: areaMap[areaLabel] || 'Other',
          introduction: String(data.get('introduction') || '').trim(),
        },
      },
    })
    setSubmitting(false)
    if (error) {
      setNotice(error.message)
      return
    }
    setNotice(lang === 'en'
      ? 'Application received. Please check your email if confirmation is enabled. Your membership will remain pending until an administrator reviews it.'
      : 'আবেদন গ্রহণ করা হয়েছে। ইমেইল নিশ্চিতকরণ চালু থাকলে ইনবক্স দেখুন। অ্যাডমিন অনুমোদন না দেওয়া পর্যন্ত সদস্যপদ Pending থাকবে।')
    form.reset()
  }
  return <div className="min-h-screen bg-[#F3F6F9]">
    <div className="bg-[#10243B] text-white/80 text-xs"><div className="container-tpn flex items-center justify-between py-2"><span>Transport • Logistics • Supply Chain</span><span className="hidden sm:block">A professional community for a moving world</span></div></div>
    <header className="sticky top-0 z-40 border-b border-[#E1E8EF] bg-white/95 backdrop-blur">
      <div className="container-tpn flex h-[78px] items-center justify-between gap-5">
        <a href="#" className="flex items-center gap-3 no-underline">
          <div className="grid h-12 w-12 place-items-center rounded-xl bg-[#10243B] text-[#E7B84F]"><Truck size={27}/></div>
          <div><div className="text-[22px] font-extrabold tracking-[.12em] text-[#10243B]">TPN</div><div className="-mt-1 text-[9px] font-semibold tracking-[.13em] text-[#6C7D8E]">TRANSPORT PROFESSIONAL NETWORK</div></div>
        </a>
        <nav className="hidden items-center gap-6 lg:flex">{nav.map(item => <a key={item.href} className="nav-link text-[13px] font-semibold no-underline" href={item.href}>{item.label}</a>)}</nav>
        <div className="hidden items-center gap-2 lg:flex">
          <button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} className="flex items-center gap-1 rounded-lg border border-[#E1E8EF] px-3 py-2 text-xs font-bold text-[#1B4968]"><Globe2 size={15}/>{lang === 'en' ? 'বাংলা' : 'English'}</button>
          <button onClick={openForm} className="rounded-lg bg-[#E7B84F] px-4 py-2.5 text-xs font-bold text-[#10243B] hover:bg-[#d9a938]">{t.register}</button>
          <button onClick={() => setAccessMode('member')} className="rounded-lg border border-[#1B4968] px-3 py-2.5 text-xs font-bold text-[#1B4968]">{t.login}</button><button onClick={() => setAccessMode('admin')} className="rounded-lg border border-[#E1E8EF] px-3 py-2.5 text-xs font-bold text-[#536477]">{t.admin}</button>
        </div>
        <button className="lg:hidden rounded-lg p-2 text-[#10243B]" onClick={() => setMobileOpen(!mobileOpen)} aria-label="Toggle navigation">{mobileOpen ? <X/> : <Menu/>}</button>
      </div>
      {mobileOpen && <div className="border-t border-[#E1E8EF] bg-white px-5 py-4 lg:hidden"><div className="flex flex-col gap-4">{nav.map(item => <a key={item.href} onClick={() => setMobileOpen(false)} className="nav-link text-sm font-semibold no-underline" href={item.href}>{item.label}</a>)}<button onClick={() => setLang(lang === 'en' ? 'bn' : 'en')} className="text-left text-sm font-semibold text-[#1B4968]">{lang === 'en' ? 'বাংলা' : 'English'}</button><button onClick={() => { setAccessMode('member'); setMobileOpen(false) }} className="text-left text-sm font-semibold text-[#1B4968]">{t.login}</button><button onClick={() => { setAccessMode('admin'); setMobileOpen(false) }} className="text-left text-sm font-semibold text-[#536477]">{t.admin}</button><button onClick={openForm} className="rounded-lg bg-[#E7B84F] px-4 py-3 text-sm font-bold text-[#10243B]">{t.register}</button></div></div>}
    </header>
    <main>
      <section className="hero-grid relative overflow-hidden text-white">
        <div className="container-tpn grid min-h-[590px] items-center gap-10 py-20 lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-[690px]">
            <div className="mb-7 inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-[11px] font-bold uppercase tracking-[.16em] text-[#E7B84F]"><span className="h-2 w-2 rounded-full bg-[#E7B84F]"/>{t.eyebrow}</div>
            <h1 className="whitespace-pre-line text-4xl font-bold leading-[1.13] tracking-tight sm:text-5xl lg:text-[62px]">{t.headline}</h1>
            <p className="mt-7 max-w-[590px] text-base leading-8 text-white/75 sm:text-lg">{t.intro}</p>
            <div className="mt-9 flex flex-wrap gap-3"><button onClick={openForm} className="inline-flex items-center gap-3 rounded-lg bg-[#E7B84F] px-6 py-4 text-sm font-bold text-[#10243B] transition hover:-translate-y-0.5 hover:bg-[#f0c968]">{t.register}<ArrowRight size={17}/></button><a href="#about" className="rounded-lg border border-white/30 px-6 py-4 text-sm font-bold text-white no-underline transition hover:bg-white/10">{t.learn}</a></div>
            <div className="mt-12 flex flex-wrap gap-8 border-t border-white/15 pt-7 text-xs font-semibold tracking-wide text-white/70"><span className="flex items-center gap-2"><Network size={16} className="text-[#E7B84F]"/> {t.connect}</span><span className="flex items-center gap-2"><GraduationCap size={17} className="text-[#E7B84F]"/> {t.learn2}</span><span className="flex items-center gap-2"><ArrowRight size={16} className="text-[#E7B84F]"/> {t.grow}</span></div>
          </div>
          <div className="hidden lg:block"><div className="ml-auto max-w-[390px] rounded-2xl border border-white/20 bg-white/10 p-7 backdrop-blur-md"><div className="mb-6 flex items-center justify-between"><div className="text-xs font-bold uppercase tracking-[.15em] text-[#E7B84F]">TPN Community</div><div className="rounded-full bg-[#E7B84F]/20 p-3 text-[#E7B84F]"><Network size={23}/></div></div><div className="space-y-5">{[{n:'01',h:'Connect',d:'Build meaningful professional relationships.'},{n:'02',h:'Learn',d:'Exchange practical industry knowledge.'},{n:'03',h:'Advance',d:'Discover opportunities to move forward.'}].map(x=><div key={x.n} className="flex gap-4 border-b border-white/15 pb-5 last:border-0 last:pb-0"><span className="pt-1 text-xs font-bold text-[#E7B84F]">{x.n}</span><div><div className="font-bold">{x.h}</div><div className="mt-1 text-sm text-white/65">{x.d}</div></div></div>)}</div></div></div>
        </div>
      </section>
      <section id="about" className="container-tpn grid gap-12 py-24 lg:grid-cols-2 lg:items-center">
        <div><div className="text-xs font-bold uppercase tracking-[.18em] text-[#B78A26]">Who we are</div><h2 className="mt-4 text-3xl font-bold leading-tight text-[#10243B] sm:text-4xl">{t.aboutTitle}</h2><p className="mt-6 leading-8 text-[#647487]">{t.aboutText}</p><a href="#membership" className="mt-7 inline-flex items-center gap-2 text-sm font-bold text-[#1B4968] no-underline">{t.learn} <ArrowRight size={16}/></a></div>
        <div className="grid gap-4 sm:grid-cols-2"><div className="soft-shadow rounded-2xl bg-white p-7 sm:col-span-2"><div className="mb-4 grid h-11 w-11 place-items-center rounded-xl bg-[#FDF5DF] text-[#B78A26]"><ShieldCheck/></div><h3 className="text-xl font-bold text-[#10243B]">{t.mission}</h3><p className="mt-3 text-sm leading-7 text-[#68798A]">{t.missionText}</p></div><div className="rounded-2xl bg-[#1B4968] p-6 text-white"><Users className="mb-4 text-[#E7B84F]"/><div className="font-bold">Professional connections</div><p className="mt-2 text-sm leading-6 text-white/70">Build a network that moves your career forward.</p></div><div className="rounded-2xl bg-[#E7B84F] p-6 text-[#10243B]"><BookOpen className="mb-4"/><div className="font-bold">Shared knowledge</div><p className="mt-2 text-sm leading-6 text-[#10243B]/70">Learn from real experience across the industry.</p></div></div>
      </section>
      <section id="knowledge" className="bg-white py-20"><div className="container-tpn"><div className="mx-auto max-w-2xl text-center"><div className="text-xs font-bold uppercase tracking-[.18em] text-[#B78A26]">What you can do</div><h2 className="mt-3 text-3xl font-bold text-[#10243B]">{t.benefits}</h2><p className="mt-4 text-sm leading-7 text-[#718092]">{t.benefitsText}</p></div><div className="mt-12 grid gap-5 md:grid-cols-3">{features.map((f,i)=><article key={f.key} className="soft-shadow rounded-2xl border border-[#E1E8EF] bg-white p-7 transition hover:-translate-y-1"><div className="grid h-12 w-12 place-items-center rounded-xl bg-[#FDF5DF] text-[#9C741E]"><f.icon size={23}/></div><h3 className="mt-6 text-lg font-bold text-[#10243B]">{t[f.key as keyof typeof t]}</h3><p className="mt-3 text-sm leading-7 text-[#718092]">{t[f.desc as keyof typeof t]}</p><div className="mt-6 flex items-center gap-2 text-xs font-bold text-[#1B4968]">{i===0?'Explore members':i===1?'Read and contribute':'Find your next step'} <ChevronRight size={15}/></div></article>)}</div></div></section>
      <section id="jobs" className="container-tpn grid gap-8 py-20 md:grid-cols-[1fr_auto] md:items-center"><div><div className="text-xs font-bold uppercase tracking-[.18em] text-[#B78A26]">For the industry</div><h2 className="mt-3 text-3xl font-bold text-[#10243B]">{t.community}</h2><p className="mt-4 max-w-2xl text-sm leading-7 text-[#718092]">{t.communityText}</p></div><button onClick={openForm} className="inline-flex items-center justify-center gap-2 rounded-lg bg-[#10243B] px-6 py-4 text-sm font-bold text-white hover:bg-[#1B4968]">{t.latest}<ArrowRight size={16}/></button></section>
      <section id="gallery" className="bg-[#EAF0F5] py-20"><div className="container-tpn grid gap-10 md:grid-cols-[.8fr_1.2fr] md:items-center"><div><div className="text-xs font-bold uppercase tracking-[.18em] text-[#B78A26]">Community moments</div><h2 className="mt-3 text-3xl font-bold text-[#10243B]">{t.gallery}</h2><p className="mt-4 text-sm leading-7 text-[#718092]">A place to celebrate professional gatherings, learning sessions and the people behind the transport industry.</p><div className="mt-6 inline-flex items-center gap-2 text-sm font-bold text-[#1B4968]"><Camera size={17}/> TPN activities and events</div></div><div className="grid grid-cols-2 gap-3"><img className="h-48 w-full rounded-xl object-cover md:h-60" src="https://images.unsplash.com/photo-1516321318423-f06f85e504b3?auto=format&fit=crop&w=700&q=80" alt="Professionals collaborating"/><img className="mt-7 h-48 w-full rounded-xl object-cover md:h-60" src="https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=700&q=80" alt="Professional workspace"/></div></div></section>
      <section id="membership" className="container-tpn py-20"><div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]"><div><div className="text-xs font-bold uppercase tracking-[.18em] text-[#B78A26]">Join the community</div><h2 className="mt-3 text-3xl font-bold text-[#10243B]">{t.join}</h2><p className="mt-4 text-sm leading-7 text-[#718092]">{t.joinText}</p><div className="mt-8 space-y-4 text-sm text-[#526579]"><div className="flex items-center gap-3"><CheckCircle2 className="text-[#B78A26]" size={18}/> Connect with industry professionals</div><div className="flex items-center gap-3"><CheckCircle2 className="text-[#B78A26]" size={18}/> Share knowledge and experience</div><div className="flex items-center gap-3"><CheckCircle2 className="text-[#B78A26]" size={18}/> Explore professional opportunities</div></div></div>
      <div className="soft-shadow rounded-2xl border border-[#E1E8EF] bg-white p-6 sm:p-9"><div className="mb-6 flex items-center justify-between"><h3 className="text-xl font-bold text-[#10243B]">{t.formTitle}</h3><span className="rounded-full bg-[#FDF5DF] px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-[#8D6A1C]">Membership</span></div>
      {!showForm ? <div className="rounded-xl bg-[#F3F6F9] p-8 text-center"><Users className="mx-auto text-[#1B4968]" size={30}/><p className="mt-3 text-sm text-[#68798A]">{t.joinText}</p><button onClick={() => setShowForm(true)} className="mt-5 rounded-lg bg-[#10243B] px-5 py-3 text-sm font-bold text-white">{t.apply}</button></div> : <form onSubmit={submit} className="grid gap-4 sm:grid-cols-2">
        <label className="text-xs font-semibold text-[#536477]">{t.name} *<input required name="full_name" className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]" /></label>
        <label className="text-xs font-semibold text-[#536477]">{t.email} *<input required type="email" name="email" className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
        <label className="text-xs font-semibold text-[#536477]">{t.password} *<input required type="password" minLength={8} name="password" className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
        <label className="text-xs font-semibold text-[#536477]">{t.phone} *<input required name="phone" className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
        <label className="text-xs font-semibold text-[#536477]">{t.company}<input name="organization" className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
        <label className="text-xs font-semibold text-[#536477]">{t.designation}<input name="designation" className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
        <label className="text-xs font-semibold text-[#536477] sm:col-span-2">{t.area}<select required name="professional_area" className="mt-2 w-full rounded-lg border border-[#DCE4EC] bg-white px-3 py-3 text-sm"><option value="">{t.choose}</option>{[t.transport,t.logistics,t.supply,t.fleet,t.distribution,t.other].map(x=><option key={x}>{x}</option>)}</select></label>
        <label className="text-xs font-semibold text-[#536477] sm:col-span-2">{t.introField}<textarea name="introduction" rows={3} className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
        <label className="text-xs font-semibold text-[#536477] sm:col-span-2">Profile photo<input type="file" accept="image/png,image/jpeg,image/webp" name="photo" className="mt-2 block w-full text-sm"/></label>
        <button disabled={submitting} className="rounded-lg bg-[#E7B84F] px-5 py-3.5 text-sm font-bold text-[#10243B] disabled:cursor-wait disabled:opacity-60 sm:col-span-2">{submitting ? (lang === 'en' ? 'Submitting…' : 'জমা হচ্ছে…') : t.send}</button>
        {notice && <p role="status" className="rounded-lg bg-[#FDF5DF] p-3 text-sm text-[#725516] sm:col-span-2">{notice}</p>}
      </form>}</div></div></section>
      <section id="contact" className="bg-[#10243B] py-16 text-white"><div className="container-tpn grid gap-8 md:grid-cols-[1fr_1fr]"><div><h2 className="text-2xl font-bold">{t.contact}</h2><p className="mt-3 max-w-md text-sm leading-7 text-white/65">Get in touch with the TPN team for membership, collaboration and support enquiries.</p></div><div className="grid gap-4 sm:grid-cols-2"><div className="flex items-center gap-3 text-sm text-white/80"><Mail className="text-[#E7B84F]" size={18}/> Contact information</div><div className="flex items-center gap-3 text-sm text-white/80"><Phone className="text-[#E7B84F]" size={18}/> Support enquiries</div><div className="flex items-center gap-3 text-sm text-white/80"><MapPin className="text-[#E7B84F]" size={18}/> Bangladesh</div><div className="flex items-center gap-3 text-sm text-white/80"><Headphones className="text-[#E7B84F]" size={18}/> Help & Support</div></div></div></section>
    </main>
    <footer className="bg-[#0B1B2D] py-7 text-white/50"><div className="container-tpn flex flex-col justify-between gap-3 text-xs sm:flex-row"><span>© {new Date().getFullYear()} TPN. {t.rights}</span><span>{t.footer}</span></div></footer>
    {accessMode && <AccessPanel mode={accessMode} lang={lang} onClose={() => setAccessMode(null)} />}
    {!isSupabaseConfigured && <div className="fixed bottom-4 right-4 z-30 max-w-[330px] rounded-xl border border-[#E7B84F]/50 bg-[#10243B] p-4 text-white shadow-2xl"><div className="text-xs font-bold text-[#E7B84F]">{t.setup}</div><p className="mt-1 text-[11px] leading-5 text-white/70">{t.setupText}</p></div>}
  </div>
}
export default App
