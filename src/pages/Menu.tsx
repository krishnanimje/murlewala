import React, { useState } from 'react';
import { ShoppingBag, Check } from 'lucide-react';
import { useCMS, type MenuItem } from '../context/CMSContext';
import { useCart } from '../context/CartContext';

const Menu: React.FC = () => {
  const { cmsData } = useCMS();
  const { addToCart } = useCart();
  const [activeTab, setActiveTab] = useState<'snacks' | 'hot_sweets' | 'evergreen' | 'sandwiches'>('snacks');
  const [addedItemId, setAddedItemId] = useState<string | null>(null);

  const handleAddToCart = (item: MenuItem) => {
    addToCart({ ...item, quantity: 1 });
    setAddedItemId(item.id);
    setTimeout(() => setAddedItemId(null), 1000);
  };

  const tabs = [
    { id: 'snacks', label: 'Snacks & Breakfast' },
    { id: 'hot_sweets', label: 'Hot Sweets' },
    { id: 'evergreen', label: 'Evergreen & Beverages' },
    { id: 'sandwiches', label: 'Sandwich Corner' }
  ];

  const filteredItems = cmsData.menuItems.filter(item => item.category === activeTab);

  return (
    <div className="bg-offwhite min-h-screen py-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="text-center mb-16">
          <h1 className="text-4xl md:text-6xl font-cinzel text-crimson mb-4">Our Menu</h1>
          <div className="h-1 w-24 bg-amber mx-auto rounded-full mb-8"></div>
          <p className="text-gray-600 max-w-2xl mx-auto text-lg">
            Discover the rich flavors of Indore. Prices are updated live.
          </p>
        </div>

        {/* Category Tabs */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-4 mb-16">
          {tabs.map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-6 py-3 rounded-full font-bold uppercase tracking-wider text-sm transition-all duration-300 ${
                activeTab === tab.id 
                  ? 'bg-crimson text-amber shadow-lg scale-105' 
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Menu Items Grid */}
        <div className="grid grid-cols-2 lg:grid-cols-3 gap-3 md:gap-8">
          {filteredItems.map((item: MenuItem) => (
            <div key={item.id} className="bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-xl transition-shadow duration-300 group">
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
              <div className="p-4 md:p-6 flex flex-col justify-between h-[140px] md:h-[180px]">
                <div>
                  <h3 className="text-lg md:text-2xl font-cinzel text-crimson mb-1 md:mb-2">{item.name}</h3>
                  <p className="text-gray-600 leading-relaxed line-clamp-2 text-xs md:text-sm">
                    {item.description}
                  </p>
                </div>
                <button
                  onClick={() => handleAddToCart(item)}
                  className={`mt-4 flex items-center justify-center gap-2 w-full py-2 md:py-3 rounded-lg font-bold uppercase tracking-wider text-xs md:text-sm transition-all duration-300 ${
                    addedItemId === item.id
                      ? 'bg-green-500 text-white shadow-lg scale-105'
                      : 'bg-amber text-crimson hover:bg-yellow-400'
                  }`}
                >
                  {addedItemId === item.id ? (
                    <>
                      <Check size={16} />
                      Added to Cart
                    </>
                  ) : (
                    <>
                      <ShoppingBag size={16} />
                      Add to Cart
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
          {filteredItems.length === 0 && (
            <div className="col-span-full text-center py-20 text-gray-500">
              No items found in this category currently.
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Menu;
