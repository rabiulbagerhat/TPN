import { useState, type FormEvent } from 'react'
import { ArrowLeft, LogOut, ShieldCheck, UserRound, Users, BriefcaseBusiness, BookOpen, ClipboardList, LoaderCircle } from 'lucide-react'
import { supabase } from '../lib/supabase'

type AccessPanelProps = { mode: 'member' | 'admin'; lang: 'en' | 'bn'; onClose: () => void }
type Profile = { id: string; full_name: string; email: string; role: string; membership_status: string; designation: string | null; organization: string | null }

export default function AccessPanel({ mode, lang, onClose }: AccessPanelProps) {
  const bn = lang === 'bn'
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [profile, setProfile] = useState<Profile | null>(null)
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const [counts, setCounts] = useState({ members: 0, pending: 0, jobs: 0, articles: 0 })
  const [ready, setReady] = useState(false)

  const signIn = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (!supabase) { setMessage(bn ? 'Supabase সংযোগ সেটআপ করা হয়নি।' : 'Supabase is not configured yet.'); return }
    setBusy(true); setMessage('')
    const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password })
    if (error || !data.user) {
      setMessage(error?.message || (bn ? 'লগইন করা যায়নি।' : 'Unable to sign in.'))
      setBusy(false); return
    }
    const { data: row, error: profileError } = await supabase.from('profiles')
      .select('id, full_name, email, role, membership_status, designation, organization')
      .eq('id', data.user.id).single()
    if (profileError || !row) {
      setMessage(profileError?.message || 'Profile not found.')
      await supabase.auth.signOut(); setBusy(false); return
    }
    if (mode === 'admin' && row.role !== 'admin') {
      setMessage(bn ? 'এই অ্যাকাউন্টে অ্যাডমিন অনুমতি নেই।' : 'This account is not authorized as an administrator.')
      await supabase.auth.signOut(); setBusy(false); return
    }
    if (mode === 'member' && row.role !== 'admin' && row.membership_status !== 'active') {
      setProfile(row as Profile); setMessage(bn ? 'আপনার সদস্যপদ এখনো অনুমোদিত হয়নি। অনুমোদনের পর পোর্টালে প্রবেশ করতে পারবেন।' : 'Your membership is awaiting approval. Portal access will be available after approval.')
      await supabase.auth.signOut(); setBusy(false); return
    }
    setProfile(row as Profile)
    if (row.role === 'admin') {
      const [members, pending, jobs, articles] = await Promise.all([
        supabase.from('profiles').select('id', { count: 'exact', head: true }),
        supabase.from('membership_applications').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('jobs').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
        supabase.from('articles').select('id', { count: 'exact', head: true }).eq('status', 'pending'),
      ])
      setCounts({ members: members.count || 0, pending: pending.count || 0, jobs: jobs.count || 0, articles: articles.count || 0 })
    }
    setReady(true); setBusy(false)
  }

  const signOut = async () => { await supabase?.auth.signOut(); setProfile(null); setReady(false); setPassword('') }
  const title = mode === 'admin' ? (bn ? 'অ্যাডমিন ড্যাশবোর্ড' : 'Admin Dashboard') : (bn ? 'সদস্য পোর্টাল' : 'Member Portal')

  return <div className="fixed inset-0 z-[60] overflow-y-auto bg-[#F3F6F9]">
    <header className="border-b border-[#E1E8EF] bg-white"><div className="container-tpn flex h-16 items-center justify-between"><button onClick={onClose} className="inline-flex items-center gap-2 text-sm font-semibold text-[#1B4968]"><ArrowLeft size={17}/>{bn ? 'ওয়েবসাইটে ফিরুন' : 'Back to website'}</button><div className="font-extrabold tracking-[.15em] text-[#10243B]">TPN <span className="font-normal tracking-normal text-[#758598]">/ {title}</span></div></div></header>
    <main className="container-tpn py-12">
      {!ready ? <div className="mx-auto max-w-md rounded-2xl border border-[#E1E8EF] bg-white p-8 shadow-sm">
        <div className="mb-6 grid h-12 w-12 place-items-center rounded-xl bg-[#FDF5DF] text-[#9C741E]">{mode === 'admin' ? <ShieldCheck/> : <UserRound/>}</div>
        <h1 className="text-2xl font-bold text-[#10243B]">{title}</h1>
        <p className="mt-2 text-sm leading-6 text-[#718092]">{bn ? 'আপনার নিবন্ধিত ইমেইল ও পাসওয়ার্ড দিয়ে প্রবেশ করুন।' : 'Sign in with your registered email address and password.'}</p>
        <form onSubmit={signIn} className="mt-7 space-y-4">
          <label className="block text-xs font-semibold text-[#536477]">Email<input required type="email" autoComplete="username" value={email} onChange={e=>setEmail(e.target.value)} className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
          <label className="block text-xs font-semibold text-[#536477]">{bn ? 'পাসওয়ার্ড' : 'Password'}<input required type="password" autoComplete="current-password" value={password} onChange={e=>setPassword(e.target.value)} className="mt-2 w-full rounded-lg border border-[#DCE4EC] px-3 py-3 text-sm outline-none focus:border-[#1B4968]"/></label>
          <button disabled={busy} className="flex w-full items-center justify-center gap-2 rounded-lg bg-[#10243B] px-5 py-3.5 text-sm font-bold text-white disabled:opacity-60">{busy && <LoaderCircle className="animate-spin" size={16}/>} {bn ? 'লগইন করুন' : 'Sign in'}</button>
        </form>
        {message && <p role="alert" className="mt-4 rounded-lg bg-[#FDF5DF] p-3 text-sm leading-6 text-[#725516]">{message}</p>}
      </div> : <div>
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center"><div><div className="text-xs font-bold uppercase tracking-[.16em] text-[#B78A26]">{mode === 'admin' ? 'Administration' : 'Membership'}</div><h1 className="mt-2 text-3xl font-bold text-[#10243B]">{bn ? 'স্বাগতম' : 'Welcome'}, {profile?.full_name}</h1><p className="mt-2 text-sm text-[#718092]">{profile?.designation || (bn ? 'টিপিএন সদস্য' : 'TPN member')} {profile?.organization ? ' • ' + profile.organization : ''}</p></div><button onClick={signOut} className="inline-flex items-center gap-2 self-start rounded-lg border border-[#DCE4EC] bg-white px-4 py-2.5 text-sm font-semibold text-[#526579]"><LogOut size={16}/>{bn ? 'লগআউট' : 'Sign out'}</button></div>
        {mode === 'admin' ? <><div className="mt-8 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">{[{label:bn?'মোট সদস্য':'Total Members',value:counts.members,icon:Users},{label:bn?'অপেক্ষমাণ আবেদন':'Pending Applications',value:counts.pending,icon:ClipboardList},{label:bn?'অপেক্ষমাণ চাকরি':'Pending Jobs',value:counts.jobs,icon:BriefcaseBusiness},{label:bn?'অপেক্ষমাণ আর্টিকেল':'Pending Articles',value:counts.articles,icon:BookOpen}].map(card=><div key={card.label} className="rounded-xl border border-[#E1E8EF] bg-white p-6"><card.icon className="text-[#B78A26]"/><div className="mt-4 text-3xl font-bold text-[#10243B]">{card.value}</div><div className="mt-1 text-sm text-[#718092]">{card.label}</div></div>)}</div><div className="mt-8 rounded-xl border border-[#E1E8EF] bg-white p-6"><h2 className="font-bold text-[#10243B]">{bn?'পরবর্তী ধাপ':'Admin workspace'}</h2><p className="mt-2 text-sm leading-7 text-[#718092]">{bn?'ডেটাবেজ সংযুক্ত হয়েছে। সদস্য ব্যবস্থাপনা, অনুমোদন, চাকরি, জ্ঞান বিনিময়, গ্যালারি ও সাপোর্টের পূর্ণ CRUD স্ক্রিন পরবর্তী ধাপে যুক্ত হবে।':'Database access is connected. Dedicated member management, approvals, jobs, knowledge, gallery and support CRUD screens are the next implementation stage.'}</p></div></> : <div className="mt-8 grid gap-5 md:grid-cols-2"><div className="rounded-xl border border-[#E1E8EF] bg-white p-6"><h2 className="font-bold text-[#10243B]">{bn?'সদস্যপদের অবস্থা':'Membership status'}</h2><div className="mt-3 inline-flex rounded-full bg-[#EAF5ED] px-3 py-1 text-xs font-bold text-[#267044]">{profile?.membership_status}</div><p className="mt-4 text-sm text-[#718092]">{profile?.email}</p></div><div className="rounded-xl border border-[#E1E8EF] bg-white p-6"><h2 className="font-bold text-[#10243B]">{bn?'আপনার প্রোফাইল':'Your profile'}</h2><p className="mt-3 text-sm text-[#718092]">{profile?.designation || '—'} • {profile?.organization || '—'}</p><p className="mt-2 text-xs text-[#8A98A7]">{bn?'প্রোফাইল সম্পাদনা ও জমাদানের সুবিধা পরবর্তী ধাপে যুক্ত হবে।':'Profile editing and member submission tools are being added next.'}</p></div></div>}
      </div>}
    </main>
  </div>
}
