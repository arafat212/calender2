import React, { useEffect, useState, useRef } from 'react'

const STORAGE_KEY = 'smartcal_v1'
function loadState() {
  try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {} } catch(e) { return {} }
}
function saveState(state) { localStorage.setItem(STORAGE_KEY, JSON.stringify(state)) }

const DEFAULT_RING = null

export default function App(){
  const [state, setState] = useState(() => ({
    tasks: [],
    settings: { autoplayStartupRingtone: true, ringtone: DEFAULT_RING, autostart: false },
    startDate: new Date().toISOString(),
  }))

  const audioRef = useRef(null)

  useEffect(()=>{
    const s = loadState()
    if(s && Object.keys(s).length) setState(s)
  }, [])

  useEffect(()=>{ saveState(state) }, [state])

  useEffect(()=>{
    if(state.settings.autoplayStartupRingtone){
      setTimeout(()=>{ if(audioRef.current) audioRef.current.play().catch(()=>{}) }, 400)
    }
  }, [])

  const cycleDays = 30
  const started = new Date(state.startDate)
  const now = new Date()
  const daysPassed = Math.floor((now - started) / (1000*60*60*24))
  const daysLeft = Math.max(0, cycleDays - daysPassed)

  function addTask(task){
    const t = { id: Date.now(), ...task }
    setState(prev => ({ ...prev, tasks: [...prev.tasks, t] }))
  }

  function removeTask(id){ setState(prev=>({ ...prev, tasks: prev.tasks.filter(t=>t.id!==id) })) }

  function onFileUpload(e){
    const file = e.target.files[0]
    if(!file) return
    const reader = new FileReader()
    reader.onload = ()=>{
      setState(prev => ({ ...prev, settings: { ...prev.settings, ringtone: reader.result } }))
    }
    reader.readAsDataURL(file)
  }

  useEffect(()=>{
    const iv = setInterval(()=>{
      const now = new Date()
      state.tasks.forEach(task=>{
        if(task.reminder){
          const t = new Date(task.reminderTime)
          if(Math.abs(now - t) < 60_000){
            if(audioRef.current) audioRef.current.play().catch(()=>{})
            if(Notification.permission === 'granted'){
              new Notification('Reminder: ' + task.title, { body: task.note || '', silent: true })
            }
          }
        }
      })
    }, 30_000)
    return ()=> clearInterval(iv)
  }, [state.tasks])

  useEffect(()=>{ if(Notification.permission !== 'granted') Notification.requestPermission() }, [])

  const [title, setTitle] = useState('')
  const [note, setNote] = useState('')
  const [reminderTime, setReminderTime] = useState('')

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-900 via-slate-800 to-slate-900 text-slate-100 p-6">
      <audio ref={audioRef} src={state.settings.ringtone} preload="auto" />

      <header className="flex items-center justify-between mb-6">
        <h1 className="text-3xl font-semibold">Smart Calendar</h1>
        <div className="text-right">
          <div>Days passed: <strong>{daysPassed}</strong></div>
          <div>Days left: <strong>{daysLeft}</strong></div>
        </div>
      </header>

      <main className="grid grid-cols-3 gap-6">
        <section className="col-span-2 bg-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-medium mb-4">Tasks & Reminders</h2>

          <div className="mb-4 grid grid-cols-2 gap-4">
            <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="Title" className="p-3 rounded bg-slate-700" />
            <input type="datetime-local" value={reminderTime} onChange={e=>setReminderTime(e.target.value)} className="p-3 rounded bg-slate-700" />
            <textarea value={note} onChange={e=>setNote(e.target.value)} placeholder="Note (optional)" className="col-span-2 p-3 rounded bg-slate-700" />
          </div>

          <div className="flex gap-3">
            <button className="px-4 py-2 rounded-xl bg-indigo-600" onClick={()=>{ addTask({ title, note, reminder: !!reminderTime, reminderTime }); setTitle(''); setNote(''); setReminderTime('') }}>
              Add Reminder
            </button>

            <label className="px-4 py-2 rounded-xl bg-emerald-600 cursor-pointer">
              Upload Ringtone
              <input type="file" accept="audio/*" onChange={onFileUpload} className="hidden" />
            </label>

            <button className="px-4 py-2 rounded-xl bg-yellow-500" onClick={()=>{ setState(prev=> ({ ...prev, settings: { ...prev.settings, autoplayStartupRingtone: !prev.settings.autoplayStartupRingtone } })) }}>
              Toggle Startup Ringtone: {state.settings.autoplayStartupRingtone ? 'On' : 'Off'}
            </button>
          </div>

          <div className="mt-6">
            <h3 className="text-lg mb-2">Upcoming</h3>
            <ul className="space-y-3">
              {state.tasks.length === 0 && <li className="text-slate-400">No tasks yet — add one!</li>}
              {state.tasks.map(t => (
                <li key={t.id} className="bg-slate-700 p-3 rounded flex justify-between items-center">
                  <div>
                    <div className="font-medium">{t.title}</div>
                    <div className="text-sm text-slate-300">{t.note}</div>
                    {t.reminder && <div className="text-xs text-slate-400">Remind at: {new Date(t.reminderTime).toLocaleString()}</div>}
                  </div>
                  <div className="flex gap-2">
                    <button className="px-3 py-1 rounded bg-red-500" onClick={()=>removeTask(t.id)}>Delete</button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </section>

        <aside className="bg-slate-800 rounded-2xl p-6 shadow-xl">
          <h2 className="text-xl font-medium mb-4">Control Panel</h2>

          <div className="mb-4">
            <label className="block text-slate-300 text-sm mb-1">Start Date</label>
            <input type="date" value={state.startDate.split('T')[0]} onChange={e=>setState(prev=>({...prev, startDate: new Date(e.target.value).toISOString()}))} className="p-2 rounded bg-slate-700 w-full" />
          </div>

          <div className="mb-4">
            <label className="block text-slate-300 text-sm mb-1">Autostart on Windows Login</label>
            <button onClick={async ()=>{
              setState(prev=> ({ ...prev, settings: { ...prev.settings, autostart: !prev.settings.autostart } }))
              alert('To enable autostart in production, the app uses the `auto-launch` package or Windows installer. See README.');
            }} className="px-3 py-2 rounded bg-indigo-600">{state.settings.autostart ? 'Enabled' : 'Enable'}</button>
          </div>

          <div className="mb-4">
            <label className="block text-slate-300 text-sm mb-1">Preview Ringtone</label>
            <div className="flex gap-2">
              <button className="px-3 py-2 rounded bg-emerald-600" onClick={()=>{ if(audioRef.current) audioRef.current.play().catch(()=>{}) }}>Play</button>
              <button className="px-3 py-2 rounded bg-gray-600" onClick={()=>{ if(audioRef.current) audioRef.current.pause(); if(audioRef.current) audioRef.current.currentTime=0 }}>Stop</button>
            </div>
          </div>

          <div className="mt-6 text-sm text-slate-400">
            Tip: You can upload an mp3 or wav as your startup ringtone. In production, store it as a file in the userData folder for persistence and to avoid large localStorage use.
          </div>
        </aside>
      </main>

      <footer className="mt-6 text-center text-slate-400">Ultra-modern UI & features — prototype. Ask me to package as an installer for Windows.</footer>
    </div>
  )
}
