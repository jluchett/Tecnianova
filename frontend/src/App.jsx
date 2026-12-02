import { BrowserRouter, Routes, Route } from 'react-router-dom';

import Navbar from './components/layout/Navbar/Navbar.jsx';
import Footer from './components/layout/Footer/Footer.jsx';
import ScrollToTop from './components/layout/ScrollToTop/ScrollToTop.jsx';
import RouteAnalytics from './components/layout/RouteAnalytics.jsx';

import Home from './pages/Home/Home.jsx';
import Services from './pages/Services/Services.jsx';
import About from './pages/About/About.jsx';
import Contact from './pages/Contact/Contact.jsx';
import Booking from './pages/Booking/Booking.jsx';
import BookingResult from './pages/BookingResult/BookingResult.jsx';
import Admin from './pages/Admin/Admin.jsx';
import Privacy from './pages/Privacy/Privacy.jsx';
import Terms from './pages/Terms/Terms.jsx';

export default function App() {
  return (
    <BrowserRouter>
      <ScrollToTop />
      <RouteAnalytics />
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/services" element={<Services />} />
          <Route path="/about" element={<About />} />
          <Route path="/contact" element={<Contact />} />
          <Route path="/booking" element={<Booking />} />
          <Route path="/booking/result" element={<BookingResult />} />
          <Route path="/admin" element={<Admin />} />
          <Route path="/privacy" element={<Privacy />} />
          <Route path="/terms" element={<Terms />} />
          <Route path="*" element={<Home />} />
        </Routes>
      </main>
      <Footer />
    </BrowserRouter>
  );
}
