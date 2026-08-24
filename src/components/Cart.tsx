import React, { useEffect, useState } from 'react';
import { X, Trash2, Plus, Minus, ShoppingBag, Send } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useCMS } from '../context/CMSContext';

interface CartProps {
  isOpen: boolean;
  onClose: () => void;
}

const Cart: React.FC<CartProps> = ({ isOpen, onClose }) => {
  const { cartItems, removeFromCart, updateQuantity, totalPrice, totalItems, clearCart } = useCart();
  const { cmsData } = useCMS();
  const [isClosing, setIsClosing] = useState(false);

  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }
    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  const handleClose = () => {
    setIsClosing(true);
    setTimeout(() => {
      setIsClosing(false);
      onClose();
    }, 300); // match transition duration
  };

  const handleCheckout = () => {
    if (cartItems.length === 0) return;

    let message = `Hello Murliwala Sweets! I would like to place an order:\n\n`;
    cartItems.forEach((item, index) => {
      message += `${index + 1}. ${item.name} - ${item.quantity} x ₹${item.price} = ₹${item.quantity * item.price}\n`;
    });
    message += `\n*Total Amount: ₹${totalPrice}*\n\n`;
    message += `Please confirm my order.`;

    const whatsappUrl = `https://wa.me/${cmsData.contactPhone.replace(/\D/g, '')}?text=${encodeURIComponent(message)}`;
    window.open(whatsappUrl, '_blank');
    clearCart();
    handleClose();
  };

  if (!isOpen && !isClosing) return null;

  return (
    <div className="fixed inset-0 z-[60] flex justify-end">
      {/* Backdrop */}
      <div 
        className={`absolute inset-0 bg-black/50 backdrop-blur-sm transition-opacity duration-300 ${isClosing ? 'opacity-0' : 'opacity-100'}`}
        onClick={handleClose}
      />

      {/* Drawer */}
      <div 
        className={`relative w-full max-w-md bg-white h-full flex flex-col shadow-2xl transition-transform duration-300 transform ${isClosing ? 'translate-x-full' : 'translate-x-0'}`}
      >
        {/* Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 bg-offwhite">
          <div className="flex items-center gap-2">
            <ShoppingBag className="text-crimson" />
            <h2 className="text-xl font-cinzel font-bold text-crimson">Your Cart</h2>
            <span className="bg-amber text-crimson text-xs font-bold px-2 py-1 rounded-full">
              {totalItems} items
            </span>
          </div>
          <button onClick={handleClose} className="p-2 text-gray-500 hover:text-crimson transition-colors rounded-full hover:bg-gray-100">
            <X size={24} />
          </button>
        </div>

        {/* Cart Items */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-gray-400 space-y-4">
              <ShoppingBag size={64} className="opacity-20" />
              <p className="font-cinzel text-lg">Your cart is empty</p>
              <button onClick={handleClose} className="text-crimson hover:text-amber font-bold underline transition-colors">
                Continue Shopping
              </button>
            </div>
          ) : (
            cartItems.map((item) => (
              <div key={item.id} className="flex gap-4 bg-white p-3 rounded-xl border border-gray-100 shadow-sm">
                <div className="w-20 h-20 rounded-lg overflow-hidden flex-shrink-0">
                  <img src={item.imageUrl} alt={item.name} className="w-full h-full object-cover" />
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div className="flex justify-between items-start">
                    <h3 className="font-bold text-gray-900 leading-tight">{item.name}</h3>
                    <button 
                      onClick={() => removeFromCart(item.id)}
                      className="text-gray-400 hover:text-red-500 transition-colors p-1"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                  <div className="flex justify-between items-center mt-2">
                    <div className="font-bold text-crimson">₹{item.price}</div>
                    <div className="flex items-center gap-3 bg-offwhite rounded-full px-2 py-1 border border-gray-200">
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity - 1)}
                        className="text-gray-600 hover:text-crimson transition-colors"
                      >
                        <Minus size={16} />
                      </button>
                      <span className="font-bold text-sm w-4 text-center">{item.quantity}</span>
                      <button 
                        onClick={() => updateQuantity(item.id, item.quantity + 1)}
                        className="text-gray-600 hover:text-green-600 transition-colors"
                      >
                        <Plus size={16} />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && (
          <div className="border-t border-gray-100 p-4 bg-offwhite space-y-4">
            <div className="flex justify-between items-center text-lg">
              <span className="text-gray-600 font-medium">Subtotal</span>
              <span className="font-bold text-crimson text-2xl">₹{totalPrice}</span>
            </div>
            <p className="text-xs text-gray-500 text-center">
              Delivery charges and taxes will be calculated on WhatsApp.
            </p>
            <button 
              onClick={handleCheckout}
              className="w-full flex items-center justify-center gap-2 bg-[#25D366] text-white py-4 rounded-xl font-bold uppercase tracking-wider hover:bg-[#1ebe5d] transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-1"
            >
              <Send size={20} />
              Checkout via WhatsApp
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Cart;
