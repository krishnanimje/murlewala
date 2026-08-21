import React from 'react';
import { Star, ChevronRight } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { Link } from 'react-router-dom';
import heroImg from '../assets/hero.png';

const Home: React.FC = () => {
  const { cmsData } = useCMS();

  const reviews = [
    { id: 1, name: "Rahul S.", text: "Best Kaju Katli in Indore, hands down! The purity is unmatched.", rating: 5 },
    { id: 2, name: "Priya M.", text: "Their morning Poha Jalebi is my weekend ritual. Absolutely delicious.", rating: 5 },
    { id: 3, name: "Amit K.", text: "The Ratlami mixture is perfectly spiced. Highly recommend for any snack lover.", rating: 4 },
    { id: 4, name: "Sneha V.", text: "Ordered bulk sweets for Diwali. The packaging and taste were premium.", rating: 5 },
    { id: 5, name: "Vikram J.", text: "Late night Kadhai Doodh here is a lifesaver. Thick and flavorful.", rating: 5 },
    { id: 6, name: "Neha D.", text: "Authentic Malwa taste. Their Long Sev is a staple in my house now.", rating: 4 },
  ];

  return (
    <div className="w-full">
      {/* Hero Section */}
      <section className="relative h-[80vh] md:h-[90vh] flex items-center justify-center overflow-hidden">
        <div className="absolute inset-0 z-0 bg-black">
          <img 
            src={heroImg} 
            alt="Murliwala Sweets Background" 
            className="w-full h-full object-cover filter brightness-[0.4] opacity-80"
          />
        </div>
        
        <div className="relative z-10 text-center px-4 max-w-4xl mx-auto flex flex-col items-center">
          <h1 className="text-5xl md:text-7xl lg:text-8xl font-black text-offwhite font-cinzel mb-4 drop-shadow-lg leading-tight">
            {cmsData.heroTitle}
          </h1>
          <h2 className="text-amber text-lg md:text-2xl font-semibold tracking-[0.2em] uppercase mb-8">
            {cmsData.heroSubtitle}
          </h2>
          <p className="text-gray-300 text-lg md:text-xl max-w-2xl mx-auto font-light mb-10 leading-relaxed">
            Experience the royal taste of Malwa with our handcrafted sweets and authentic namkeen, 
            made with pure ghee and generations of love.
          </p>
          <Link to="/menu" className="group inline-flex items-center gap-3 bg-amber text-crimson px-8 py-4 rounded-full font-bold uppercase tracking-widest hover:bg-white transition-all duration-300 transform hover:scale-105 shadow-[0_0_20px_rgba(229,169,59,0.4)]">
            Explore Menu
            <ChevronRight size={20} className="group-hover:translate-x-1 transition-transform" />
          </Link>
        </div>
      </section>

      {/* Featured Menu Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-cinzel text-crimson mb-4">Our Menu</h2>
            <div className="h-1 w-24 bg-amber mx-auto rounded-full mb-8"></div>
          </div>
          <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
            {cmsData.menuItems.slice(0, 6).map((item) => (
              <div key={item.id} className="bg-offwhite rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 group">
                <div className="h-40 md:h-64 overflow-hidden relative">
                  <img 
                    src={item.imageUrl} 
                    alt={item.name} 
                    className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-700"
                  />
                  <div className="absolute top-2 right-2 md:top-4 md:right-4 bg-amber text-crimson font-bold px-2 py-1 md:px-4 md:py-1 rounded-full shadow-lg text-xs md:text-base">
                    ₹{item.price}
                  </div>
                </div>
                <div className="p-4 md:p-8">
                  <h3 className="text-lg md:text-2xl font-cinzel text-crimson mb-1 md:mb-3">{item.name}</h3>
                  <p className="text-gray-600 leading-relaxed line-clamp-2 text-xs md:text-base">
                    {item.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
          <div className="text-center mt-12">
            <Link to="/menu" className="inline-block bg-crimson text-white px-8 py-3 rounded-full font-bold uppercase tracking-widest hover:bg-red-800 transition-colors duration-300">
              View Full Menu
            </Link>
          </div>
        </div>
      </section>

      {/* Legacy Timeline Section */}
      <section className="py-20 md:py-32 bg-offwhite">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16 md:mb-24">
            <h2 className="text-4xl md:text-5xl font-cinzel text-crimson mb-4">Our Legacy</h2>
            <div className="h-1 w-24 bg-amber mx-auto rounded-full"></div>
            <p className="mt-6 text-gray-600 max-w-2xl mx-auto text-lg">
              Since 2016, we have been preserving the authentic culinary heritage of Indore, 
              bringing you the finest quality sweets and namkeen.
            </p>
          </div>

          <div className="relative">
            {/* Timeline Line */}
            <div className="hidden md:block absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-amber/30"></div>
            
            <div className="space-y-12 md:space-y-0">
              {/* Timeline Item 1 */}
              <div className="md:flex items-center justify-between w-full relative">
                <div className="md:w-5/12 text-center md:text-right mb-4 md:mb-0">
                  <h3 className="text-2xl font-cinzel text-crimson">The Beginning</h3>
                  <p className="text-amber font-bold text-xl mb-2">2016</p>
                  <p className="text-gray-600">Started as a small shop in Sukhliya, offering our signature Poha and Jalebi to the local community.</p>
                </div>
                <div className="hidden md:flex w-10 h-10 rounded-full bg-crimson text-amber border-4 border-offwhite items-center justify-center absolute left-1/2 transform -translate-x-1/2 z-10 shadow-lg">
                  <Star size={16} fill="currentColor" />
                </div>
                <div className="md:w-5/12"></div>
              </div>

              {/* Timeline Item 2 */}
              <div className="md:flex items-center justify-between w-full relative md:pt-16">
                <div className="md:w-5/12"></div>
                <div className="hidden md:flex w-10 h-10 rounded-full bg-amber text-crimson border-4 border-offwhite items-center justify-center absolute left-1/2 transform -translate-x-1/2 z-10 shadow-lg">
                  <Star size={16} fill="currentColor" />
                </div>
                <div className="md:w-5/12 text-center md:text-left mt-4 md:mt-0">
                  <h3 className="text-2xl font-cinzel text-crimson">Expanding Horizons</h3>
                  <p className="text-amber font-bold text-xl mb-2">2019</p>
                  <p className="text-gray-600">Introduced our premium line of Bengali sweets and Malwa authentic namkeen, gaining city-wide recognition.</p>
                </div>
              </div>

              {/* Timeline Item 3 */}
              <div className="md:flex items-center justify-between w-full relative md:pt-16">
                <div className="md:w-5/12 text-center md:text-right mb-4 md:mb-0">
                  <h3 className="text-2xl font-cinzel text-crimson">A Benchmark of Quality</h3>
                  <p className="text-amber font-bold text-xl mb-2">Today</p>
                  <p className="text-gray-600">Now a beloved landmark at Bapat Square, serving thousands of happy customers daily with unwavering quality.</p>
                </div>
                <div className="hidden md:flex w-10 h-10 rounded-full bg-crimson text-amber border-4 border-offwhite items-center justify-center absolute left-1/2 transform -translate-x-1/2 z-10 shadow-lg">
                  <Star size={16} fill="currentColor" />
                </div>
                <div className="md:w-5/12"></div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Testimonials Masonry */}
      <section className="py-20 md:py-32 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-4xl md:text-5xl font-cinzel text-crimson mb-4">Customer Love</h2>
            <div className="h-1 w-24 bg-amber mx-auto rounded-full"></div>
          </div>
          
          <div className="columns-1 md:columns-2 lg:columns-3 gap-6 space-y-6">
            {reviews.map((review) => (
              <div key={review.id} className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100 break-inside-avoid hover:shadow-md transition-shadow duration-300">
                <div className="flex gap-1 mb-4 text-amber">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={18} fill={i < review.rating ? "currentColor" : "none"} stroke={i < review.rating ? "none" : "currentColor"} className={i >= review.rating ? "text-gray-300" : ""} />
                  ))}
                </div>
                <p className="text-gray-700 italic mb-6 leading-relaxed">"{review.text}"</p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-amber/20 flex items-center justify-center text-crimson font-bold">
                    {review.name.charAt(0)}
                  </div>
                  <div>
                    <h4 className="font-bold text-gray-900">{review.name}</h4>
                    <p className="text-sm text-gray-500">Verified Customer</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
};

export default Home;
