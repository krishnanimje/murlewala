import React, { useState } from 'react';
import { Send, MapPin, Phone, Mail } from 'lucide-react';
import { useCMS } from '../context/CMSContext';
import { z } from 'zod';

const orderSchema = z.object({
  name: z.string().min(2, "Name must be at least 2 characters"),
  phone: z.string().regex(/^\+?[\d\s-]{10,}$/, "Invalid phone number format"),
  location: z.string().min(5, "Please provide a complete delivery address/location"),
  orderType: z.string().min(1, "Order type is required"),
  itemName: z.string().min(1, "Item name is required"),
  quantityKg: z.number().min(1, "Quantity must be at least 1 kg"),
  details: z.string().min(10, "Please provide more details (at least 10 characters)")
});

const Orders: React.FC = () => {
  const { cmsData, addBulkOrder } = useCMS();
  const [formData, setFormData] = useState({ name: '', phone: '', location: '', orderType: 'Sweets', itemName: '', quantityKg: 0, details: '' });
  const [errors, setErrors] = useState<Record<string, string>>({});

  const filteredItems = cmsData.menuItems.filter(item => {
    if (formData.orderType === 'Sweets') return item.category === 'hot_sweets';
    if (formData.orderType === 'Namkeen') return item.category === 'snacks';
    if (formData.orderType === 'Evergreen') return item.category === 'evergreen';
    if (formData.orderType === 'Sandwiches') return item.category === 'sandwiches';
    return false;
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrors({});
    
    const parsedData = orderSchema.safeParse(formData);
    if (!parsedData.success) {
      const formattedErrors: Record<string, string> = {};
      parsedData.error.issues.forEach((err: z.ZodIssue) => {
        if (err.path[0]) formattedErrors[err.path[0].toString()] = err.message;
      });
      setErrors(formattedErrors);
      return;
    }

    try {
      await addBulkOrder(parsedData.data);
      alert('Thank you for your enquiry. Our corporate team will contact you shortly.');
      setFormData({ name: '', phone: '', location: '', orderType: 'Sweets', itemName: '', quantityKg: 0, details: '' });
    } catch (error) {
      alert('Failed to place order. Please try again.');
    }
  };

  return (
    <div className="bg-white min-h-screen">
      {/* Header */}
      <div className="bg-crimson text-offwhite py-24 px-4 text-center">
        <h1 className="text-4xl md:text-6xl font-cinzel mb-4">Place an Order</h1>
        <div className="h-1 w-24 bg-amber mx-auto rounded-full mb-6"></div>
        <p className="max-w-2xl mx-auto text-lg opacity-90 font-light">
          Order your favorite sweets and namkeen directly from us. 
          Perfect for daily cravings, festivals, and special occasions.
        </p>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
          
          {/* Enquiry Form */}
          <div className="bg-offwhite p-8 md:p-12 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-3xl font-cinzel text-crimson mb-8">Request a Quote</h2>
            <form onSubmit={handleSubmit} className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name</label>
                  <input type="text" value={formData.name} onChange={e => setFormData({...formData, name: e.target.value})} className={`w-full px-4 py-3 border ${errors.name ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white`} placeholder="John Doe" />
                  {errors.name && <p className="text-red-500 text-xs mt-1">{errors.name}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Phone Number</label>
                  <input type="tel" value={formData.phone} onChange={e => setFormData({...formData, phone: e.target.value})} className={`w-full px-4 py-3 border ${errors.phone ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white`} placeholder="+91" />
                  {errors.phone && <p className="text-red-500 text-xs mt-1">{errors.phone}</p>}
                </div>
              </div>
              
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Delivery Address / Location</label>
                <textarea rows={2} value={formData.location} onChange={e => setFormData({...formData, location: e.target.value})} className={`w-full px-4 py-3 border ${errors.location ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white resize-none`} placeholder="Complete address or location..."></textarea>
                {errors.location && <p className="text-red-500 text-xs mt-1">{errors.location}</p>}
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Order Type</label>
                  <select 
                    value={formData.orderType} 
                    onChange={e => setFormData({...formData, orderType: e.target.value, itemName: ''})}
                    className={`w-full px-4 py-3 border ${errors.orderType ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white text-gray-700`}
                  >
                    <option>Sweets</option>
                    <option>Namkeen</option>
                    <option>Evergreen</option>
                    <option>Sandwiches</option>
                    <option>Corporate Gifting</option>
                    <option>Wedding Favors</option>
                    <option>Festival Hampers (Diwali, etc.)</option>
                    <option>Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Item Name</label>
                  {filteredItems.length > 0 ? (
                    <select 
                      value={formData.itemName} 
                      onChange={e => setFormData({...formData, itemName: e.target.value})} 
                      className={`w-full px-4 py-3 border ${errors.itemName ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white`}
                    >
                      <option value="">Select an item...</option>
                      {filteredItems.map(item => (
                        <option key={item.id} value={item.name}>{item.name}</option>
                      ))}
                      <option value="Other">Other (Specify in Details)</option>
                    </select>
                  ) : (
                    <input 
                      type="text" 
                      value={formData.itemName} 
                      onChange={e => setFormData({...formData, itemName: e.target.value})} 
                      className={`w-full px-4 py-3 border ${errors.itemName ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white`} 
                      placeholder="e.g. Kaju Katli..." 
                    />
                  )}
                  {errors.itemName && <p className="text-red-500 text-xs mt-1">{errors.itemName}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Quantity (in kg)</label>
                  <input type="number" min="1" value={formData.quantityKg || ''} onChange={e => setFormData({...formData, quantityKg: Number(e.target.value)})} className={`w-full px-4 py-3 border ${errors.quantityKg ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white`} placeholder="e.g. 50" />
                  {errors.quantityKg && <p className="text-red-500 text-xs mt-1">{errors.quantityKg}</p>}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">Additional Details</label>
                <textarea rows={4} value={formData.details} onChange={e => setFormData({...formData, details: e.target.value})} className={`w-full px-4 py-3 border ${errors.details ? 'border-red-500' : 'border-gray-200'} rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none transition-all bg-white resize-none`} placeholder="Tell us about your requirements..."></textarea>
                {errors.details && <p className="text-red-500 text-xs mt-1">{errors.details}</p>}
              </div>

              <button type="submit" className="w-full flex justify-center items-center gap-2 bg-crimson text-amber py-4 rounded-lg font-bold uppercase tracking-widest hover:bg-red-950 transition-colors shadow-lg">
                Submit Enquiry
                <Send size={18} />
              </button>
            </form>
          </div>

          {/* Location and Map */}
          <div className="space-y-12">
            <div>
              <h2 className="text-3xl font-cinzel text-crimson mb-8">Visit Our Flagship Store</h2>
              <div className="space-y-6">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber/20 rounded-full text-crimson">
                    <MapPin size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-gray-900 mb-1">Location</h4>
                    <p className="text-gray-600">Bapat Square, Sukhliya<br/>Indore, Madhya Pradesh 452010</p>
                  </div>
                </div>
                
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber/20 rounded-full text-crimson">
                    <Phone size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-gray-900 mb-1">Call Us</h4>
                    <p className="text-gray-600">{cmsData.contactPhone}</p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber/20 rounded-full text-crimson">
                    <Mail size={24} />
                  </div>
                  <div>
                    <h4 className="font-bold text-xl text-gray-900 mb-1">Email</h4>
                    <p className="text-gray-600">{cmsData.contactEmail}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Google Maps */}
            <div className="w-full h-[300px] md:h-[400px] rounded-2xl overflow-hidden shadow-lg border border-amber/20">
              <iframe 
                src="https://maps.google.com/maps?q=Bapat%20Square,%20Sukhliya,%20Indore,%20Madhya%20Pradesh%20452010&t=&z=15&ie=UTF8&iwloc=&output=embed" 
                width="100%" 
                height="100%" 
                style={{ border: 0 }} 
                allowFullScreen={true} 
                loading="lazy" 
                referrerPolicy="no-referrer-when-downgrade"
                title="Store Location"
              ></iframe>
            </div>
          </div>

        </div>
      </div>
    </div>
  );
};

export default Orders;
