import React, { useState } from 'react';
import { useCMS, type MenuItem } from '../context/CMSContext';
import { useNavigate } from 'react-router-dom';
import { supabase } from '../supabaseClient';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer,
  BarChart, Bar, PieChart, Pie, Cell
} from 'recharts';
import { Settings, BarChart3, Edit3, LogOut, Check, Package } from 'lucide-react';
import { z } from 'zod';

const menuItemSchema = z.object({
  name: z.string().min(2, "Dish name must be at least 2 characters"),
  category: z.enum(['snacks', 'hot_sweets', 'evergreen', 'sandwiches']),
  price: z.number().min(1, "Price must be at least 1"),
  description: z.string().min(5, "Description must be at least 5 characters"),
  imageUrl: z.string().min(1, "Image is required")
});

const AdminDashboard: React.FC = () => {
  const { cmsData, updateCMSData, updateMenuItem, addMenuItem, removeMenuItem } = useCMS();
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState<'analytics' | 'cms' | 'orders'>('analytics');
  
  // CMS State
  const [heroTitle, setHeroTitle] = useState(cmsData.heroTitle);
  const [heroSubtitle, setHeroSubtitle] = useState(cmsData.heroSubtitle);
  const [heroImage, setHeroImage] = useState(cmsData.heroImage);
  const [editingItem, setEditingItem] = useState<string | null>(null);
  const [editForm, setEditForm] = useState<Partial<MenuItem>>({});
  const [formErrors, setFormErrors] = useState<Record<string, string>>({});
  const [saveMessage, setSaveMessage] = useState('');

  const [dailyVisitors, setDailyVisitors] = useState(cmsData.analytics.dailyVisitors);
  const [weeklyVisitors, setWeeklyVisitors] = useState(cmsData.analytics.weeklyVisitors);
  const [topItems, setTopItems] = useState(cmsData.analytics.topItems);

  // Analytics Mock Data
  const trafficData = [
    { name: 'Mon', visitors: 240 },
    { name: 'Tue', visitors: 139 },
    { name: 'Wed', visitors: 980 },
    { name: 'Thu', visitors: 390 },
    { name: 'Fri', visitors: 480 },
    { name: 'Sat', visitors: 380 },
    { name: 'Sun', visitors: 430 },
  ];

  const peakHoursData = [
    { time: '6AM', value: 300 }, // Poha time
    { time: '10AM', value: 150 },
    { time: '2PM', value: 80 },
    { time: '6PM', value: 400 }, // Snacks
    { time: '10PM', value: 200 },
    { time: '12AM', value: 350 }, // Kadhai Doodh
  ];

  const PIE_COLORS = ['#3D0C11', '#E5A93B', '#8C212B', '#FDE68A'];

  const handleSaveHero = () => {
    updateCMSData({ heroTitle, heroSubtitle, heroImage });
    setSaveMessage('Hero section updated successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleSaveAnalytics = () => {
    updateCMSData({ 
      analytics: {
        dailyVisitors,
        weeklyVisitors,
        topItems
      }
    });
    setSaveMessage('Analytics data updated successfully!');
    setTimeout(() => setSaveMessage(''), 3000);
  };

  const handleTopItemChange = (index: number, field: 'name' | 'views', value: string | number) => {
    const newItems = [...topItems];
    newItems[index] = { ...newItems[index], [field]: value };
    setTopItems(newItems);
  };

  const handleAddTopItem = () => {
    setTopItems([...topItems, { name: '', views: 0 }]);
  };

  const handleRemoveTopItem = (index: number) => {
    setTopItems(topItems.filter((_, i) => i !== index));
  };

  const ALLOWED_MIME_TYPES = ['image/jpeg', 'image/png', 'image/webp'];
  
  const validateFile = (file: File) => {
    if (!ALLOWED_MIME_TYPES.includes(file.type)) {
      alert("Invalid file type! Only JPG, PNG, and WebP are allowed.");
      return false;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("Image is too large! Please select an image under 2MB for local storage.");
      return false;
    }
    return true;
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>, setUrl: (url: string) => void) => {
    const file = e.target.files?.[0];
    if (file && validateFile(file)) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>, setUrl: (url: string) => void) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file && validateFile(file)) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setUrl(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleEditClick = (item: MenuItem) => {
    setFormErrors({});
    setEditingItem(item.id);
    setEditForm(item);
  };

  const handleSaveItem = () => {
    setFormErrors({});
    const parsedData = menuItemSchema.safeParse(editForm);
    
    if (!parsedData.success) {
      const errors: Record<string, string> = {};
      parsedData.error.issues.forEach((err: z.ZodIssue) => {
        if (err.path[0]) errors[err.path[0].toString()] = err.message;
      });
      setFormErrors(errors);
      return;
    }

    if (editingItem === 'new') {
      addMenuItem(parsedData.data as Omit<MenuItem, 'id'>);
      setEditingItem(null);
      setSaveMessage('New dish added successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    } else if (editingItem) {
      updateMenuItem(editingItem, { ...parsedData.data, id: editingItem } as MenuItem);
      setEditingItem(null);
      setSaveMessage('Menu item updated successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
    }
  };

  const handleExit = async () => {
    await supabase.auth.signOut();
    navigate('/');
  };

  return (
    <div className="bg-gray-50 min-h-screen py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        
        {/* Header */}
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-10">
          <div>
            <h1 className="text-4xl font-cinzel text-crimson mb-2">Owner Workspace</h1>
            <p className="text-gray-500">Manage your digital storefront and analytics.</p>
          </div>
          
          <div className="mt-4 md:mt-0 flex gap-4">
            <button 
              onClick={() => setActiveTab('analytics')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'analytics' ? 'bg-crimson text-white' : 'bg-white text-gray-600 border'}`}
            >
              <BarChart3 size={18} /> Analytics
            </button>
            <button 
              onClick={() => setActiveTab('cms')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'cms' ? 'bg-amber text-crimson' : 'bg-white text-gray-600 border'}`}
            >
              <Edit3 size={18} /> CMS
            </button>
            <button 
              onClick={() => setActiveTab('orders')}
              className={`flex items-center gap-2 px-6 py-2 rounded-lg font-bold transition-colors ${activeTab === 'orders' ? 'bg-amber text-crimson' : 'bg-white text-gray-600 border'}`}
            >
              <Package size={18} /> Orders
            </button>
            <button onClick={handleExit} className="flex items-center gap-2 px-6 py-2 rounded-lg font-bold text-gray-600 bg-white border hover:bg-gray-100">
              <LogOut size={18} /> Exit
            </button>
          </div>
        </div>

        {saveMessage && (
          <div className="mb-6 p-4 bg-green-100 text-green-800 rounded-lg flex items-center gap-2 border border-green-200">
            <Check size={20} /> {saveMessage}
          </div>
        )}

        {/* Analytics Tab */}
        {activeTab === 'analytics' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500 mb-1 font-semibold uppercase tracking-wider">Daily Visitors</p>
                <p className="text-3xl font-bold text-crimson">{cmsData.analytics.dailyVisitors}</p>
                <p className="text-xs text-green-600 mt-2">↑ 12% vs yesterday</p>
              </div>
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <p className="text-sm text-gray-500 mb-1 font-semibold uppercase tracking-wider">Weekly Visitors</p>
                <p className="text-3xl font-bold text-amber">{cmsData.analytics.weeklyVisitors}</p>
                <p className="text-xs text-green-600 mt-2">↑ 5% vs last week</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
              {/* Traffic Chart */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-6 font-cinzel">Web Traffic (This Week)</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={trafficData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Line type="monotone" dataKey="visitors" stroke="#3D0C11" strokeWidth={3} dot={{r: 4}} activeDot={{r: 8}} />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Peak Hours Chart */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100">
                <h3 className="text-lg font-bold text-gray-800 mb-6 font-cinzel">Peak Engagement Hours</h3>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={peakHoursData}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} />
                      <XAxis dataKey="time" axisLine={false} tickLine={false} />
                      <YAxis axisLine={false} tickLine={false} />
                      <Tooltip />
                      <Bar dataKey="value" fill="#E5A93B" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>

              {/* Top Items Pie Chart */}
              <div className="bg-white p-6 rounded-xl shadow-sm border border-gray-100 lg:col-span-2">
                <h3 className="text-lg font-bold text-gray-800 mb-6 font-cinzel">Top Viewed Items (Engagement)</h3>
                <div className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={cmsData.analytics.topItems}
                        cx="50%"
                        cy="50%"
                        innerRadius={80}
                        outerRadius={120}
                        paddingAngle={5}
                        dataKey="views"
                        label={({name, percent}) => `${name} ${((percent || 0) * 100).toFixed(0)}%`}
                      >
                        {cmsData.analytics.topItems.map((_entry, index) => (
                          <Cell key={`cell-${index}`} fill={PIE_COLORS[index % PIE_COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* CMS Tab */}
        {activeTab === 'cms' && (
          <div className="space-y-8">
            
            {/* Global Settings */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-6">
                <Settings className="text-crimson" />
                <h2 className="text-2xl font-cinzel text-crimson">Homepage Configuration</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Hero Title</label>
                  <input 
                    type="text" 
                    value={heroTitle}
                    onChange={(e) => setHeroTitle(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Hero Subtitle (Festival Offer etc.)</label>
                  <input 
                    type="text" 
                    value={heroSubtitle}
                    onChange={(e) => setHeroSubtitle(e.target.value)}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none bg-gray-50"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Hero Image (URL or Drop File)</label>
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, setHeroImage)}
                    className="flex flex-col md:flex-row gap-4 items-center border-2 border-dashed border-gray-300 rounded-lg p-4 bg-gray-50"
                  >
                    <input 
                      type="text" 
                      value={heroImage}
                      onChange={(e) => setHeroImage(e.target.value)}
                      placeholder="Paste Image URL here..."
                      className="flex-1 w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber outline-none"
                    />
                    <span className="text-gray-400 font-bold">OR</span>
                    <label className="cursor-pointer bg-amber text-crimson px-4 py-3 rounded-lg font-bold hover:bg-yellow-500 transition-colors shrink-0">
                      Upload File
                      <input type="file" accept="image/*" className="hidden" onChange={(e) => handleImageUpload(e, setHeroImage)} />
                    </label>
                  </div>
                  {heroImage && <img src={heroImage} alt="Hero Preview" className="mt-4 h-32 w-full object-cover rounded-lg border border-gray-200 shadow-sm" />}
                </div>
              </div>
              <button onClick={handleSaveHero} className="bg-crimson text-white px-6 py-3 rounded-lg font-bold hover:bg-red-900 transition-colors">
                Save Global Changes
              </button>
            </div>

            {/* Analytics Configuration */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-6">
                <BarChart3 className="text-crimson" />
                <h2 className="text-2xl font-cinzel text-crimson">Analytics & Engagement</h2>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Daily Visitors (Mock)</label>
                  <input 
                    type="number" 
                    value={dailyVisitors}
                    onChange={(e) => setDailyVisitors(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Weekly Visitors (Mock)</label>
                  <input 
                    type="number" 
                    value={weeklyVisitors}
                    onChange={(e) => setWeeklyVisitors(Number(e.target.value))}
                    className="w-full px-4 py-3 border border-gray-200 rounded-lg focus:ring-2 focus:ring-amber focus:border-amber outline-none bg-gray-50"
                  />
                </div>
              </div>

              <h3 className="text-lg font-bold text-gray-800 mb-4 font-cinzel">Top Viewed Items (Engagement)</h3>
              <div className="space-y-4 mb-6">
                {topItems.map((item, index) => (
                  <div key={index} className="flex gap-4 items-center">
                    <div className="flex-1">
                      <input
                        type="text"
                        value={item.name}
                        onChange={(e) => handleTopItemChange(index, 'name', e.target.value)}
                        placeholder="Item Name (e.g. Kaju Katli)"
                        className="w-full px-4 py-2 border border-gray-200 rounded focus:ring-2 focus:ring-amber outline-none bg-gray-50"
                      />
                    </div>
                    <div className="w-32">
                      <input
                        type="number"
                        value={item.views}
                        onChange={(e) => handleTopItemChange(index, 'views', Number(e.target.value))}
                        placeholder="Views"
                        className="w-full px-4 py-2 border border-gray-200 rounded focus:ring-2 focus:ring-amber outline-none bg-gray-50"
                      />
                    </div>
                    <button onClick={() => handleRemoveTopItem(index)} className="text-red-500 hover:text-red-700 font-bold px-2 py-1 bg-red-50 rounded">✕</button>
                  </div>
                ))}
                <button onClick={handleAddTopItem} className="text-amber font-bold text-sm hover:text-yellow-600 px-2 py-1 bg-amber/10 rounded">+ Add Item</button>
              </div>
              
              <button onClick={handleSaveAnalytics} className="bg-crimson text-white px-6 py-3 rounded-lg font-bold hover:bg-red-900 transition-colors">
                Save Analytics Data
              </button>
            </div>

            {/* Menu Items Manager */}
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <div className="flex justify-between items-center mb-6">
                <h2 className="text-2xl font-cinzel text-crimson">Live Menu Pricing & Details</h2>
                <button 
                  onClick={() => {
                    setEditingItem('new');
                    setFormErrors({});
                    setEditForm({ name: '', price: 0, description: '', category: 'snacks', imageUrl: '' });
                  }}
                  className="bg-amber text-crimson px-4 py-2 rounded font-bold hover:bg-yellow-500 transition-colors"
                >
                  + Add New Dish
                </button>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b-2 border-gray-100">
                      <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Item</th>
                      <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Category</th>
                      <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Price (₹)</th>
                      <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase text-right">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {cmsData.menuItems.map(item => (
                      <tr key={item.id} className="border-b border-gray-50 hover:bg-gray-50">
                        <td className="py-4 px-4">
                          <div className="flex items-center gap-4">
                            <img src={item.imageUrl} alt={item.name} className="w-12 h-12 rounded object-cover" />
                            <div>
                              <p className="font-bold text-gray-800">{item.name}</p>
                              <p className="text-sm text-gray-500 truncate max-w-xs">{item.description}</p>
                            </div>
                          </div>
                        </td>
                        <td className="py-4 px-4">
                          <span className="px-3 py-1 bg-amber/20 text-amber-900 rounded-full text-xs font-bold uppercase">
                            {item.category.replace('_', ' ')}
                          </span>
                        </td>
                        <td className="py-4 px-4 font-bold text-gray-800">₹{item.price}</td>
                        <td className="py-4 px-4 text-right">
                          <button 
                            onClick={() => handleEditClick(item)}
                            className="text-amber hover:text-crimson font-semibold"
                          >
                            Edit
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>

          </div>
        )}

        {/* Orders Tab */}
        {activeTab === 'orders' && (
          <div className="space-y-8">
            <div className="bg-white p-8 rounded-xl shadow-sm border border-gray-100">
              <div className="flex items-center gap-2 mb-6">
                <Package className="text-crimson" />
                <h2 className="text-2xl font-cinzel text-crimson">Incoming Orders</h2>
              </div>
              {cmsData.bulkOrders.length === 0 ? (
                <p className="text-gray-500">No orders received yet.</p>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="border-b-2 border-gray-100">
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Date</th>
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Customer Name</th>
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Phone</th>
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Location</th>
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Item Ordered</th>
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Quantity (kg)</th>
                        <th className="py-4 px-4 text-sm font-semibold text-gray-500 uppercase">Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cmsData.bulkOrders.map(order => (
                        <tr key={order.id} className="border-b border-gray-50 hover:bg-gray-50">
                          <td className="py-4 px-4 text-sm text-gray-600 whitespace-nowrap">{order.date}</td>
                          <td className="py-4 px-4 font-bold text-gray-800">{order.name}</td>
                          <td className="py-4 px-4 text-gray-600 whitespace-nowrap">{order.phone}</td>
                          <td className="py-4 px-4 text-gray-600 max-w-[150px] truncate" title={order.location}>{order.location || 'N/A'}</td>
                          <td className="py-4 px-4 font-bold text-crimson">
                            {order.orderType && <span className="block text-xs text-gray-500 uppercase">{order.orderType}</span>}
                            {order.itemName || 'N/A'}
                          </td>
                          <td className="py-4 px-4 font-bold text-amber-600 whitespace-nowrap">{order.quantityKg} kg</td>
                          <td className="py-4 px-4 text-sm text-gray-500 max-w-xs">{order.details}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Edit/Add Menu Item Modal */}
        {editingItem && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
            <div className="bg-white rounded-xl shadow-2xl p-8 max-w-lg w-full max-h-[90vh] overflow-y-auto">
              <h2 className="text-2xl font-cinzel text-crimson mb-6">
                {editingItem === 'new' ? 'Add New Dish' : `Edit ${editForm.name}`}
              </h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Dish Name</label>
                  <input 
                    type="text" 
                    value={editForm.name || ''}
                    onChange={(e) => setEditForm({...editForm, name: e.target.value})}
                    className={`w-full px-4 py-2 border ${formErrors.name ? 'border-red-500' : 'border-gray-200'} rounded focus:ring-2 focus:ring-amber outline-none`}
                  />
                  {formErrors.name && <p className="text-red-500 text-xs mt-1">{formErrors.name}</p>}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Category</label>
                    <select 
                      value={editForm.category || 'snacks'}
                      onChange={(e) => setEditForm({...editForm, category: e.target.value as any})}
                      className={`w-full px-4 py-2 border ${formErrors.category ? 'border-red-500' : 'border-gray-200'} rounded focus:ring-2 focus:ring-amber outline-none bg-white`}
                    >
                      <option value="snacks">Snacks & Breakfast</option>
                      <option value="hot_sweets">Hot Sweets</option>
                      <option value="evergreen">Evergreen & Beverages</option>
                      <option value="sandwiches">Sandwich Corner</option>
                    </select>
                    {formErrors.category && <p className="text-red-500 text-xs mt-1">{formErrors.category}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-1">Price (₹)</label>
                    <input 
                      type="number" 
                      value={editForm.price || 0}
                      onChange={(e) => setEditForm({...editForm, price: Number(e.target.value)})}
                      className={`w-full px-4 py-2 border ${formErrors.price ? 'border-red-500' : 'border-gray-200'} rounded focus:ring-2 focus:ring-amber outline-none`}
                    />
                    {formErrors.price && <p className="text-red-500 text-xs mt-1">{formErrors.price}</p>}
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Description</label>
                  <textarea 
                    rows={3}
                    value={editForm.description || ''}
                    onChange={(e) => setEditForm({...editForm, description: e.target.value})}
                    className={`w-full px-4 py-2 border ${formErrors.description ? 'border-red-500' : 'border-gray-200'} rounded focus:ring-2 focus:ring-amber outline-none resize-none`}
                  />
                  {formErrors.description && <p className="text-red-500 text-xs mt-1">{formErrors.description}</p>}
                </div>
                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-1">Image (URL or Drop File)</label>
                  <div 
                    onDragOver={(e) => e.preventDefault()}
                    onDrop={(e) => handleDrop(e, (url) => setEditForm({...editForm, imageUrl: url}))}
                    className="flex flex-col sm:flex-row gap-3 items-center border-2 border-dashed border-gray-300 rounded-lg p-3 bg-gray-50"
                  >
                    <input 
                      type="text" 
                      value={editForm.imageUrl || ''}
                      onChange={(e) => setEditForm({...editForm, imageUrl: e.target.value})}
                      placeholder="Image URL..."
                      className={`flex-1 w-full px-3 py-2 border ${formErrors.imageUrl ? 'border-red-500' : 'border-gray-200'} rounded focus:ring-2 focus:ring-amber outline-none`}
                    />
                    <span className="text-gray-400 text-sm font-bold">OR</span>
                    <label className="cursor-pointer bg-gray-200 text-gray-700 px-3 py-2 rounded font-bold hover:bg-gray-300 transition-colors text-sm shrink-0">
                      Upload
                      <input type="file" accept="image/jpeg, image/png, image/webp" className="hidden" onChange={(e) => handleImageUpload(e, (url) => setEditForm({...editForm, imageUrl: url}))} />
                    </label>
                  </div>
                  {formErrors.imageUrl && <p className="text-red-500 text-xs mt-1">{formErrors.imageUrl}</p>}
                  {editForm.imageUrl && <img src={editForm.imageUrl} alt="Preview" className="mt-2 h-20 w-20 object-cover rounded shadow-sm border border-gray-200" />}
                </div>
              </div>
              <div className="flex gap-4 mt-8">
                <button 
                  onClick={handleSaveItem}
                  className="flex-1 bg-crimson text-white py-3 rounded font-bold hover:bg-red-900 transition-colors"
                >
                  Save Dish
                </button>
                {editingItem !== 'new' && (
                  <button 
                    onClick={() => {
                      if (window.confirm('Are you sure you want to delete this dish?')) {
                        removeMenuItem(editingItem);
                        setEditingItem(null);
                        setSaveMessage('Dish deleted successfully!');
                        setTimeout(() => setSaveMessage(''), 3000);
                      }
                    }}
                    className="flex-1 bg-red-100 text-red-700 py-3 rounded font-bold hover:bg-red-200 transition-colors"
                  >
                    Delete
                  </button>
                )}
                <button 
                  onClick={() => setEditingItem(null)}
                  className="flex-1 bg-gray-100 text-gray-700 py-3 rounded font-bold hover:bg-gray-200 transition-colors"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
};

export default AdminDashboard;
