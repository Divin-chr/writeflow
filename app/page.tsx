import Navbar from "./components/Navbar"
import Hero from "./components/Hero"
import Features from "./components/Features"
import Pricing from "./components/Pricing"
import Testimonials from "./components/Testimonials"
import Footer from "./components/Footer"

export default function Home() {
  return (
    <main>
      <Navbar />
      <Hero />
      <hr className="border-gray-100" />
      <Features />
      <hr className="border-gray-100" />
      <Pricing />
      <hr className="border-gray-100" />
      <Testimonials />
      <Footer />
    </main>
  )
}