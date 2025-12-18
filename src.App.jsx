import { useState, useEffect } from 'react'
import { initializeApp } from 'firebase/app'
import { getDatabase, ref, onValue, set } from 'firebase/database'

const firebaseConfig = {
  databaseURL: "https://buddylink-2af2c-default-rtdb.asia-southeast1.firebasedatabase.app"
}

const app = initializeApp(firebaseConfig)
const db = getDatabase(app)
const currentUserRef = ref(db, 'currentUser')

function App() {
  const [data, setData] = useState({
    active: false,
    uid: '',
    mode: 0,
    remainingTime: 0,
    onBreak: false,
    breaksLeft: 3,
    temperature: null
  })

  useEffect(() => {
    onValue(currentUserRef, (snapshot) => {
      const val = snapshot.val() || {}
      setData({
        active: val.active || false,
        uid: val.uid || '',
        mode: val.mode || 0,
        remainingTime: val.remainingTime || 0,
        onBreak: val.onBreak || false,
        breaksLeft: val.breaksLeft || 3,
        temperature: val.temperature || null
      })
    })
  }, [])

  const formatTime = (seconds) => {
    const m = Math.floor(seconds / 60)
    const s = seconds % 60
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`
  }

  const setMode = (mode) => {
    set(ref(db, 'currentUser/mode'), mode)
  }

  if (!data.active) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-6xl font-bold mb-4">Study Tracker</h1>
          <p className="text-2xl opacity-80">Menunggu pengguna tap kartu...</p>
        </div>
      </div>
    )
  }

  const isChoosingMode = data.active && data.mode === 0

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <div className="bg-black bg-opacity-50 rounded-3xl p-8 backdrop-blur-md shadow-2xl">
          {/* Header */}
          <div className="flex justify-between items-start mb-8">
            <div>
              <h2 className="text-3xl font-bold">Study Session Active</h2>
              <p className="text-lg opacity-80 mt-2">UID: {data.uid.substring(0, 12)}...</p>
            </div>
            {data.temperature !== null && (
              <div className="text-right">
                <p className="text-xl">Suhu Ruangan</p>
                <p className="text-4xl font-bold">{data.temperature.toFixed(1)}°C</p>
              </div>
            )}
          </div>

          {/* Status & Timer */}
          <div className="text-center mb-10">
            <h1 className={`text-5xl font-bold mb-4 ${data.onBreak ? 'text-yellow-400' : 'text-green-400'}`}>
              {data.onBreak ? 'ISTIRAHAT' : 'BELAJAR'}
            </h1>
            <div className="text-8xl font-mono font-bold tracking-wider">
              {formatTime(data.remainingTime)}
            </div>
            <p className="text-2xl mt-6">
              Jatah Istirahat: <span className="font-bold text-xl">{data.breaksLeft}</span>
            </p>
          </div>

          {/* Pilih Mode (hanya saat baru login) */}
          {isChoosingMode && (
            <div className="text-center">
              <p className="text-2xl mb-8">Pilih durasi belajar:</p>
              <div className="flex justify-center gap-8">
                {[1, 2, 3].map((hour) => (
                  <button
                    key={hour}
                    onClick={() => setMode(hour)}
                    className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700 text-white text-3xl font-bold py-8 px-12 rounded-2xl shadow-xl transform hover:scale-105 transition"
                  >
                    {hour} Jam
                  </button>
                ))}
              </div>
            </div>
          )}

          {/* Info saat sudah jalan */}
          {!isChoosingMode && data.mode > 0 && (
            <div className="text-center text-xl opacity-80">
              Mode: <span className="font-bold text-2xl text-cyan-300">{data.mode} jam</span>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}

export default App