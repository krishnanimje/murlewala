import React, { createContext, useContext, useState, useEffect } from 'react';
import { supabase } from '../supabaseClient';

export interface MenuItem {
  id: string;
  name: string;
  description: string;
  price: number;
  category: 'snacks' | 'hot_sweets' | 'evergreen' | 'sandwiches';
  imageUrl: string;
}

export interface BulkOrder {
  id: string;
  name: string;
  phone: string;
  location: string;
  orderType?: string;
  itemName?: string;
  quantityKg: number;
  details: string;
  date: string;
}

export interface CMSData {
  heroTitle: string;
  heroSubtitle: string;
  heroImage: string;
  contactEmail: string;
  contactPhone: string;
  menuItems: MenuItem[];
  bulkOrders: BulkOrder[];
  analytics: {
    dailyVisitors: number;
    weeklyVisitors: number;
    topItems: { name: string; views: number }[];
  }
}

const defaultCMSData: CMSData = {
  heroTitle: "MURLIWALA",
  heroSubtitle: "SWEETS & NAMKEEN",
  heroImage: "https://images.unsplash.com/photo-1558961363-fa8fdf82db35?q=80&w=2000&auto=format&fit=crop",
  contactEmail: "enquiry@murliwala.com",
  contactPhone: "+91 98765 43210",
  menuItems: [],
  bulkOrders: [],
  analytics: {
    dailyVisitors: 342,
    weeklyVisitors: 2150,
    topItems: [
      { name: 'Kesariya Jalebi', views: 890 },
      { name: 'Shahi Poha', views: 650 },
      { name: 'Bombay Kaccha Sandwich', views: 520 },
      { name: 'Lassi', views: 410 },
    ]
  }
};

interface CMSContextType {
  cmsData: CMSData;
  isLoading: boolean;
  updateCMSData: (newData: Partial<CMSData>) => Promise<void>;
  updateMenuItem: (id: string, updatedItem: MenuItem) => Promise<void>;
  addMenuItem: (newItem: Omit<MenuItem, 'id'>) => Promise<void>;
  removeMenuItem: (id: string) => Promise<void>;
  addBulkOrder: (order: Omit<BulkOrder, 'id' | 'date'>) => Promise<void>;
}

const CMSContext = createContext<CMSContextType | undefined>(undefined);

export const CMSProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cmsData, setCmsData] = useState<CMSData>(defaultCMSData);
  const [isLoading, setIsLoading] = useState(true);

  // Fetch initial data
  useEffect(() => {
    const fetchData = async () => {
      try {
        const [settingsRes, menuRes, ordersRes] = await Promise.all([
          supabase.from('settings').select('*').eq('id', 1).single(),
          supabase.from('menu_items').select('*').order('created_at', { ascending: true }),
          supabase.from('orders').select('*').order('created_at', { ascending: false })
        ]);

        let newCmsData = { ...defaultCMSData };

        if (settingsRes.data) {
          newCmsData = {
            ...newCmsData,
            heroTitle: settingsRes.data.hero_title || newCmsData.heroTitle,
            heroSubtitle: settingsRes.data.hero_subtitle || newCmsData.heroSubtitle,
            heroImage: settingsRes.data.hero_image || newCmsData.heroImage,
            contactEmail: settingsRes.data.contact_email || newCmsData.contactEmail,
            contactPhone: settingsRes.data.contact_phone || newCmsData.contactPhone,
          };
        }

        if (menuRes.data && menuRes.data.length > 0) {
          newCmsData.menuItems = menuRes.data.map((item: any) => ({
            id: item.id,
            name: item.name,
            description: item.description,
            price: item.price,
            category: item.category,
            imageUrl: item.image_url
          }));
        } else {
          // Auto-migrate old localStorage data if Supabase is empty
          const localStr = localStorage.getItem('murliwala_cms_v2');
          if (localStr) {
            try {
              const localData = JSON.parse(localStr);
              if (localData && localData.menuItems && localData.menuItems.length > 0) {
                console.log("Migrating old menu items to Supabase...");
                // Insert items into Supabase
                const insertPromises = localData.menuItems.map((item: any) => 
                  supabase.from('menu_items').insert({
                    name: item.name,
                    description: item.description,
                    price: item.price,
                    category: item.category,
                    image_url: item.imageUrl
                  })
                );
                await Promise.all(insertPromises);
                
                // Refetch after migration
                const newMenuRes = await supabase.from('menu_items').select('*').order('created_at', { ascending: true });
                if (newMenuRes.data) {
                  newCmsData.menuItems = newMenuRes.data.map((item: any) => ({
                    id: item.id,
                    name: item.name,
                    description: item.description,
                    price: item.price,
                    category: item.category,
                    imageUrl: item.image_url
                  }));
                }
              }
            } catch (e) {
              console.error("Migration failed:", e);
            }
          }
        }

        if (ordersRes.data) {
          newCmsData.bulkOrders = ordersRes.data.map((order: any) => ({
            id: order.id,
            name: order.name,
            phone: order.phone,
            location: order.location || '',
            orderType: order.order_type,
            itemName: order.item_name,
            quantityKg: order.quantity_kg,
            details: order.details,
            date: new Date(order.created_at).toLocaleDateString()
          }));
        }

        setCmsData(newCmsData);
      } catch (error) {
        console.error("Error fetching data from Supabase:", error);
      } finally {
        setIsLoading(false);
      }
    };

    fetchData();
  }, []);

  const updateCMSData = async (newData: Partial<CMSData>) => {
    setCmsData(prev => ({ ...prev, ...newData }));
    try {
      const updatePayload: any = {};
      if (newData.heroTitle !== undefined) updatePayload.hero_title = newData.heroTitle;
      if (newData.heroSubtitle !== undefined) updatePayload.hero_subtitle = newData.heroSubtitle;
      if (newData.heroImage !== undefined) updatePayload.hero_image = newData.heroImage;
      if (newData.contactEmail !== undefined) updatePayload.contact_email = newData.contactEmail;
      if (newData.contactPhone !== undefined) updatePayload.contact_phone = newData.contactPhone;

      if (Object.keys(updatePayload).length > 0) {
        await supabase.from('settings').update(updatePayload).eq('id', 1);
      }
    } catch (error) {
      console.error("Error updating settings:", error);
    }
  };

  const updateMenuItem = async (id: string, updatedItem: MenuItem) => {
    setCmsData(prev => ({
      ...prev,
      menuItems: prev.menuItems.map(item => item.id === id ? updatedItem : item)
    }));

    try {
      await supabase.from('menu_items').update({
        name: updatedItem.name,
        description: updatedItem.description,
        price: updatedItem.price,
        category: updatedItem.category,
        image_url: updatedItem.imageUrl
      }).eq('id', id);
    } catch (error) {
      console.error("Error updating menu item:", error);
    }
  };

  const addMenuItem = async (newItem: Omit<MenuItem, 'id'>) => {
    try {
      const { data, error } = await supabase.from('menu_items').insert({
        name: newItem.name,
        description: newItem.description,
        price: newItem.price,
        category: newItem.category,
        image_url: newItem.imageUrl
      }).select().single();

      if (error) throw error;

      if (data) {
        const addedItem: MenuItem = {
          id: data.id,
          name: data.name,
          description: data.description,
          price: data.price,
          category: data.category as any,
          imageUrl: data.image_url
        };
        setCmsData(prev => ({
          ...prev,
          menuItems: [...prev.menuItems, addedItem]
        }));
      }
    } catch (error) {
      console.error("Error adding menu item:", error);
      throw error;
    }
  };

  const removeMenuItem = async (id: string) => {
    setCmsData(prev => ({
      ...prev,
      menuItems: prev.menuItems.filter(item => item.id !== id)
    }));

    try {
      await supabase.from('menu_items').delete().eq('id', id);
    } catch (error) {
      console.error("Error removing menu item:", error);
    }
  };

  const addBulkOrder = async (order: Omit<BulkOrder, 'id' | 'date'>) => {
    try {
      const { data, error } = await supabase.from('orders').insert({
        name: order.name,
        phone: order.phone,
        location: order.location,
        order_type: order.orderType,
        item_name: order.itemName,
        quantity_kg: order.quantityKg,
        details: order.details
      }).select().single();
      
      if (error) throw error;

      if (data) {
        const newOrder: BulkOrder = {
          id: data.id,
          name: data.name,
          phone: data.phone,
          location: data.location || '',
          orderType: data.order_type,
          itemName: data.item_name,
          quantityKg: data.quantity_kg,
          details: data.details,
          date: new Date(data.created_at).toLocaleDateString()
        };
        setCmsData(prev => ({
          ...prev,
          bulkOrders: [newOrder, ...prev.bulkOrders]
        }));
      }
    } catch (error) {
      console.error("Error adding order:", error);
      throw error; // Let the caller handle the error
    }
  };

  return (
    <CMSContext.Provider value={{ cmsData, isLoading, updateCMSData, updateMenuItem, addMenuItem, removeMenuItem, addBulkOrder }}>
      {children}
    </CMSContext.Provider>
  );
};

export const useCMS = () => {
  const context = useContext(CMSContext);
  if (context === undefined) {
    throw new Error('useCMS must be used within a CMSProvider');
  }
  return context;
};
