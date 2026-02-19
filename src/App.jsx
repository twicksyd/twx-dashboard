import { supabase } from "./supabase"
import { useState, useEffect } from "react"
import { motion, AnimatePresence } from "framer-motion"
import IntroAnimation from "./IntroAnimation"
import { Trash2 } from "lucide-react"
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid
} from "recharts"

// Expose supabase to browser console for debugging
if (typeof window !== 'undefined') {
  window.supabase = supabase
}

function App() {
  const [showIntro, setShowIntro] = useState(false) // Skip intro for testing
  const [buyers, setBuyers] = useState([
    {
      id: '1',
      name: 'Test Buyer 1',
      cards: []
    },
    {
      id: '2',
      name: 'Test Buyer 2',
      cards: []
    }
  ])
  const [selectedBuyer, setSelectedBuyer] = useState(null)
  const [newBuyerName, setNewBuyerName] = useState("")
  const [newCardPrice, setNewCardPrice] = useState("")
  const [newCardImage, setNewCardImage] = useState(null)
  const [shake, setShake] = useState(false)
  const [isTouchDevice, setIsTouchDevice] = useState(false)
  const [coinPop, setCoinPop] = useState(null)

  // Supabase real-time listener (Optimized for speed)
  useEffect(() => {
    // Initial data fetch with optimization
    const fetchBuyers = async () => {
      console.log('Calling fetchBuyers...')
      const { data, error } = await supabase
        .from('buyers')
        .select('*')
        .order('name', { ascending: true }) // Sort for consistent UI
      
      if (error) {
        console.error('Error fetching buyers:', error)
        alert('Error fetching buyers: ' + error.message)
        return
      }
      
      console.log('Fetched buyers:', data)
      console.log('Number of buyers:', data.length)
      setBuyers(data || [])
    }

    fetchBuyers()

    // Subscribe to real-time changes with throttling
    const subscription = supabase
      .channel('buyers-channel')
      .on('postgres_changes', { 
        event: '*', 
        schema: 'public', 
        table: 'buyers' 
      }, () => {
        // Throttle updates to prevent excessive refetching
        if (!window.buyersUpdateTimer) {
          window.buyersUpdateTimer = setTimeout(() => {
            fetchBuyers()
            window.buyersUpdateTimer = null
          }, 300) // 300ms delay
        }
      })
      .subscribe()

    return () => {
      supabase.removeChannel(subscription)
      if (window.buyersUpdateTimer) {
        clearTimeout(window.buyersUpdateTimer)
        window.buyersUpdateTimer = null
      }
    }
  }, [])

  // Keep selected buyer synced with database updates
  useEffect(() => {
    if (!selectedBuyer) return

    const updated = buyers.find(b => b.id === selectedBuyer.id)
    if (updated) {
      setSelectedBuyer(updated)
    }
  }, [buyers])

  // Detect touch device
  useEffect(() => {
    const touch =
      "ontouchstart" in window || navigator.maxTouchPoints > 0
    setIsTouchDevice(touch)
  }, [])

  // Intro timer
  useEffect(() => {
    const timer = setTimeout(() => {
      setShowIntro(false)
    }, 3500)
    return () => clearTimeout(timer)
  }, [])

  const totalBuyers = buyers.length
  const totalCards = buyers.reduce((a, b) => a + b.cards.length, 0)

  const unpaid = buyers.reduce(
    (a, b) =>
      a +
      b.cards.filter(c => !c.paid).reduce((s, c) => s + c.price, 0),
    0
  )

  const paid = buyers.reduce(
    (a, b) =>
      a +
      b.cards.filter(c => c.paid).reduce((s, c) => s + c.price, 0),
    0
  )

  const profitData = buyers.map(b => ({
    name: b.name,
    profit: b.cards
      .filter(c => c.paid)
      .reduce((sum, c) => sum + c.price, 0)
  }))

  const getGreeting = () => {
    const hour = new Date().getHours()
    if (hour >= 5 && hour < 12) return "Good morning"
    if (hour >= 12 && hour < 18) return "Good afternoon"
    return "Good evening"
  }

  const handleFollowUp = () => {
    const greeting = getGreeting()
    const message = `${greeting} Brother! Soft reminder lang po sa payment. Thanks!`
    navigator.clipboard.writeText(message)
    alert("Follow-up message copied to clipboard.")
  }

  const handleInvoice = () => {
    if (!selectedBuyer) return

    const greeting = getGreeting()
    // Calculate only unpaid cards
    const totalPurchased = selectedBuyer.cards.filter(c => !c.paid).reduce(
      (sum, c) => sum + c.price,
      0
    )

    const formattedTotal = totalPurchased.toLocaleString("en-PH", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2
    })

    const message = `${greeting} brother, here's your tab:

Total: PHP ${formattedTotal}
GCash: 09284281430
A****' L**s M.

Can safekeep once paid, thank you!

Scheduled Shipping is via JNT only.

Thanks for your support. God bless!`

    navigator.clipboard.writeText(message)
    alert("Invoice copied to clipboard.")
  }

  const addBuyer = async () => {
    if (!newBuyerName.trim()) return

    const { error } = await supabase
      .from('buyers')
      .insert({
        name: newBuyerName,
        cards: []
      })

    if (error) {
      console.error('Error adding buyer:', error)
      return
    }

    setNewBuyerName("")
  }

  const deleteBuyer = async (id) => {
    console.log('Delete buyer function called with id:', id)
    console.log('Current buyers in state:', buyers)
    
    // Update local state immediately for better UI feedback
    setBuyers(prev => {
      const newBuyers = prev.filter(b => b.id !== id)
      console.log('Updated state after deletion:', newBuyers)
      return newBuyers
    })
    
    const { error } = await supabase
      .from('buyers')
      .delete()
      .eq('id', id)

    if (error) {
      console.error('Error deleting buyer from database:', error)
      alert('Failed to delete buyer: ' + error.message)
      // Revert state if deletion fails
      const { data } = await supabase.from('buyers').select('*')
      setBuyers(data || [])
      return
    }

    console.log('Buyer deleted successfully from database')
    if (selectedBuyer?.id === id) {
      console.log('Deleting selected buyer')
      setSelectedBuyer(null)
    }
  }

  const addCard = async () => {
    if (!newCardPrice || !selectedBuyer) return

    let imageUrl = null

    // Optimize: Handle image upload in parallel or with smaller chunk sizes
    if (newCardImage) {
      // Create unique filename
      const fileExt = newCardImage.name.split('.').pop()
      const fileName = `cards/${selectedBuyer.id}-${Date.now()}.${fileExt}`
      
      // Optimize: Upload with progress tracking or faster settings
      const { error: uploadError } = await supabase
        .storage
        .from('cards')
        .upload(fileName, newCardImage, {
          upsert: false,
          cacheControl: '3600', // 1 hour cache
          contentType: newCardImage.type // Auto-detect content type
        })

      if (uploadError) {
        console.error('Error uploading image:', uploadError)
        alert('Failed to upload image. Please try again.')
        return
      }

      // Get public URL efficiently
      const { data: urlData } = supabase
        .storage
        .from('cards')
        .getPublicUrl(fileName)
      
      imageUrl = urlData.publicUrl
    }

    // Optimize: Create new card object with minimal data
    const newCard = {
      id: Date.now(), // Use timestamp for unique ID
      price: Number(newCardPrice),
      paid: false,
      packed: false,
      image: imageUrl
    }

    // Optimize: Update selected buyer in state first for instant UI feedback
    const tempUpdatedBuyer = {
      ...selectedBuyer,
      cards: [...selectedBuyer.cards, newCard]
    }
    setSelectedBuyer(tempUpdatedBuyer)

    // Update database in background (async, no need to wait for UI)
    supabase
      .from('buyers')
      .update({ cards: tempUpdatedBuyer.cards })
      .eq('id', selectedBuyer.id)
      .then(({ error }) => {
        if (error) {
          console.error('Error updating database:', error)
          // Revert to original state if update fails
          setSelectedBuyer(selectedBuyer)
          alert('Failed to save card. Please try again.')
        }
      })

    // Clear form immediately for faster next entry
    setNewCardPrice("")
    setNewCardImage(null)
  }

  const deleteCard = async (cardId) => {
    // Optimize: Update UI immediately
    const updatedCards = selectedBuyer.cards.filter(
      c => c.id !== cardId
    )
    const tempUpdatedBuyer = {
      ...selectedBuyer,
      cards: updatedCards
    }
    setSelectedBuyer(tempUpdatedBuyer)

    // Update database in background
    supabase
      .from('buyers')
      .update({ cards: updatedCards })
      .eq('id', selectedBuyer.id)
      .then(({ error }) => {
        if (error) {
          console.error('Error deleting card:', error)
          setSelectedBuyer(selectedBuyer) // Revert
          alert('Failed to delete card. Please try again.')
        }
      })
  }

  const togglePaid = async (cardId) => {
    // Optimize: Update UI immediately
    const updatedCards = selectedBuyer.cards.map(c =>
      c.id === cardId ? { ...c, paid: !c.paid } : c
    )
    const tempUpdatedBuyer = {
      ...selectedBuyer,
      cards: updatedCards
    }
    setSelectedBuyer(tempUpdatedBuyer)

    // Update database in background
    supabase
      .from('buyers')
      .update({ cards: updatedCards })
      .eq('id', selectedBuyer.id)
      .then(({ error }) => {
        if (error) {
          console.error('Error toggling paid status:', error)
          setSelectedBuyer(selectedBuyer) // Revert
          alert('Failed to update payment status. Please try again.')
        }
      })
  }

  const togglePacked = async (cardId) => {
    // Optimize: Update UI immediately
    const updatedCards = selectedBuyer.cards.map(c =>
      c.id === cardId ? { ...c, packed: !c.packed } : c
    )
    const tempUpdatedBuyer = {
      ...selectedBuyer,
      cards: updatedCards
    }
    setSelectedBuyer(tempUpdatedBuyer)

    // Update database in background
    supabase
      .from('buyers')
      .update({ cards: updatedCards })
      .eq('id', selectedBuyer.id)
      .then(({ error }) => {
        if (error) {
          console.error('Error toggling packed status:', error)
          setSelectedBuyer(selectedBuyer) // Revert
          alert('Failed to update packed status. Please try again.')
        }
      })
  }

  const StatCard = ({ title, value, peso }) => (
    <motion.div
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      whileHover={{ scale: 1.1 }}
      className="bg-gradient-to-br from-black to-zinc-900 border-4 border-red-600/80 p-6 rounded-lg relative overflow-hidden group shadow-2xl"
    >
      {/* Aggressive Background Effects */}
      <div className="absolute inset-0 bg-gradient-to-r from-red-600/30 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_center,_transparent_0%,_rgba(255,0,0,0.1)_100%)] opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
      
      <p className="text-xs text-zinc-400 mb-2 font-mono tracking-widest font-extrabold">{title}</p>
      <h2 className="text-4xl font-extrabold text-red-500 tracking-tight relative z-10 font-mono">
        {peso ? `₱${value}` : value}
      </h2>
      
      {/* Animated border effect */}
      <motion.div 
        className="absolute inset-0 border-4 border-red-500/0 group-hover:border-red-500/60 rounded-lg"
        animate={{ 
          borderColor: ['rgba(255,0,0,0)', 'rgba(255,0,0,0.4)', 'rgba(255,0,0,0)']
        }}
        transition={{ duration: 2, repeat: Infinity }}
      />
      
      {/* Pulsing effect */}
      <motion.div 
        className="absolute inset-0 rounded-lg"
        animate={{ 
          boxShadow: [
            '0 0 20px rgba(255,0,0,0)',
            '0 0 40px rgba(255,0,0,0.6)',
            '0 0 20px rgba(255,0,0,0)'
          ]
        }}
        transition={{ duration: 1.5, repeat: Infinity }}
      />
    </motion.div>
  )

  if (showIntro) return <IntroAnimation />

  return (
    <motion.div
      animate={shake ? { x: [-12, 12, -8, 8, 0] } : {}}
      transition={{ duration: 0.3 }}
      className="flex flex-col md:flex-row min-h-[100dvh] md:h-screen bg-black text-white relative overflow-x-hidden overflow-y-auto md:overflow-hidden"
    >
      {/* Extreme Aggressive Background Effects */}
      <motion.div
        animate={{ x: [-300, 0], y: [-300, 0] }}
        transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
        className="absolute inset-0 pointer-events-none select-none overflow-hidden"
      >
        <div className="absolute rotate-[-30deg] opacity-15 text-red-800 font-black text-9xl space-y-20">
          {[...Array(12)].map((_, row) => (
            <div key={row} className="flex space-x-40">
              {[...Array(12)].map((_, col) => (
                <span key={col}>TWX</span>
              ))}
            </div>
          ))}
        </div>
      </motion.div>

      {/* Intense Background Energy Waves */}
      <motion.div
        animate={{
          x: [0, 200, -200, 0],
          y: [0, -150, 150, 0],
          scale: [1, 1.4, 1],
          opacity: [0.4, 0.7, 0.4]
        }}
        transition={{ duration: 25, repeat: Infinity }}
        className="absolute w-[1200px] h-[1200px] bg-red-600/40 blur-[300px] rounded-full top-[-400px] left-[-400px] pointer-events-none"
      />
      
      <motion.div
        animate={{
          x: [0, -200, 200, 0],
          y: [0, 150, -150, 0],
          scale: [1, 1.3, 1],
          opacity: [0.3, 0.6, 0.3]
        }}
        transition={{ duration: 30, repeat: Infinity }}
        className="absolute w-[1000px] h-[1000px] bg-red-800/30 blur-[250px] rounded-full bottom-[-300px] right-[-300px] pointer-events-none"
      />

      {/* SIDEBAR - Ultra Aggressive Design */}
      <motion.div
        whileHover={!isTouchDevice ? { width: 280 } : {}}
        className="
        w-full md:w-20
        shrink-0
        backdrop-blur-2xl bg-zinc-900/95
        border-b md:border-r border-4 border-red-700/80
        p-3 md:p-4
        flex flex-col
        relative z-50
        transition-all duration-300
        overflow-visible
        shadow-[0_0_100px_rgba(255,0,0,0.3)]
      "
      >
        {/* Vertical Energy Beam */}
        <motion.div
          animate={{ opacity: [0.4, 1, 0.4], height: ['95%', '100%', '95%'] }}
          transition={{ duration: 1.5, repeat: Infinity }}
          className="absolute left-0 top-0 h-full w-[4px] bg-gradient-to-b from-red-500 via-red-700 to-red-500 shadow-[0_0_30px_rgba(255,0,0,0.9)] pointer-events-none"
        />

        {/* Animated Background Texture */}
        <motion.div
          animate={{ y: [-20, 20, -20] }}
          transition={{ duration: 8, repeat: Infinity }}
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_left,_rgba(255,0,0,0.15),_transparent_70%)] pointer-events-none"
        />

        {/* LOGO - Extreme Aggressive Design */}
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200 }}
          whileHover={!isTouchDevice ? { scale: 1.35 } : {}}
          className="relative font-black text-4xl tracking-[0.3em] text-red-500 mb-6 cursor-pointer select-none text-center z-10"
          onClick={() => setSelectedBuyer(null)}
        >
          <motion.span
            animate={{
              textShadow: [
                "0 0 5px #ff0000",
                "0 0 35px #ff0000",
                "0 0 5px #ff0000"
              ]
            }}
            transition={{ duration: 1, repeat: Infinity }}
          >
            TWX
          </motion.span>

          {/* Intense Glitch Layer */}
          <motion.span
            className="absolute left-0 top-0 text-red-800 opacity-50"
            animate={{ x: [-3, 3, -2, 2, 0] }}
            transition={{ duration: 0.2, repeat: Infinity, repeatDelay: 3 }}
          >
            TWX
          </motion.span>
          
          <div className="absolute -bottom-2 left-1/2 -translate-x-1/2 w-16 h-[3px] bg-red-500 shadow-[0_0_20px_rgba(255,0,0,0.9)]" />
        </motion.div>

        {/* BUYER LIST - Ultra Aggressive Design */}
        <div
          className="
            flex flex-row md:flex-col
            gap-4
            flex-1
            overflow-x-auto md:overflow-y-auto
            pb-2
          "
        >
          {buyers.map(b => (
            <div
              key={b.id}
              onClick={() => setSelectedBuyer(b)}
              className={`relative flex items-center
                min-w-[150px] md:min-w-0
                pl-4 pr-12 py-4
                rounded-lg
                border-3
                backdrop-blur-md
                transition-all duration-300
                shadow-2xl
                cursor-pointer
                ${
                selectedBuyer?.id === b.id
                  ? "border-red-500 bg-black shadow-[0_0_50px_rgba(255,0,0,1)]"
                  : !isTouchDevice
                    ? "border-zinc-800 hover:border-red-500 hover:shadow-[0_0_30px_rgba(255,0,0,0.7)]"
                    : "border-zinc-800"
              }`}
            >
              <span className="text-left flex-1 font-bold text-xl truncate">
                {b.name}
              </span>

              <button
                type="button"
                className="absolute top-2 right-2 p-2 bg-red-600 text-white rounded-lg hover:bg-red-700 active:bg-red-800 transition-colors"
                onClick={(e) => {
                  e.stopPropagation();
                  e.preventDefault();
                  console.log('Delete button clicked for buyer:', b.id);
                  deleteBuyer(b.id);
                }}
              >
                <Trash2 size={16} />
              </button>
            </div>
          ))}
        </div>

        {/* ADD BUYER - Extreme Aggressive Design */}
        <div className="relative z-10">
          <input
            value={newBuyerName}
            onChange={(e) => setNewBuyerName(e.target.value)}
            placeholder="NEW BUYER"
            className="w-full bg-zinc-800 px-4 py-3 text-sm rounded mb-2 border-3 border-zinc-700 focus:border-red-500 outline-none transition font-mono font-black"
          />

          <motion.button
            whileTap={{ scale: 0.9 }}
            onClick={addBuyer}
            className="relative bg-red-600 py-4 rounded-xl font-bold w-full overflow-hidden group"
          >
            <span className="relative z-10 font-mono tracking-widest text-lg font-black">ADD BUYER</span>

            <motion.div
              animate={{ x: ["-100%", "100%"] }}
              transition={{ repeat: Infinity, duration: 1.5, ease: "linear" }}
              className="absolute inset-0 bg-gradient-to-r from-transparent via-white/40 to-transparent group-hover:via-white/50 transition-all"
            />
          </motion.button>
        </div>
      </motion.div>

      {/* MAIN - Ultra Aggressive Design */}
      <div className="flex-1 min-h-0 p-4 md:p-10 relative z-10 overflow-y-auto">
        <AnimatePresence mode="wait">
          {!selectedBuyer ? (
            <motion.div
              key="dash"
              initial={{ opacity: 0, y: 40 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -40 }}
            >
              <h1 className="text-5xl md:text-7xl font-extrabold mb-10 text-red-500 tracking-wider drop-shadow-[0_0_40px_rgba(255,0,0,0.8)] font-mono">
                DASHBOARD
              </h1>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                <StatCard title="TOTAL BUYERS" value={totalBuyers} />
                <StatCard title="TOTAL CARDS" value={totalCards} />
                <StatCard title="UNPAID" value={unpaid} peso />
                <StatCard title="PAID" value={paid} peso />
              </div>

              <div className="bg-gradient-to-br from-black to-zinc-900 border-4 border-red-700/80 p-10 rounded-lg shadow-[0_0_100px_rgba(255,0,0,0.2)]">
                <h2 className="text-4xl font-extrabold mb-8 text-red-500 font-mono tracking-wider">
                  PROFIT ANALYTICS
                </h2>

                <ResponsiveContainer width="100%" height={450}>
                  <LineChart data={profitData}>
                    <CartesianGrid stroke="#333" strokeDasharray="3 3" />
                    <XAxis dataKey="name" stroke="#aaa" tick={{fontSize: 14, fontWeight: 'bold'}} />
                    <YAxis stroke="#aaa" tick={{fontSize: 14, fontWeight: 'bold'}} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: 'rgba(0, 0, 0, 0.95)', border: '3px solid #ff0000', borderRadius: '12px' }}
                      labelStyle={{ color: '#ff0000', fontWeight: 'bold', fontSize: '16px' }}
                      itemStyle={{ color: '#ff0000', fontWeight: 'bold', fontSize: '18px' }}
                    />
                    <Line
                      type="monotone"
                      dataKey="profit"
                      stroke="#ff0000"
                      strokeWidth={5}
                      dot={{ r: 8, stroke: '#ff0000', strokeWidth: 3, fill: '#000' }}
                      activeDot={{ r: 12, stroke: '#ff0000', strokeWidth: 3, fill: '#ff0000' }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          ) : (
            <motion.div
              key="buyer"
              initial={{ opacity: 0, x: 80 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -80 }}
            >
              <div className="mb-10 pb-6 border-b-4 border-red-600/80">
                <h1 className="text-4xl md:text-6xl font-extrabold text-red-500 tracking-wide font-mono">
                  {selectedBuyer.name}
                </h1>
                <p className="text-xs text-zinc-400 mt-3 tracking-wider font-mono font-extrabold">
                  BUYER'S OVERVIEW
                </p>
              </div>

              {/* ADD NEW CARD AT TOP - Extreme Aggressive Design */}
              <div className="bg-gradient-to-br from-black to-zinc-900 p-6 rounded-lg border-3 border-red-700/60 shadow-2xl mb-10">
                <h3 className="text-2xl font-extrabold text-red-500 mb-4 font-mono tracking-wider font-extrabold">
                  ADD NEW CARD
                </h3>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-5 mb-5">
                  <div>
                    <label className="block text-xs text-zinc-400 mb-2 font-mono tracking-widest font-extrabold">
                      PRICE
                    </label>
                    <input
                      id="price-input"
                      type="number"
                      value={newCardPrice}
                      onChange={(e) => setNewCardPrice(e.target.value)}
                      onFocus={(e) => {
                        // Add a small delay to ensure the input field is properly focused
                        setTimeout(() => {
                          e.target.select();
                        }, 100);
                      }}
                      placeholder="₱"
                      className="w-full bg-zinc-800 px-4 py-3 rounded-lg border-3 border-zinc-700 focus:border-red-500 outline-none transition font-mono font-extrabold focus:ring-4 focus:ring-red-500/20 text-center text-xl"
                      style={{ zIndex: '1000', position: 'relative' }}
                    />
                  </div>

                  <div>
                    <label className="block text-xs text-zinc-400 mb-2 font-mono tracking-widest font-extrabold">
                      IMAGE
                    </label>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={(e) => setNewCardImage(e.target.files[0])}
                      className="w-full bg-zinc-800 px-4 py-3 rounded-lg border-3 border-zinc-700 focus:border-red-500 outline-none transition font-mono font-extrabold"
                    />
                  </div>
                </div>

                <motion.button
                  whileTap={{ scale: 0.9 }}
                  onClick={addCard}
                  disabled={!newCardPrice}
                  className={`w-full py-4 rounded-lg font-extrabold font-mono tracking-widest text-base border-3 transition duration-300 ${
                    newCardPrice
                      ? "bg-red-600 text-white border-red-500 hover:bg-red-700 hover:shadow-[0_0_60px_rgba(255,0,0,0.6)] transition shadow-[0_0_50px_rgba(255,0,0,0.4)]"
                      : "bg-zinc-700 text-zinc-500 border-zinc-600 cursor-not-allowed opacity-70"
                  }`}
                >
                  ADD CARD
                </motion.button>
              </div>

               {/* TOTAL INVOICE + FOLLOW UP - Extreme Aggressive Design */}
               {(() => {
                 const totalInvoice = selectedBuyer.cards
                   .filter(c => !c.paid)
                   .reduce((sum, c) => sum + c.price, 0)

                return (
                  <div className="flex flex-wrap items-center gap-6 mb-10">
                    <div className="text-3xl font-extrabold text-red-400 font-mono font-extrabold">
                      TOTAL INVOICE: ₱{totalInvoice}
                    </div>

                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      whileHover={!isTouchDevice ? { scale: 1.1 } : {}}
                      transition={{ type: "spring", stiffness: 400 }}
                      onClick={handleFollowUp}
                      disabled={totalInvoice === 0}
                      className={`px-6 py-3 rounded-lg font-extrabold font-mono tracking-widest text-base border-3 ${
                        totalInvoice > 0
                          ? "bg-yellow-500 text-black shadow-[0_0_30px_rgba(255,200,0,0.6)] border-yellow-400"
                          : "bg-zinc-700 text-zinc-400 cursor-not-allowed border-zinc-600"
                      }`}
                    >
                      COPY FOLLOW-UP
                    </motion.button>

                    <motion.button
                      whileTap={{ scale: 0.9 }}
                      whileHover={!isTouchDevice ? { scale: 1.1 } : {}}
                      transition={{ type: "spring", stiffness: 400 }}
                      onClick={handleInvoice}
                      disabled={totalInvoice === 0}
                      className={`px-6 py-3 rounded-lg font-extrabold font-mono tracking-widest text-base border-3 ${
                        totalInvoice > 0
                          ? "bg-blue-500 text-white shadow-[0_0_30px_rgba(0,100,255,0.6)] border-blue-400"
                          : "bg-zinc-700 text-zinc-400 cursor-not-allowed border-zinc-600"
                      }`}
                    >
                      TOTAL INVOICE
                    </motion.button>
                  </div>
                )
              })()}

              {/* CARD GRID - Extreme Aggressive Design (4-5 images per row) */}
              <div className="space-y-8 mb-16">
                <h3 className="text-3xl font-extrabold text-red-500 mb-8 font-mono tracking-wider font-extrabold">
                  CARDS
                </h3>

                {selectedBuyer.cards.length === 0 ? (
                  <div className="text-center py-20 text-zinc-500 border-3 border-dashed border-red-700/60 rounded-lg bg-gradient-to-br from-black to-zinc-900">
                    <p className="text-xl mb-3 font-mono font-black">NO CARDS ADDED YET.</p>
                    <p className="text-sm font-mono font-bold">START ADDING CARDS ABOVE.</p>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
                    {selectedBuyer.cards.map(card => (
                      <motion.div
                        layout
                        key={card.id}
                        initial={{ opacity: 0, scale: 0.8 }}
                        animate={{ opacity: 1, scale: 1 }}
                        exit={{ opacity: 0, scale: 0.8 }}
                        className="bg-gradient-to-br from-black to-zinc-900 p-6 rounded-lg border-3 border-red-700/60 shadow-2xl"
                      >
                        {card.image && (
                          <div className="mb-6">
                            <img
                              src={card.image}
                              alt="Card"
                              className="w-full aspect-square object-cover rounded-lg border-3 border-red-500/70"
                            />
                          </div>
                        )}

                        <div className="mb-4">
                          <div className="flex items-center justify-between mb-3">
                            <span className="text-2xl font-extrabold text-red-400 font-mono font-extrabold">
                              ₱{card.price}
                            </span>
                            <div className="flex flex-col gap-1">
                              <span
                                className={`px-3 py-1 rounded-lg text-xs font-extrabold uppercase tracking-widest border-2 ${
                                  card.paid ? "bg-green-500/30 text-green-400 border-green-500/70" : "bg-red-500/30 text-red-400 border-red-500/70"
                                }`}
                              >
                                {card.paid ? "PAID" : "UNPAID"}
                              </span>
                              <span
                                className={`px-3 py-1 rounded-lg text-xs font-extrabold uppercase tracking-widest border-2 ${
                                  card.packed ? "bg-blue-500/30 text-blue-400 border-blue-500/70" : "bg-zinc-500/30 text-zinc-400 border-zinc-500/70"
                                }`}
                              >
                                {card.packed ? "PACKED" : "UNPACKED"}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="flex flex-col gap-2">
                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => togglePaid(card.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-extrabold font-mono border-2 ${
                              card.paid
                                ? "bg-red-500/30 text-red-400 border-red-500/70 hover:bg-red-500/40"
                                : "bg-green-500/30 text-green-400 border-green-500/70 hover:bg-green-500/40"
                            }`}
                          >
                            {card.paid ? "MARK UNPAID" : "MARK PAID"}
                          </motion.button>

                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => togglePacked(card.id)}
                            className={`px-4 py-2 rounded-lg text-xs font-extrabold font-mono border-2 ${
                              card.packed
                                ? "bg-zinc-500/30 text-zinc-400 border-zinc-500/70 hover:bg-zinc-500/40"
                                : "bg-blue-500/30 text-blue-400 border-blue-500/70 hover:bg-blue-500/40"
                            }`}
                          >
                            {card.packed ? "UNPACK" : "PACK"}
                          </motion.button>

                          <motion.button
                            whileTap={{ scale: 0.95 }}
                            onClick={() => deleteCard(card.id)}
                            className="px-4 py-2 rounded-lg text-xs font-extrabold bg-red-600 text-white hover:bg-red-700 transition font-mono border-2 border-red-500"
                          >
                            DELETE
                          </motion.button>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  )
}

export default App
