import React, { useState, useMemo, useEffect } from 'react';
import { 
  ShoppingBag, 
  Plus, 
  Minus, 
  ChevronRight, 
  X, 
  Trash2, 
  Utensils, 
  PhoneCall, 
  MapPin, 
  Loader2, 
  Gift, 
  Star, 
  Search, 
  Clock, 
  Package, 
  Sparkles,
  Flame,
  CheckCircle2,
  Info
} from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { fetchSheetData, submitSheetData, SheetDish, SheetCategory, SHEET_ID } from './services/googleSheets';
import { DEFAULT_MENU_DATA, Category as DataCategory, Dish as DataDish } from './data/menuData';

// ==========================================
// 📋 CONFIGURACIÓN DE RESTAURANT H&F CALDOS
// ==========================================
const RESTAURANTE_NAME = "Restaurant H&F Caldos";
const RESTAURANTE_SLOGAN = "Calidad, cantidad y sabor casero";
const WHATSAPP_NUMBER = "51987664768";
const WHATSAPP_DISPLAY = "987 664 768";
const MAPS_URL = "https://maps.google.com/?q=Restaurant+H%26F+Caldos";
const BANNER_PATH = "/banner.png";
const MARQUEE_TEXT = "🍲 CALDOS QUE RECONFORTAN • BROASTER CROCANTE • CHAUFAS, CRIOLLOS Y SABOR CASERO • ¡DISFRUTA H&F CALDOS! 🍗🔥 ";
const BIRTHDAY_COPY = "🎉 ¡Registra tu cumpleaños y recibe una sorpresa con todo el sabor casero de H&F Caldos! 🍲🍗🎁";
// ==========================================

// Mapa de imágenes locales
const LOCAL_IMAGES: Record<string, string> = {
  "Caldo de Gallina con Presa Grande": "/caldo_gallina.png",
  "Caldo de Gallina con Presa Mediana": "/caldo_gallina.png",
  "Caldo de Gallina con Presa Chica": "/caldo_gallina.png",
  "Caldo de Gallina Junior": "/caldo_gallina.png",
  "Alita Broaster": "/pollo_broaster.png",
  "Rabadilla Broaster": "/pollo_broaster.png",
  "Pierna Broaster": "/pollo_broaster.png",
  "Pecho Broaster": "/pollo_broaster.png",
};

interface CartItem {
  nombre: string;
  precio: string;
  cantidad: number;
  opcionExtra?: string;
}

export default function App() {
  const [categories, setCategories] = useState<DataCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [showSummary, setShowSummary] = useState(false);
  const [activeCategory, setActiveCategory] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // Form states
  const [showBirthdayForm, setShowBirthdayForm] = useState(false);
  const [isSubmittingBirthday, setIsSubmittingBirthday] = useState(false);
  const [birthdaySuccess, setBirthdaySuccess] = useState(false);
  const [birthdayData, setBirthdayData] = useState({
    nombre: '',
    telefono: '',
    fechaNacimiento: '',
    distrito: '',
    correo: ''
  });

  const [showReviewForm, setShowReviewForm] = useState(false);
  const [isSubmittingReview, setIsSubmittingReview] = useState(false);
  const [reviewSuccess, setReviewSuccess] = useState(false);
  const [reviewData, setReviewData] = useState({
    estrellasMozo: 0,
    estrellasComida: 0,
    comentario: ''
  });

  useEffect(() => {
    const loadData = async () => {
      try {
        if (!SHEET_ID) {
          setCategories(DEFAULT_MENU_DATA);
          if (DEFAULT_MENU_DATA.length > 0) {
            setActiveCategory(DEFAULT_MENU_DATA[0].id);
          }
          return;
        }

        const [cats, dishes] = await Promise.all([
          fetchSheetData<SheetCategory>('Categorías'),
          fetchSheetData<SheetDish>('Platos')
        ]);

        if (cats.length === 0 && dishes.length === 0) {
          setCategories(DEFAULT_MENU_DATA);
          if (DEFAULT_MENU_DATA.length > 0) {
            setActiveCategory(DEFAULT_MENU_DATA[0].id);
          }
          return;
        }

        const formattedCategories: DataCategory[] = cats.map(c => ({
          id: c.nombre.toLowerCase().replace(/\s+/g, '-'),
          nombre: c.nombre,
          items: dishes
            .filter(d => d.categoría === c.nombre)
            .map(d => ({
              nombre: d['nombre del plato'],
              descripcion: d.descripción,
              precio: d.precio,
              imagen: LOCAL_IMAGES[d['nombre del plato']] || d['URL de imagen'] || undefined
            }))
        }));

        setCategories(formattedCategories);
        if (formattedCategories.length > 0) {
          setActiveCategory(formattedCategories[0].id);
        }
      } catch (error) {
        console.error("Error loading sheet data, using default:", error);
        setCategories(DEFAULT_MENU_DATA);
        if (DEFAULT_MENU_DATA.length > 0) {
          setActiveCategory(DEFAULT_MENU_DATA[0].id);
        }
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, []);

  const filteredCategories = useMemo(() => {
    if (!searchQuery.trim()) return categories;
    const query = searchQuery.toLowerCase().trim();
    return categories
      .map(cat => ({
        ...cat,
        items: cat.items.filter(
          item => 
            item.nombre.toLowerCase().includes(query) || 
            (item.descripcion && item.descripcion.toLowerCase().includes(query)) ||
            (item.tag && item.tag.toLowerCase().includes(query))
        )
      }))
      .filter(cat => cat.items.length > 0);
  }, [categories, searchQuery]);

  const cartCount = useMemo(() => cart.reduce((acc, item) => acc + item.cantidad, 0), [cart]);

  const addToCart = (dish: DataDish, opcionExtra?: string) => {
    setCart(prev => {
      const existingKey = `${dish.nombre}-${opcionExtra || ''}`;
      const existing = prev.find(i => `${i.nombre}-${i.opcionExtra || ''}` === existingKey);
      if (existing) {
        return prev.map(i =>
          (`${i.nombre}-${i.opcionExtra || ''}` === existingKey)
            ? { ...i, cantidad: i.cantidad + 1 }
            : i
        );
      }
      return [...prev, { nombre: dish.nombre, precio: dish.precio, cantidad: 1, opcionExtra }];
    });
  };

  const updateQuantity = (nombre: string, precio: string, delta: number, opcionExtra?: string) => {
    const key = `${nombre}-${opcionExtra || ''}`;
    setCart(prev =>
      prev
        .map(i => {
          if (`${i.nombre}-${i.opcionExtra || ''}` === key) {
            const newQty = i.cantidad + delta;
            return newQty > 0 ? { ...i, cantidad: newQty } : null;
          }
          return i;
        })
        .filter(Boolean) as CartItem[]
    );
  };

  const calculateTotal = () => {
    return cart.reduce((acc, item) => {
      const cleanPrice = item.precio.replace(/^[^\d.]*/, '');
      const num = parseFloat(cleanPrice) || 0;
      return acc + num * item.cantidad;
    }, 0);
  };

  const sendToWhatsApp = () => {
    const total = calculateTotal();
    let message = `*🍲 Hola ${RESTAURANTE_NAME}! Deseo realizar un pedido:*\n\n`;
    cart.forEach(item => {
      message += `• *${item.cantidad}x* ${item.nombre}`;
      if (item.opcionExtra) {
        message += ` _(${item.opcionExtra})_`;
      }
      message += ` - ${item.precio}\n`;
    });
    message += `\n📦 *Empaque para llevar:* S/.1.00 adicional por envase si aplica.`;
    message += `\n💰 *TOTAL APROX.: S/.${total.toFixed(2)}*`;
    message += `\n\nPor favor confirmar disponibilidad y tiempo de entrega. ¡Muchas gracias!`;

    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
    window.open(url, '_blank');
  };

  const scrollToCategory = (catId: string) => {
    setActiveCategory(catId);
    const el = document.getElementById(`cat-${catId}`);
    if (el) {
      const offset = 140; // sticky header + category tabs offset
      const bodyRect = document.body.getBoundingClientRect().top;
      const elementRect = el.getBoundingClientRect().top;
      const elementPosition = elementRect - bodyRect;
      const offsetPosition = elementPosition - offset;

      window.scrollTo({
        top: offsetPosition,
        behavior: 'smooth'
      });
    }
  };

  const handleBirthdaySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmittingBirthday(true);
    const success = await submitSheetData('Cumpleaños', {
      timestamp: new Date().toLocaleString('es-PE'),
      nombre: birthdayData.nombre,
      telefono: birthdayData.telefono,
      fechaNacimiento: birthdayData.fechaNacimiento,
      distrito: birthdayData.distrito,
      correo: birthdayData.correo || 'No indicado'
    });
    
    setIsSubmittingBirthday(false);
    if (success) {
      setBirthdaySuccess(true);
      setTimeout(() => {
        setShowBirthdayForm(false);
        setBirthdaySuccess(false);
        setBirthdayData({ nombre: '', telefono: '', fechaNacimiento: '', distrito: '', correo: '' });
      }, 3000);
    } else {
      alert("Hubo un error al enviar tus datos. Por favor, inténtalo de nuevo.");
    }
  };

  const handleReviewSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (reviewData.estrellasMozo === 0 || reviewData.estrellasComida === 0) {
      alert("Por favor califica ambas opciones con estrellas.");
      return;
    }

    setIsSubmittingReview(true);
    const success = await submitSheetData('Reseñas', {
      timestamp: new Date().toLocaleString('es-PE'),
      estrellasMozo: reviewData.estrellasMozo,
      estrellasComida: reviewData.estrellasComida,
      comentario: reviewData.comentario || 'Sin comentarios'
    });
    
    setIsSubmittingReview(false);
    if (success) {
      setReviewSuccess(true);
      setTimeout(() => {
        setShowReviewForm(false);
        setReviewSuccess(false);
        setReviewData({ estrellasMozo: 0, estrellasComida: 0, comentario: '' });
      }, 3000);
    } else {
      alert("Hubo un error al enviar tu reseña. Por favor, inténtalo de nuevo.");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen bg-[#F8F4F0] px-4 text-center">
        <div className="w-16 h-16 bg-[#155448]/10 rounded-full flex items-center justify-center mb-4">
          <Loader2 className="w-10 h-10 text-[#155448] animate-spin" />
        </div>
        <h2 className="font-fugaz text-2xl text-[#155448] mb-1">{RESTAURANTE_NAME}</h2>
        <p className="font-montserrat text-xs text-[#A92F3D] font-bold tracking-widest uppercase">Cargando el sabor casero...</p>
      </div>
    );
  }

  return (
    <div className="max-w-md md:max-w-2xl lg:max-w-4xl mx-auto bg-[#F8F4F0] min-h-screen relative shadow-2xl overflow-hidden flex flex-col font-montserrat">
      
      {/* Top Header */}
      <header className="sticky top-0 bg-[#F8F4F0]/95 backdrop-blur-md z-50 px-4 py-3 flex justify-between items-center border-b border-[#155448]/10 shadow-sm">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-[#155448] text-white flex items-center justify-center font-fugaz text-lg shadow-md shadow-[#155448]/20 border border-white/20">
            H&F
          </div>
          <div className="flex flex-col items-start">
            <h1 className="font-fugaz text-xl sm:text-2xl text-[#155448] leading-none tracking-wide">{RESTAURANTE_NAME}</h1>
            <span className="font-montserrat text-[11px] text-[#A92F3D] font-bold tracking-tight mt-0.5">{RESTAURANTE_SLOGAN}</span>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <motion.a
            href={`https://wa.me/${WHATSAPP_NUMBER}`}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.92 }}
            className="w-10 h-10 bg-[#25D366]/15 text-[#155448] rounded-full flex items-center justify-center cursor-pointer border border-[#25D366]/30 hover:bg-[#25D366] hover:text-white transition-colors"
            title="WhatsApp Directo"
          >
            <PhoneCall size={18} />
          </motion.a>
          
          <motion.a
            href={MAPS_URL}
            target="_blank"
            rel="noopener noreferrer"
            whileTap={{ scale: 0.92 }}
            className="w-10 h-10 bg-[#155448]/10 text-[#155448] rounded-full flex items-center justify-center cursor-pointer border border-[#155448]/20 hover:bg-[#155448] hover:text-white transition-colors"
            title="Google Maps"
          >
            <MapPin size={18} />
          </motion.a>

          <motion.div
            onClick={() => cartCount > 0 && setShowSummary(true)}
            whileTap={{ scale: 0.92 }}
            className={`w-10 h-10 rounded-full flex items-center justify-center relative cursor-pointer transition-all ${
              cartCount > 0 
                ? 'bg-[#155448] text-white shadow-md shadow-[#155448]/30 ring-2 ring-[#A92F3D]' 
                : 'bg-[#155448]/10 text-[#155448]'
            }`}
          >
            <ShoppingBag size={18} />
            {cartCount > 0 && (
              <span className="absolute -top-1 -right-1 min-w-[20px] h-5 bg-[#A92F3D] text-white rounded-full text-[10px] font-extrabold flex items-center justify-center px-1 animate-pulse">
                {cartCount}
              </span>
            )}
          </motion.div>
        </div>
      </header>

      {/* Marquee Banner */}
      <div className="w-full bg-[#155448] py-2 overflow-hidden flex items-center shadow-inner">
        <div className="animate-marquee flex gap-6 text-white font-montserrat font-bold text-[11px] tracking-wider uppercase whitespace-nowrap">
          {[...Array(8)].map((_, i) => (
            <span key={i} className="flex items-center gap-2">
              <span>{MARQUEE_TEXT}</span>
            </span>
          ))}
        </div>
      </div>

      {/* Hero Banner Container */}
      <div className="px-4 pt-4 pb-2">
        <div className="relative w-full rounded-3xl overflow-hidden shadow-xl aspect-[21/9] sm:aspect-[2.4/1] bg-gradient-to-br from-[#155448] to-[#0a2923] flex items-center justify-center border border-[#155448]/20 group">
          {BANNER_PATH ? (
            <img 
              src={BANNER_PATH} 
              alt="H&F Caldos Banner" 
              className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-700"
            />
          ) : (
            <div className="text-center p-6 text-white">
              <span className="font-fugaz text-2xl text-yellow-300 block mb-1">Restaurant H&F Caldos</span>
              <p className="font-montserrat text-xs text-white/90">Calidad, cantidad y sabor casero</p>
            </div>
          )}
          <div className="absolute inset-0 bg-gradient-to-t from-black/70 via-transparent to-black/20 flex flex-col justify-end p-4 text-white">
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-[#A92F3D] text-white text-[10px] font-black uppercase px-2.5 py-0.5 rounded-full tracking-wider shadow">
                Sabor Tradicional
              </span>
              <span className="bg-emerald-600 text-white text-[10px] font-bold uppercase px-2.5 py-0.5 rounded-full tracking-wider shadow flex items-center gap-1">
                <Clock size={11} /> 9:00 AM - 10:00 PM
              </span>
            </div>
            <h2 className="font-fugaz text-xl sm:text-2xl text-white drop-shadow-md">Especialistas en Caldos y Sazón Casera</h2>
          </div>
        </div>
      </div>

      {/* Birthday Banner CTA */}
      <div className="px-4 pt-2 pb-2">
        <motion.button 
          whileHover={{ scale: 1.01 }}
          whileTap={{ scale: 0.97 }}
          onClick={() => setShowBirthdayForm(true)}
          className="w-full bg-gradient-to-r from-[#A92F3D] via-[#b83847] to-[#155448] text-white py-3 px-4 rounded-2xl flex items-center justify-center gap-2.5 font-bold text-xs uppercase tracking-wide border border-[#A92F3D]/30 shadow-md relative overflow-hidden text-center cursor-pointer"
        >
          <div className="absolute inset-0 shimmer opacity-25 mix-blend-overlay"></div>
          <Gift size={20} className="text-yellow-300 animate-bounce shrink-0" />
          <span className="leading-snug">
            {BIRTHDAY_COPY}
          </span>
        </motion.button>
      </div>

      {/* Business Info & Sales Conditions Banner */}
      <div className="px-4 py-2">
        <div className="bg-white rounded-2xl p-3 border border-[#155448]/15 shadow-sm flex flex-col sm:flex-row gap-2.5 items-start sm:items-center justify-between text-xs text-[#202020]">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-full bg-[#155448]/10 text-[#155448] flex items-center justify-center shrink-0">
              <Package size={16} />
            </div>
            <div>
              <p className="font-bold text-[#155448] text-[11px] leading-tight">Pedidos para Llevar</p>
              <p className="text-[11px] text-[#535353] font-medium">+S/.1.00 adicional por envase o acondicionamiento</p>
            </div>
          </div>
          <div className="flex items-center gap-2 border-t sm:border-t-0 sm:border-l border-gray-100 pt-2 sm:pt-0 sm:pl-3 w-full sm:w-auto">
            <div className="w-8 h-8 rounded-full bg-[#A92F3D]/10 text-[#A92F3D] flex items-center justify-center shrink-0">
              <Clock size={16} />
            </div>
            <div>
              <p className="font-bold text-[#A92F3D] text-[11px] leading-tight">Horario de Atención</p>
              <p className="text-[11px] text-[#535353] font-medium">Lun a Dom y Feriados: 9:00 AM - 10:00 PM</p>
            </div>
          </div>
        </div>
      </div>

      {/* Search Input Bar */}
      <div className="px-4 py-2">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Buscar por plato, caldo, broaster, chaufa..."
            className="w-full bg-white border border-[#155448]/20 rounded-2xl pl-10 pr-4 py-2.5 text-xs text-[#202020] placeholder:text-gray-400 focus:outline-none focus:border-[#155448] focus:ring-2 focus:ring-[#155448]/10 transition-all shadow-sm"
          />
          {searchQuery && (
            <button 
              onClick={() => setSearchQuery('')}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-[#155448]"
            >
              <X size={16} />
            </button>
          )}
        </div>
      </div>

      {/* Horizontal Category Nav */}
      <div className="sticky top-[61px] bg-[#F8F4F0]/95 backdrop-blur-md z-40 px-4 py-2.5 overflow-x-auto no-scrollbar border-b border-[#155448]/10 shadow-xs">
        <div className="flex gap-2 w-max">
          {categories.map(cat => {
            const isActive = activeCategory === cat.id;
            const isPromo = cat.id === 'promociones' || cat.id === 'broaster';
            return (
              <button
                key={cat.id}
                onClick={() => scrollToCategory(cat.id)}
                className={`px-4 py-2 rounded-xl text-xs font-fugaz tracking-wide whitespace-nowrap transition-all duration-200 border cursor-pointer
                  ${isActive
                    ? isPromo
                      ? 'bg-[#A92F3D] text-white border-[#A92F3D] shadow-md shadow-[#A92F3D]/30 scale-105'
                      : 'bg-[#155448] text-white border-[#155448] shadow-md shadow-[#155448]/30 scale-105'
                    : 'bg-white text-[#202020] border-gray-200 hover:border-[#155448]/40 hover:text-[#155448]'
                  }`}
              >
                {cat.nombre}
              </button>
            );
          })}
        </div>
      </div>

      {/* Main Dishes Catalog */}
      <main className="flex-1 overflow-y-auto pb-32 px-4 pt-4">
        {filteredCategories.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-3xl p-6 border border-gray-200">
            <Utensils size={40} className="mx-auto text-gray-300 mb-3" />
            <h3 className="font-fugaz text-lg text-[#155448] mb-1">No encontramos platos</h3>
            <p className="text-xs text-[#535353]">Prueba buscando con otro término de búsqueda.</p>
          </div>
        ) : (
          filteredCategories.map(cat => {
            const isPromoCategory = cat.id === 'promociones';
            const isBroasterCategory = cat.id === 'broaster';

            return (
              <section key={cat.id} id={`cat-${cat.id}`} className="mb-10 scroll-mt-36">
                
                {/* Category Header */}
                <div className="mb-4">
                  <div className="flex items-center gap-2 mb-1">
                    <span className={isPromoCategory ? "category-ribbon-promo font-fugaz text-xl sm:text-2xl" : "category-ribbon font-fugaz text-xl sm:text-2xl"}>
                      {cat.nombre}
                    </span>
                  </div>
                  {cat.descripcion && (
                    <p className="text-xs text-[#535353] font-medium mt-2 px-1">
                      {cat.descripcion}
                    </p>
                  )}
                </div>

                {/* Dish Cards Grid */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {cat.items.map((dish, idx) => (
                    <motion.div
                      key={idx}
                      whileHover={{ y: -3 }}
                      className="bg-white rounded-3xl overflow-hidden flex flex-col shadow-sm border border-[#155448]/10 hover:border-[#155448]/30 hover:shadow-md transition-all duration-200"
                    >
                      {/* Image Thumbnail */}
                      {dish.imagen ? (
                        <div 
                          className="bg-[#155448]/5 aspect-[16/10] sm:aspect-[16/9] relative overflow-hidden cursor-pointer group"
                          onClick={() => dish.imagen && setSelectedImage(dish.imagen)}
                        >
                          <img 
                            src={dish.imagen} 
                            alt={dish.nombre}
                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-black/10 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                            <span className="bg-white/90 text-[#155448] text-[10px] font-bold px-2.5 py-1 rounded-full shadow">
                              Ver Imagen 🔍
                            </span>
                          </div>

                          {dish.tamano && (
                            <span className="absolute top-2 left-2 bg-[#155448] text-white font-bold text-[11px] px-2.5 py-0.5 rounded-md shadow-sm">
                              {dish.tamano}
                            </span>
                          )}

                          {dish.tag && (
                            <span className="absolute top-2 right-2 bg-[#A92F3D] text-white font-black text-[11px] px-2.5 py-0.5 rounded-md shadow-sm">
                              {dish.tag}
                            </span>
                          )}
                        </div>
                      ) : (
                        <div className="bg-gradient-to-br from-[#155448]/5 to-[#A92F3D]/5 p-3 flex items-center justify-between border-b border-gray-100">
                          {dish.tamano ? (
                            <span className="bg-[#155448] text-white font-bold text-[11px] px-2.5 py-0.5 rounded-md">
                              Talla: {dish.tamano}
                            </span>
                          ) : <span className="text-[10px] text-gray-400 font-bold uppercase tracking-wider">H&F Caldos</span>}

                          {dish.tag && (
                            <span className="bg-[#A92F3D] text-white font-extrabold text-[11px] px-2.5 py-0.5 rounded-md">
                              {dish.tag}
                            </span>
                          )}
                        </div>
                      )}
                      
                      {/* Card Content */}
                      <div className="p-4 flex flex-col flex-1">
                        <div className="flex justify-between items-start gap-2 mb-1">
                          <h4 className="font-bold text-[#155448] text-base leading-snug">
                            {dish.nombre}
                          </h4>
                          {dish.destacado && (
                            <span className="bg-amber-100 text-amber-800 text-[9px] font-bold px-2 py-0.5 rounded-full shrink-0 flex items-center gap-1">
                              <Sparkles size={10} /> Popular
                            </span>
                          )}
                        </div>

                        {dish.descripcion && (
                          <p className="text-xs text-[#535353] leading-relaxed mb-3 font-normal">
                            {dish.descripcion}
                          </p>
                        )}
                        
                        <div className="flex-1"></div>

                        {/* Interactive Extras Options */}
                        {dish.tag === "Acevichado + S/.3.00" && (
                          <div className="mb-3 bg-amber-50 border border-amber-200/60 rounded-xl p-2 flex items-center justify-between text-[11px]">
                            <span className="text-amber-900 font-semibold">¿Deseas pedirlo Acevichado?</span>
                            <button
                              onClick={() => addToCart(dish, "Con Acevichado (+S/.3.00)")}
                              className="bg-[#A92F3D] text-white font-bold px-2.5 py-1 rounded-lg text-[10px] shadow-xs hover:bg-[#8e2531] transition-colors"
                            >
                              + S/.3.00
                            </button>
                          </div>
                        )}

                        {dish.tag === "Chaufa + S/.2.00" && (
                          <div className="mb-3 bg-red-50 border border-red-200/60 rounded-xl p-2 flex items-center justify-between text-[11px]">
                            <span className="text-red-900 font-semibold">¿Cambiar arroz a Chaufa?</span>
                            <button
                              onClick={() => addToCart(dish, "Cambio a Arroz Chaufa (+S/.2.00)")}
                              className="bg-[#A92F3D] text-white font-bold px-2.5 py-1 rounded-lg text-[10px] shadow-xs hover:bg-[#8e2531] transition-colors"
                            >
                              + S/.2.00
                            </button>
                          </div>
                        )}

                        {/* Price and Add Button */}
                        <div className="flex items-center justify-between pt-2 border-t border-gray-100">
                          <span className={`font-extrabold text-xl ${
                            dish.precio.toLowerCase() === 'gratis' ? 'text-emerald-600' : 'text-[#155448]'
                          }`}>
                            {dish.precio}
                          </span>

                          <motion.button
                            whileTap={{ scale: 0.88 }}
                            onClick={() => addToCart(dish)}
                            className="bg-[#155448] text-white px-3.5 py-2 rounded-xl flex items-center gap-1.5 font-bold text-xs shadow-md shadow-[#155448]/20 hover:bg-[#0f4037] transition-colors cursor-pointer"
                          >
                            <Plus size={16} strokeWidth={2.5} />
                            <span>Agregar</span>
                          </motion.button>
                        </div>
                      </div>
                    </motion.div>
                  ))}
                </div>
              </section>
            );
          })
        )}

        {/* Customer Review CTA Section */}
        <section className="mt-8 mb-4 border border-[#155448]/20 bg-white rounded-3xl p-6 text-center shadow-md">
          <div className="w-12 h-12 bg-[#155448]/10 rounded-2xl flex items-center justify-center mx-auto mb-3 text-[#155448]">
            <Utensils size={24} />
          </div>
          <h3 className="font-fugaz text-[#155448] text-2xl mb-1">¿Cómo estuvo tu experiencia?</h3>
          <p className="text-xs text-[#535353] mb-4 max-w-sm mx-auto">
            Ayúdanos a mantener la mejor sazón y atención dejando tu calificación.
          </p>
          <motion.button 
            whileTap={{ scale: 0.95 }}
            onClick={() => setShowReviewForm(true)}
            className="bg-[#155448] text-white px-6 py-3 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-md shadow-[#155448]/20 flex items-center justify-center gap-2 mx-auto w-full sm:w-auto cursor-pointer"
          >
            <Star size={18} className="fill-yellow-400 text-yellow-400" />
            Calificar nuestra Sazón y Atención
          </motion.button>
        </section>

        {/* Footer */}
        <footer className="mt-10 pt-8 pb-10 border-t border-gray-200 flex flex-col items-center justify-center text-center">
          <div className="w-16 h-16 rounded-2xl bg-[#155448] text-white flex items-center justify-center font-fugaz text-2xl mb-3 shadow-lg shadow-[#155448]/20 border-2 border-white">
            H&F
          </div>
          <h2 className="font-fugaz text-2xl text-[#155448] mb-1">{RESTAURANTE_NAME}</h2>
          <p className="font-montserrat text-xs text-[#A92F3D] font-bold mb-3">{RESTAURANTE_SLOGAN}</p>
          
          <div className="flex items-center gap-4 text-xs text-[#535353] font-medium mb-4">
            <span>📱 WhatsApp: {WHATSAPP_DISPLAY}</span>
            <span>•</span>
            <span>🍲 Especialidad en Caldos</span>
          </div>

          <p className="text-[11px] text-gray-400 font-medium">© 2026 {RESTAURANTE_NAME}. Todos los derechos reservados.</p>
        </footer>

        {/* Credit Banner */}
        <div className="bg-[#202020] py-4 rounded-2xl flex flex-col items-center justify-center mt-2 shadow-inner">
          <p className="text-[10px] font-bold tracking-[0.2em] uppercase mb-1 opacity-60 text-white">Digital Menu Experience</p>
          <motion.a 
            href="https://tymasolutions.lat/"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-1 font-bold text-xs tracking-tight group cursor-pointer"
            whileTap={{ scale: 0.95 }}
          >
            <span className="text-white group-hover:text-[#00BFFF] transition-colors duration-200">Hecho por Tyma</span>
            <span className="text-[#00BFFF] group-hover:text-white transition-colors duration-200">Solutions</span>
          </motion.a>
        </div>
      </main>

      {/* Floating Bottom Cart Bar */}
      <AnimatePresence>
        {cartCount > 0 && !showSummary && (
          <motion.div
            initial={{ y: 100, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            exit={{ y: 100, opacity: 0 }}
            className="fixed bottom-4 left-0 right-0 max-w-md md:max-w-2xl lg:max-w-4xl mx-auto px-4 z-40"
          >
            <div className="glass rounded-3xl p-3.5 flex items-center justify-between border border-white/60 shadow-2xl bg-white/95">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-[#155448] rounded-2xl flex items-center justify-center relative overflow-hidden shadow-md shadow-[#155448]/30">
                  <div className="shimmer absolute inset-0 opacity-30"></div>
                  <ShoppingBag size={22} className="text-white" />
                  <span className="absolute -top-1 -right-1 bg-[#A92F3D] text-white text-[10px] font-extrabold w-5 h-5 rounded-full flex items-center justify-center">
                    {cartCount}
                  </span>
                </div>
                <div>
                  <p className="text-[10px] font-bold text-gray-400 uppercase tracking-wider">Tu Pedido H&F</p>
                  <p className="font-extrabold text-[#155448] text-lg leading-none">
                    S/.{calculateTotal().toFixed(2)}
                  </p>
                </div>
              </div>
              
              <button
                onClick={() => setShowSummary(true)}
                className="bg-[#155448] text-white px-5 py-3 rounded-2xl flex items-center gap-2 shadow-md shadow-[#155448]/30 font-bold text-xs uppercase tracking-wide hover:bg-[#0e3b33] transition-colors cursor-pointer"
              >
                <span>Ver Pedido</span>
                <ChevronRight size={18} />
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Cart Summary Modal Drawer */}
      <AnimatePresence>
        {showSummary && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[60] bg-black/60 backdrop-blur-sm flex items-end justify-center"
          >
            <motion.div
              initial={{ y: "100%" }}
              animate={{ y: 0 }}
              exit={{ y: "100%" }}
              transition={{ type: "spring", damping: 25, stiffness: 250 }}
              className="bg-white w-full max-w-md md:max-w-xl rounded-t-[2.5rem] p-6 max-h-[85vh] overflow-y-auto shadow-2xl flex flex-col"
            >
              <div className="flex justify-between items-center mb-5 pb-3 border-b border-gray-100">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-xl bg-[#155448]/10 text-[#155448] flex items-center justify-center font-bold">
                    <ShoppingBag size={18} />
                  </div>
                  <h2 className="font-fugaz text-2xl text-[#155448]">Resumen de Pedido</h2>
                </div>
                <button
                  onClick={() => setShowSummary(false)}
                  className="w-9 h-9 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200 transition-colors"
                >
                  <X size={20} />
                </button>
              </div>

              {/* Items List */}
              <div className="space-y-3 mb-6 flex-1 overflow-y-auto pr-1">
                {cart.map((item, i) => (
                  <div
                    key={`${item.nombre}-${item.opcionExtra || ''}-${i}`}
                    className="flex items-center gap-3 bg-[#F8F4F0] p-3.5 rounded-2xl border border-gray-100"
                  >
                    <div className="flex-1 min-w-0">
                      <h4 className="font-bold text-[#155448] text-sm truncate">{item.nombre}</h4>
                      {item.opcionExtra && (
                        <p className="text-[11px] text-[#A92F3D] font-bold">{item.opcionExtra}</p>
                      )}
                      <p className="font-extrabold text-xs text-[#202020] mt-0.5">{item.precio}</p>
                    </div>
                    
                    <div className="flex items-center gap-2 bg-white px-2.5 py-1.5 rounded-xl border border-gray-200 shadow-2xs">
                      <button 
                        onClick={() => updateQuantity(item.nombre, item.precio, -1, item.opcionExtra)} 
                        className="text-gray-400 hover:text-[#155448]"
                      >
                        <Minus size={14} />
                      </button>
                      <span className="font-extrabold text-xs text-[#155448] w-4 text-center">{item.cantidad}</span>
                      <button 
                        onClick={() => updateQuantity(item.nombre, item.precio, 1, item.opcionExtra)} 
                        className="text-[#155448]"
                      >
                        <Plus size={14} />
                      </button>
                    </div>

                    <button
                      onClick={() => updateQuantity(item.nombre, item.precio, -item.cantidad, item.opcionExtra)}
                      className="text-red-400 hover:text-red-600 p-1"
                      title="Eliminar"
                    >
                      <Trash2 size={18} />
                    </button>
                  </div>
                ))}
              </div>

              {/* Total & Sales Notice */}
              <div className="border-t border-dashed border-gray-200 pt-4 mb-4 space-y-2">
                <div className="flex items-center justify-between text-xs text-[#535353] bg-amber-50 p-2.5 rounded-xl border border-amber-200/60">
                  <span className="flex items-center gap-1 font-medium text-amber-900">
                    <Info size={14} /> Pedido para llevar:
                  </span>
                  <span className="font-bold text-amber-900">+S/.1.00 por envase</span>
                </div>

                <div className="flex justify-between items-center pt-2">
                  <h3 className="font-fugaz text-lg text-[#202020]">Total a Pagar:</h3>
                  <h3 className="font-extrabold text-2xl text-[#155448]">S/.{calculateTotal().toFixed(2)}</h3>
                </div>
              </div>

              <button
                onClick={sendToWhatsApp}
                className="w-full bg-[#25D366] text-white py-3.5 rounded-2xl flex items-center justify-center gap-2.5 shadow-lg shadow-green-100 hover:bg-[#20bd5a] transition-all font-bold text-sm uppercase tracking-wide cursor-pointer"
              >
                <span>Enviar Pedido a WhatsApp</span>
                <ChevronRight size={18} />
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Expanded Image Viewer Modal */}
      <AnimatePresence>
        {selectedImage && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/90 backdrop-blur-md flex items-center justify-center p-4"
            onClick={() => setSelectedImage(null)}
          >
            <button
              className="absolute top-6 right-6 w-12 h-12 bg-white/10 rounded-full flex items-center justify-center text-white hover:bg-white/20 transition-colors"
              onClick={(e) => {
                e.stopPropagation();
                setSelectedImage(null);
              }}
            >
              <X size={26} />
            </button>
            <motion.img
              initial={{ scale: 0.85, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.85, opacity: 0 }}
              src={selectedImage}
              alt="Plato H&F Caldos"
              className="max-w-full max-h-[85vh] object-contain rounded-3xl shadow-2xl border-2 border-white/20"
              onClick={(e) => e.stopPropagation()}
            />
          </motion.div>
        )}
      </AnimatePresence>

      {/* Birthday Form Modal */}
      <AnimatePresence>
        {showBirthdayForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowBirthdayForm(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center mb-5 mt-1">
                <div className="w-12 h-12 bg-[#A92F3D]/10 rounded-2xl flex items-center justify-center mb-2.5 text-[#A92F3D]">
                  <Gift size={26} />
                </div>
                <h2 className="font-fugaz text-2xl text-[#155448] mb-1">¡Registra tu Cumpleaños!</h2>
                <p className="text-xs text-[#535353]">{BIRTHDAY_COPY}</p>
              </div>

              {birthdaySuccess ? (
                <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-center text-xs font-bold border border-emerald-200 flex flex-col items-center gap-2">
                  <CheckCircle2 size={32} className="text-emerald-600" />
                  <span>¡Gracias! Registramos tus datos. Te contactaremos con tu sorpresa especial.</span>
                </div>
              ) : (
                <form onSubmit={handleBirthdaySubmit} className="space-y-3">
                  <div>
                    <label className="text-[10px] font-extrabold text-[#155448] uppercase ml-1">Nombre Completo</label>
                    <input required type="text" value={birthdayData.nombre} onChange={e => setBirthdayData({...birthdayData, nombre: e.target.value})} className="w-full bg-[#F8F4F0] border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#155448]" placeholder="Ej. Juan Pérez" />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-[#155448] uppercase ml-1">Teléfono WhatsApp</label>
                    <input required type="tel" minLength={9} maxLength={11} pattern="[0-9]*" value={birthdayData.telefono} onChange={e => {
                      const val = e.target.value.replace(/\D/g, '');
                      setBirthdayData({...birthdayData, telefono: val});
                    }} className="w-full bg-[#F8F4F0] border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#155448]" placeholder="Ej. 987654321" />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-[#155448] uppercase ml-1">Fecha de Nacimiento</label>
                    <input required type="date" value={birthdayData.fechaNacimiento} onChange={e => setBirthdayData({...birthdayData, fechaNacimiento: e.target.value})} className="w-full bg-[#F8F4F0] border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#155448] text-gray-700" />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-[#155448] uppercase ml-1">Distrito</label>
                    <input required type="text" value={birthdayData.distrito} onChange={e => setBirthdayData({...birthdayData, distrito: e.target.value})} className="w-full bg-[#F8F4F0] border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#155448]" placeholder="Ej. San Juan de Lurigancho" />
                  </div>
                  <div>
                    <label className="text-[10px] font-extrabold text-[#155448] uppercase ml-1">Correo (Opcional)</label>
                    <input type="email" value={birthdayData.correo} onChange={e => setBirthdayData({...birthdayData, correo: e.target.value})} className="w-full bg-[#F8F4F0] border border-gray-200 rounded-xl px-3.5 py-2 text-xs focus:outline-none focus:border-[#155448]" placeholder="correo@ejemplo.com" />
                  </div>
                  
                  <button disabled={isSubmittingBirthday} type="submit" className="w-full bg-[#A92F3D] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wide shadow-md shadow-[#A92F3D]/20 mt-2 disabled:opacity-70 flex justify-center items-center cursor-pointer">
                    {isSubmittingBirthday ? <Loader2 size={16} className="animate-spin" /> : "Guardar mi Registro"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Review Form Modal */}
      <AnimatePresence>
        {showReviewForm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[70] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4"
          >
            <motion.div
              initial={{ scale: 0.9, y: 20 }}
              animate={{ scale: 1, y: 0 }}
              exit={{ scale: 0.9, y: 20 }}
              className="bg-white w-full max-w-sm rounded-3xl p-6 shadow-2xl relative max-h-[90vh] overflow-y-auto"
            >
              <button
                onClick={() => setShowReviewForm(false)}
                className="absolute top-4 right-4 w-8 h-8 bg-gray-100 rounded-full flex items-center justify-center text-gray-500 hover:bg-gray-200"
              >
                <X size={18} />
              </button>

              <div className="flex flex-col items-center text-center mb-4 mt-1">
                <div className="w-12 h-12 bg-[#155448]/10 rounded-2xl flex items-center justify-center mb-2 text-[#155448]">
                  <Star size={26} className="fill-[#155448]" />
                </div>
                <h2 className="font-fugaz text-2xl text-[#155448] mb-1">Tu Opinión Importa</h2>
                <p className="text-xs text-[#535353]">Califica la sazón y atención de H&F Caldos.</p>
              </div>

              {reviewSuccess ? (
                <div className="bg-emerald-50 text-emerald-800 p-4 rounded-2xl text-center text-xs font-bold border border-emerald-200 flex flex-col items-center gap-2">
                  <CheckCircle2 size={32} className="text-emerald-600" />
                  <span>¡Muchas gracias por tu opinión! Nos ayuda a seguir brindándote la mejor sazón casera.</span>
                </div>
              ) : (
                <form onSubmit={handleReviewSubmit} className="space-y-4">
                  <div className="bg-[#F8F4F0] p-3 rounded-2xl border border-gray-200 flex flex-col items-center">
                    <p className="text-xs font-bold text-[#155448] mb-1.5">Atención del Personal</p>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(star => (
                        <button 
                          key={star} type="button" 
                          onClick={() => setReviewData({...reviewData, estrellasMozo: star})}
                          className="p-1 transition-transform hover:scale-110"
                        >
                          <Star size={26} className={reviewData.estrellasMozo >= star ? "text-amber-400 fill-amber-400" : "text-gray-300"} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="bg-[#F8F4F0] p-3 rounded-2xl border border-gray-200 flex flex-col items-center">
                    <p className="text-xs font-bold text-[#155448] mb-1.5">Sazón de la Comida y Caldos</p>
                    <div className="flex gap-1">
                      {[1,2,3,4,5].map(star => (
                        <button 
                          key={star} type="button" 
                          onClick={() => setReviewData({...reviewData, estrellasComida: star})}
                          className="p-1 transition-transform hover:scale-110"
                        >
                          <Star size={26} className={reviewData.estrellasComida >= star ? "text-amber-400 fill-amber-400" : "text-gray-300"} />
                        </button>
                      ))}
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-extrabold text-[#155448] uppercase ml-1">Comentario Adicional (Opcional)</label>
                    <textarea 
                      rows={3} 
                      value={reviewData.comentario} 
                      onChange={e => setReviewData({...reviewData, comentario: e.target.value})} 
                      className="w-full bg-[#F8F4F0] border border-gray-200 rounded-xl p-3 text-xs focus:outline-none focus:border-[#155448] resize-none mt-1" 
                      placeholder="Cuéntanos más sobre tu plato o sugerencia..." 
                    />
                  </div>
                  
                  <button disabled={isSubmittingReview} type="submit" className="w-full bg-[#155448] text-white py-3 rounded-xl font-bold text-xs uppercase tracking-wide shadow-md shadow-[#155448]/20 mt-1 disabled:opacity-70 flex justify-center items-center cursor-pointer">
                    {isSubmittingReview ? <Loader2 size={16} className="animate-spin" /> : "Enviar Reseña"}
                  </button>
                </form>
              )}
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

    </div>
  );
}
