import React, { useEffect } from 'react';
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Link,
  useLocation
} from "react-router-dom";
import Home from './components/Home';
import Header from './components/Header';
import Footer from './components/Footer';
import AboutUS from './components/AboutUs';
import Products from './components/Products';
import CSBH from './components/CSBH';
import FAQ from './components/FAQ';
import Contact from './components/Contact';
import ProductDetails from './components/ProductDetails';
import FloatingContact from './components/FloatingContact';
import Seo from './components/Seo';

// Start each new page at the top instead of keeping the old scroll position.
const ScrollToTop: React.FC = () => {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo(0, 0);
  }, [pathname]);
  return null;
};

const NotFound: React.FC = () => (
  <main className="min-h-[60vh] flex flex-col items-center justify-center gap-4 p-10 bg-gray-100">
    <Seo title="Không tìm thấy trang | Đại Lộc Phát" description="Trang bạn tìm không tồn tại." noindex />
    <h1 className="text-3xl font-bold">Không tìm thấy trang</h1>
    <Link to="/" className="text-blue-500 hover:underline">← Về trang chủ</Link>
  </main>
);

const App: React.FC = () => {
  return (
    <Router>
      <ScrollToTop />
      <div className="app">
        <Header />
        <FloatingContact />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/gioi-thieu" element={<AboutUS />} />
          <Route path="/san-pham" element={<Products />} />
          <Route path="/san-pham/:slug" element={<ProductDetails />} />
          {/* Old product links; the page moves them to /san-pham/<name>-<id>. */}
          <Route path="/chi-tiet/:id" element={<ProductDetails />} />
          <Route path="/csbh" element={<CSBH />} />
          <Route path="/faq" element={<FAQ />} />
          <Route path="/lien-he" element={<Contact />} />
          <Route path="*" element={<NotFound />} />
        </Routes>

        <Footer />
      </div>
    </Router>
  )
};

export default App;
