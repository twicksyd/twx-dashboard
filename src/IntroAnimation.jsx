import { motion } from "framer-motion"

export default function IntroAnimation() {
  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8 }}
      className="fixed inset-0 bg-black flex items-center justify-center z-[9999] overflow-hidden"
    >
      {/* Red Energy Sweep */}
      <motion.div
        initial={{ x: "-100%" }}
        animate={{ x: "100%" }}
        exit={{ x: "-100%" }}
        transition={{ duration: 1 }}
        className="absolute inset-0 bg-gradient-to-r from-transparent via-red-600/50 to-transparent blur-3xl"
      />

      {/* Background Pulse */}
      <motion.div
        animate={{
          scale: [1, 1.3, 1],
          opacity: [0.2, 0.6, 0.2]
        }}
        transition={{ duration: 2, repeat: Infinity }}
        className="absolute w-[900px] h-[900px] bg-red-600/30 blur-[220px] rounded-full"
      />

      <div className="relative flex items-center gap-16">

        {/* GIF — LEFT IN / LEFT OUT */}
        <motion.img
          initial={{ opacity: 0, x: -200 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -200 }}
          transition={{ duration: 0.9 }}
          src="https://media1.tenor.com/m/QL_F_E0I8ygAAAAd/kobe-bryant.gif"
          alt="Kobe Bryant"
          className="w-80 md:w-[420px] rounded-lg shadow-[0_0_60px_rgba(255,0,0,0.9)]"
        />

        {/* TWX — RIGHT IN / RIGHT OUT */}
        <motion.div
          initial={{ opacity: 0, x: 200, scale: 0.8 }}
          animate={{ opacity: 1, x: 0, scale: 1 }}
          exit={{ opacity: 0, x: 200, scale: 0.8 }}
          transition={{ duration: 0.8, delay: 0.3 }}
          className="text-8xl font-black tracking-widest select-none"
          style={{
            color: "#ff0000",
            textShadow:
              "0 0 15px #ff0000, 0 0 35px #ff0000, 0 0 70px #ff0000"
          }}
        >
          TWX
        </motion.div>

      </div>
    </motion.div>
  )
}
