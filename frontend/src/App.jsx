import { Routes, Route } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import Navbar from '@components/layout/Navbar';
import Footer from '@components/layout/Footer';
import SilkBackground from '@components/animations/SilkBackground';
import Home from '@pages/Home';
import Explore from '@pages/Explore';
import ArtworkDetail from '@pages/ArtworkDetail';
import CreateArtwork from '@pages/CreateArtwork';
import ArtistProfile from '@pages/ArtistProfile';
import DAO from '@pages/DAO';
import GeoMap from '@pages/GeoMap';
import Marketplace from '@pages/Marketplace';

function App() {
  return (
    <div className="relative min-h-screen">
      {/* Animated Background */}
      <SilkBackground />
      
      {/* Tribal Pattern Overlay */}
      <div className="fixed inset-0 tribal-pattern pointer-events-none z-0" />
      
      {/* Main Content */}
      <div className="relative z-10">
        <Navbar />
        
        <AnimatePresence mode="wait">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/explore" element={<Explore />} />
            <Route path="/artwork/:id" element={<ArtworkDetail />} />
            <Route path="/create" element={<CreateArtwork />} />
            <Route path="/artist/:address" element={<ArtistProfile />} />
            <Route path="/dao" element={<DAO />} />
            <Route path="/map" element={<GeoMap />} />
            <Route path="/marketplace" element={<Marketplace />} />
          </Routes>
        </AnimatePresence>
        
        <Footer />
      </div>
    </div>
  );
}

export default App;
