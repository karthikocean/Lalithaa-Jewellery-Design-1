import Header from '../components/Header/Header';
import HeroBanner from '../components/HeroBanner/HeroBanner';
import AboutSection from '../components/AboutSection/AboutSection';
import CategorySection from '../components/Categories/CategorySection';
import Craftsmanship from '../components/Craftsmanship/Craftsmanship';
import DiamondStandard from '../components/DiamondStandard/DiamondStandard';
import Testimonials from '../components/Testimonials/Testimonials';
import Footer from '../components/Footer/Footer';

function Home() {
  return (
    <main className="page-home">
      <div className="hero-about-stage">
        <HeroBanner header={<Header />} />
        <AboutSection />
      </div>
      <CategorySection />
      <Craftsmanship />
      <DiamondStandard />
      <Testimonials />
      <Footer />
    </main>
  );
}

export default Home;
