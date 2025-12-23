import React, { createContext, useContext, useState, useEffect } from 'react';
import { HashRouter, Routes, Route, Link, useNavigate, useLocation, Outlet } from 'react-router-dom';
import { PRODUCTS, CATEGORIES } from './constants';
import { Product, CartItem } from './types';

// --- Cart Context ---
interface CartContextType {
  cart: CartItem[];
  addToCart: (product: Product) => void;
  removeFromCart: (productId: number) => void;
  updateQuantity: (productId: number, delta: number) => void;
  clearCart: () => void;
  cartTotal: number;
  cartCount: number;
}

const CartContext = createContext<CartContextType | undefined>(undefined);

const CartProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [cart, setCart] = useState<CartItem[]>([]);

  const addToCart = (product: Product) => {
    setCart(prev => {
      const existing = prev.find(item => item.id === product.id);
      if (existing) {
        return prev.map(item => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item);
      }
      return [...prev, { ...product, quantity: 1 }];
    });
  };

  const removeFromCart = (productId: number) => {
    setCart(prev => prev.filter(item => item.id !== productId));
  };

  const updateQuantity = (productId: number, delta: number) => {
    setCart(prev => prev.map(item => {
      if (item.id === productId) {
        const newQuantity = Math.max(1, item.quantity + delta);
        return { ...item, quantity: newQuantity };
      }
      return item;
    }));
  };

  const clearCart = () => setCart([]);

  const cartTotal = cart.reduce((acc, item) => acc + (item.price * item.quantity), 0);
  const cartCount = cart.reduce((acc, item) => acc + item.quantity, 0);

  return (
    <CartContext.Provider value={{ cart, addToCart, removeFromCart, updateQuantity, clearCart, cartTotal, cartCount }}>
      {children}
    </CartContext.Provider>
  );
};

const useCart = () => {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used within a CartProvider");
  return context;
};

// --- Components ---

const Header = () => {
  const { cartCount, cartTotal } = useCart();
  return (
    <header className="sticky top-0 z-50 w-full bg-secondary-nav shadow-lg">
      <div className="layout-container flex justify-center w-full">
        <div className="px-4 lg:px-10 py-3 w-full max-w-[1280px] flex items-center justify-between gap-4">
          <Link to="/" className="flex items-center gap-2 lg:gap-4 shrink-0 cursor-pointer">
            <div className="bg-white/10 p-2 rounded-full hidden sm:block">
              <span className="material-symbols-outlined text-white text-3xl">pets</span>
            </div>
            <div className="flex flex-col text-white">
              <h1 className="text-base lg:text-xl font-bold leading-tight tracking-tight">La Despensa de la Mascota</h1>
              <span className="text-xs lg:text-sm font-light opacity-90">por Tienda Buendía</span>
            </div>
          </Link>
          <div className="hidden md:flex flex-1 max-w-[500px] px-4">
            <div className="relative w-full text-gray-600 focus-within:text-gray-800">
              <div className="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                <span className="material-symbols-outlined text-gray-400">search</span>
              </div>
              <input className="block w-full pl-10 pr-4 py-2.5 rounded-full border-none focus:ring-2 focus:ring-primary text-sm bg-white" placeholder="Buscar croquetas, juguetes..." type="text" />
            </div>
          </div>
          <div className="flex items-center gap-3 lg:gap-6 text-white">
            <Link to="/login" className="flex items-center gap-2 hover:text-gray-200 transition-colors">
              <span className="material-symbols-outlined text-2xl">person</span>
              <span className="hidden lg:block text-sm font-medium">Ingresar</span>
            </Link>
            <Link to="/cart" className="flex items-center gap-2 hover:text-gray-200 transition-colors relative group">
              <div className="relative">
                <span className="material-symbols-outlined text-2xl">shopping_cart</span>
                {cartCount > 0 && (
                   <span className="absolute -top-1.5 -right-1.5 bg-primary text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full border border-secondary-nav">
                     {cartCount}
                   </span>
                )}
              </div>
               {cartTotal > 0 && <span className="hidden lg:block text-sm font-medium">S/. {cartTotal.toFixed(2)}</span>}
            </Link>
             <button className="md:hidden flex items-center justify-center">
                <span className="material-symbols-outlined text-2xl">search</span>
            </button>
          </div>
        </div>
      </div>
    </header>
  );
};

const Footer = () => (
  <footer className="bg-secondary-nav text-white pt-16 pb-8 mt-auto">
    <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10 mb-12">
        <div className="flex flex-col gap-4">
          <div className="flex items-center gap-2">
            <span className="material-symbols-outlined text-3xl">pets</span>
            <div className="leading-tight">
              <h4 class="font-bold text-lg">La Despensa</h4>
              <span className="text-xs opacity-70">de la Mascota</span>
            </div>
          </div>
          <p className="text-sm opacity-80 leading-relaxed">
            Tu tienda de confianza con precios de barrio. Cuidamos a tus engreídos como si fueran nuestros.
          </p>
          <div className="flex gap-4 mt-2">
            <a href="#" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-primary transition-colors">
              <span className="text-xs font-bold">FB</span>
            </a>
            <a href="#" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-primary transition-colors">
              <span className="text-xs font-bold">IG</span>
            </a>
            <a href="#" className="w-8 h-8 flex items-center justify-center rounded-full bg-white/10 hover:bg-primary transition-colors">
              <span className="text-xs font-bold">TK</span>
            </a>
          </div>
        </div>
        <div>
          <h5 className="font-bold text-lg mb-4 text-primary">Navegación</h5>
          <ul className="flex flex-col gap-2 text-sm opacity-80">
            <li><Link to="/" className="hover:text-primary transition-colors">Inicio</Link></li>
            <li><a href="#" className="hover:text-primary transition-colors">Perros</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Gatos</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Ofertas</a></li>
            <li><a href="#" className="hover:text-primary transition-colors">Contáctanos</a></li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-lg mb-4 text-primary">Contacto</h5>
          <ul className="flex flex-col gap-4 text-sm opacity-80">
            <li className="flex items-start gap-3">
              <span className="material-symbols-outlined text-primary mt-0.5 text-base">location_on</span>
              <span>Av. Próceres de la Independencia 1234,<br />San Juan de Lurigancho, Lima.</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-base">call</span>
              <span>(01) 345-6789</span>
            </li>
            <li className="flex items-center gap-3">
              <span className="material-symbols-outlined text-primary text-base">mail</span>
              <span>hola@tiendabuendia.pe</span>
            </li>
          </ul>
        </div>
        <div>
          <h5 className="font-bold text-lg mb-4 text-primary">Encuéntranos</h5>
          <div className="rounded-lg overflow-hidden h-32 w-full bg-gray-700 relative mb-4">
            <div className="w-full h-full bg-cover bg-center opacity-60" style={{ backgroundImage: "url('https://lh3.googleusercontent.com/aida-public/AB6AXuA4jmpIQJbk_Rx_nmF0h9OGJZib-gymCz605_tKHkh1a9uJtdLFvj-B_YzLNWiDLxfA1sAjBqiVkPelExPg6esEJBiChH-49VZbgUGoVCxQRJWwJa56-vXXOZn0UGOCeLHMTDakH9VKWFvVIxgjjo7fvrwSOVUKgATmG3_N2MhzIPG7UduZJoqxisrjzv-WonjIBT1X7dDHmHvX2eXCYyZltx0NN7EPrKI8Lp7Xccr4cAu27dwpT8xt5eWV2wpNK0Rc_KFHqx7NIlg')" }}>
            </div>
            <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
              <span className="material-symbols-outlined text-white text-3xl drop-shadow-md">map</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs opacity-60">
            <span>Aceptamos:</span>
            <span className="font-bold">Yape, Plin, Visa</span>
          </div>
        </div>
      </div>
      <div className="border-t border-white/10 pt-8 flex flex-col md:flex-row justify-between items-center gap-4 text-xs opacity-60">
        <p>© 2024 Tienda Buendía. Todos los derechos reservados.</p>
        <div className="flex gap-6">
          <a href="#" className="hover:text-white">Términos y Condiciones</a>
          <a href="#" className="hover:text-white">Política de Privacidad</a>
        </div>
      </div>
    </div>
  </footer>
);

const WhatsAppButton = () => (
  <a href="#" className="fixed bottom-6 right-6 z-40 bg-[#25D366] hover:bg-[#20bd5a] text-white p-4 rounded-full shadow-lg transition-transform hover:scale-110 flex items-center justify-center" aria-label="Chat on WhatsApp">
    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" fill="currentColor" className="bi bi-whatsapp" viewBox="0 0 16 16">
      <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"></path>
    </svg>
  </a>
);

// --- Pages ---

const Home = () => {
  const { addToCart } = useCart();

  return (
    <>
      <section className="relative bg-background-light dark:bg-background-dark">
        <div className="w-full h-[500px] md:h-[600px] bg-cover bg-center relative" style={{ backgroundImage: "linear-gradient(rgba(0, 31, 63, 0.4), rgba(0, 31, 63, 0.2)), url('https://lh3.googleusercontent.com/aida-public/AB6AXuCGkOYn4A1tEQ3SppVa5eQHIcaxgAZMf9RJkkuKPi_bvVykVlCMuyubXd66sv_42V9Pwi7ABWyieP0D24ZOBxQp07cC5cxYhgsG04atJblcvb3WV532VV4l7QTv6dCmCtaqwwqBoQ6YQ0WhEQdvbewahVd4qxq4jzJoFcjUyrg08NQXd8I_Xr_z2BoMokoc2ULMHrFnrsq2XQFFlOtT8CBdcSSb8-dm8vEaqIjn8KKZZCCTB_t2zbbUVaRp3elNyMj8QNzMHG9XdKc')" }}>
          <div className="absolute inset-0 bg-gradient-to-r from-black/60 to-transparent"></div>
          <div className="relative h-full max-w-[1280px] mx-auto px-4 lg:px-10 flex flex-col justify-center items-start text-white">
            <span className="bg-primary px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider mb-4">Solo lo mejor</span>
            <h2 className="text-4xl md:text-6xl font-black leading-tight tracking-tight mb-4 max-w-2xl shadow-sm">
              Todo para tu engreído, <br /><span className="text-primary">precios de barrio.</span>
            </h2>
            <p className="text-lg md:text-xl font-medium mb-8 max-w-lg opacity-90">
              Encuentra alimentos premium, accesorios y más. Delivery rápido a todo San Juan de Lurigancho.
            </p>
            <button className="bg-primary hover:bg-orange-600 text-white font-bold py-4 px-10 rounded-full text-lg shadow-lg transform hover:-translate-y-1 transition-all duration-200 flex items-center gap-2">
              Ver Ofertas
              <span className="material-symbols-outlined">arrow_forward</span>
            </button>
          </div>
        </div>
      </section>

      <section className="py-12 bg-white dark:bg-zinc-900">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <h3 className="text-2xl font-bold mb-8 text-secondary-nav dark:text-white">Categorías Populares</h3>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
            {CATEGORIES.map((cat, idx) => (
              <a key={idx} href="#" className="group flex flex-col items-center gap-4 p-4 rounded-xl hover:bg-gray-50 dark:hover:bg-zinc-800 transition-colors cursor-pointer">
                <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-cover bg-center shadow-md group-hover:scale-105 transition-transform duration-300 border-4 border-transparent group-hover:border-primary" style={{ backgroundImage: `url('${cat.image}')` }}>
                </div>
                <span className="text-lg font-bold text-gray-800 dark:text-gray-200 group-hover:text-primary">{cat.name}</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <section className="py-12 bg-background-light dark:bg-background-dark">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <div className="flex justify-between items-end mb-8">
            <h3 className="text-2xl font-bold text-secondary-nav dark:text-white">Productos Destacados</h3>
            <a href="#" className="text-primary font-bold hover:underline flex items-center">Ver todo <span className="material-symbols-outlined text-sm ml-1">arrow_forward_ios</span></a>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {PRODUCTS.slice(0, 4).map((product) => (
              <div key={product.id} className="bg-white dark:bg-zinc-800 rounded-xl shadow-sm hover:shadow-xl transition-shadow duration-300 overflow-hidden flex flex-col group">
                <div className="relative h-64 w-full bg-gray-100 dark:bg-zinc-700 overflow-hidden">
                  {product.badge && (
                    <div className="absolute top-3 left-3 bg-red-500 text-white text-xs font-bold px-2 py-1 rounded">{product.badge}</div>
                  )}
                  <div className="w-full h-full bg-cover bg-center group-hover:scale-105 transition-transform duration-500" style={{ backgroundImage: `url('${product.image}')` }}></div>
                </div>
                <div className="p-4 flex flex-col flex-grow">
                  <p className="text-sm text-gray-500 dark:text-gray-400 mb-1">{product.category}</p>
                  <h4 className="font-bold text-lg mb-2 text-gray-900 dark:text-white line-clamp-2">{product.name}</h4>
                  <div className="mt-auto pt-4 flex items-center justify-between">
                    <div className="flex flex-col">
                      {product.originalPrice && <span className="text-xs text-gray-400 line-through">S/. {product.originalPrice.toFixed(2)}</span>}
                      <span className="text-xl font-black text-primary">S/. {product.price.toFixed(2)}</span>
                    </div>
                    <button onClick={() => addToCart(product)} className="bg-primary hover:bg-orange-700 text-white py-3 px-5 rounded-xl transition-colors flex items-center gap-2 shadow-lg font-bold min-h-[48px]">
                      <span className="text-sm">Agregar</span>
                      <span className="material-symbols-outlined text-sm">add_shopping_cart</span>
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="py-16">
        <div className="max-w-[1280px] mx-auto px-4 lg:px-10">
          <div className="bg-gray-100 dark:bg-zinc-800 rounded-2xl p-8 lg:p-12 flex flex-col md:flex-row items-center gap-8 shadow-inner border border-gray-200 dark:border-zinc-700">
            <div className="flex-1 text-center md:text-left">
              <div className="inline-block p-3 bg-white dark:bg-zinc-900 rounded-full mb-4 shadow-sm">
                <span className="material-symbols-outlined text-4xl text-primary">campaign</span>
              </div>
              <h3 className="text-2xl md:text-3xl font-black text-secondary-nav dark:text-white mb-3">¿No encuentras lo que buscas?</h3>
              <p className="text-gray-600 dark:text-gray-300 text-lg">
                Somos tu tienda de barrio. Pídelo aquí y haremos todo lo posible por traerlo a la tienda para ti.
              </p>
            </div>
            <div className="flex-1 w-full max-w-md">
              <form className="flex flex-col gap-3">
                <label className="sr-only" htmlFor="product-request">Nombre del producto</label>
                <div className="relative">
                  <input type="text" id="product-request" placeholder="Ej: Correa retráctil XL..." className="w-full px-5 py-4 rounded-xl border border-gray-300 dark:border-zinc-600 focus:ring-2 focus:ring-primary focus:border-transparent dark:bg-zinc-900 dark:text-white" />
                  <button type="button" className="absolute right-2 top-2 bottom-2 bg-primary hover:bg-orange-600 text-white font-bold py-2 px-6 rounded-lg transition-colors shadow-md">
                    Sugerir
                  </button>
                </div>
                <p className="text-xs text-gray-500 dark:text-gray-400 text-center md:text-left mt-1">Te avisaremos cuando esté disponible.</p>
              </form>
            </div>
          </div>
        </div>
      </section>
      <WhatsAppButton />
    </>
  );
};

const Register = () => (
  <div className="flex-grow flex items-center justify-center py-12 px-4 sm:px-6 lg:px-8">
    <div className="max-w-md w-full space-y-8 bg-white dark:bg-zinc-800 p-8 rounded-2xl shadow-xl border border-gray-100 dark:border-zinc-700">
      <div className="text-center">
        <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-secondary-nav/10 dark:bg-white/10 mb-4 animate-bounce-slow">
          <span className="material-symbols-outlined text-4xl text-secondary-nav dark:text-white">person_add</span>
        </div>
        <h2 className="text-3xl font-bold text-secondary-nav dark:text-white">Registro de Nuevo Usuario</h2>
        <p className="mt-2 text-sm text-secondary-nav/80 dark:text-gray-400">
          Crea tu cuenta en minutos y empieza a engreír a tu mascota.
        </p>
      </div>
      <form className="mt-8 space-y-6" action="#" method="POST">
        <div className="space-y-5">
          <div>
            <label htmlFor="nombres" className="block text-sm font-bold text-secondary-nav dark:text-gray-200 mb-1">Nombres</label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-400 text-xl">badge</span>
              </div>
              <input id="nombres" name="nombres" type="text" required className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-zinc-600 rounded-xl leading-5 bg-gray-50 dark:bg-zinc-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm dark:text-white transition-all" placeholder="Ej. María García" />
            </div>
          </div>
          <div>
            <label htmlFor="celular" className="block text-sm font-bold text-secondary-nav dark:text-gray-200 mb-1">Celular <span className="text-xs font-normal text-gray-500 ml-1">(Para contacto WhatsApp)</span></label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-400 text-xl">smartphone</span>
              </div>
              <input id="celular" name="celular" type="tel" required className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-zinc-600 rounded-xl leading-5 bg-gray-50 dark:bg-zinc-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm dark:text-white transition-all" placeholder="999 999 999" />
            </div>
          </div>
          <div>
            <label htmlFor="email" className="block text-sm font-bold text-secondary-nav dark:text-gray-200 mb-1">Correo Electrónico</label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-400 text-xl">mail</span>
              </div>
              <input id="email" name="email" type="email" required className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-zinc-600 rounded-xl leading-5 bg-gray-50 dark:bg-zinc-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm dark:text-white transition-all" placeholder="correo@ejemplo.com" />
            </div>
          </div>
          <div>
            <label htmlFor="password" className="block text-sm font-bold text-secondary-nav dark:text-gray-200 mb-1">Crear Contraseña</label>
            <div className="relative rounded-xl shadow-sm">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <span className="material-symbols-outlined text-gray-400 text-xl">lock</span>
              </div>
              <input id="password" name="password" type="password" required className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-zinc-600 rounded-xl leading-5 bg-gray-50 dark:bg-zinc-900 placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm dark:text-white transition-all" placeholder="••••••••" />
            </div>
            <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">Mínimo 8 caracteres</p>
          </div>
        </div>
        <div className="flex items-start mt-4">
          <div className="flex items-center h-5">
            <input id="terms" name="terms" type="checkbox" required className="focus:ring-primary h-4 w-4 text-primary border-gray-300 rounded cursor-pointer" />
          </div>
          <div className="ml-3 text-sm">
            <label htmlFor="terms" className="font-medium text-secondary-nav dark:text-gray-300">
              He leído y acepto los <a href="#" className="text-primary hover:text-orange-700 font-bold underline decoration-dotted">Términos y Condiciones</a> y la Política de Privacidad.
            </label>
          </div>
        </div>
        <div className="pt-2">
          <Link to="/" className="group relative w-full flex justify-center py-4 px-4 border border-transparent text-base font-bold rounded-full text-white bg-primary hover:bg-orange-700 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary shadow-lg shadow-orange-500/30 transform transition-all duration-200 hover:-translate-y-1">
            <span className="absolute left-0 inset-y-0 flex items-center pl-3">
              <span className="material-symbols-outlined text-white/80 group-hover:text-white transition-colors">check_circle</span>
            </span>
            Crear Cuenta
          </Link>
        </div>
        <div className="text-center mt-6 border-t border-gray-100 dark:border-zinc-700 pt-6">
          <p className="text-sm text-gray-600 dark:text-gray-400">
            ¿Ya tienes una cuenta?
            <Link to="/login" className="font-bold text-secondary-nav hover:text-primary dark:text-white dark:hover:text-primary transition-colors ml-1">
              Inicia Sesión aquí
            </Link>
          </p>
        </div>
      </form>
    </div>
  </div>
);

const Login = () => (
    <div className="flex-grow flex items-center justify-center p-4 sm:p-6 lg:p-8">
      <div className="w-full max-w-md bg-white dark:bg-zinc-900 rounded-2xl shadow-xl overflow-hidden border border-gray-100 dark:border-zinc-800">
        <div className="bg-secondary-nav p-8 text-center flex flex-col items-center justify-center">
          <div className="bg-white/10 p-3 rounded-full mb-4 inline-flex">
            <span className="material-symbols-outlined text-white text-4xl">pets</span>
          </div>
          <h1 className="text-xl font-bold text-white leading-tight">La Despensa de la Mascota</h1>
          <p className="text-sm text-white/80 font-light mt-1">por Tienda Buendía</p>
        </div>
        <div className="p-8 pt-10">
          <h2 className="text-2xl font-bold text-center text-navy dark:text-white mb-8">Bienvenido de nuevo</h2>
          <form className="space-y-6" action="#">
            <div>
              <label htmlFor="identifier" className="block text-sm font-medium text-navy dark:text-gray-300 mb-2 pl-1">Correo electrónico o celular</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-gray-400 text-xl">person</span>
                </div>
                <input id="identifier" name="identifier" type="text" required className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-zinc-600 rounded-xl leading-5 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all shadow-sm" placeholder="tu@correo.com o número de celular" />
              </div>
            </div>
            <div>
              <label htmlFor="password" className="block text-sm font-medium text-navy dark:text-gray-300 mb-2 pl-1">Contraseña</label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                  <span className="material-symbols-outlined text-gray-400 text-xl">lock</span>
                </div>
                <input id="password" name="password" type="password" required className="block w-full pl-10 pr-3 py-3 border border-gray-300 dark:border-zinc-600 rounded-xl leading-5 bg-white dark:bg-zinc-800 text-gray-900 dark:text-white placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary focus:border-primary sm:text-sm transition-all shadow-sm" placeholder="••••••••" />
              </div>
            </div>
            <div className="flex items-center justify-end">
              <a href="#" className="text-sm font-medium text-primary hover:text-red-700 transition-colors">
                ¿Olvidaste contraseña?
              </a>
            </div>
            <Link to="/" className="w-full flex justify-center py-3.5 px-4 border border-transparent rounded-xl shadow-lg text-base font-bold text-white bg-primary hover:bg-red-600 focus:outline-none focus:ring-2 focus:ring-offset-2 focus:ring-primary transition-all transform active:scale-95">
              Ingresar
            </Link>
          </form>
          <div className="mt-8 pt-6 border-t border-gray-100 dark:border-zinc-800 text-center">
            <p className="text-sm text-gray-600 dark:text-gray-400">
              ¿No tienes cuenta?
              <Link to="/register" className="font-bold text-navy dark:text-white hover:text-primary transition-colors ml-1">
                Regístrate
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
);

const Cart = () => {
  const { cart, removeFromCart, updateQuantity, cartTotal, addToCart } = useCart();
  const navigate = useNavigate();

  return (
    <main className="flex-grow w-full max-w-[1280px] mx-auto px-4 lg:px-10 py-6 lg:py-10 pb-40 lg:pb-12">
      <div className="mb-6 flex items-center gap-2 text-sm text-gray-500 dark:text-gray-400">
        <Link to="/" className="hover:text-secondary-nav dark:hover:text-white flex items-center gap-1 transition-colors">
          <span className="material-symbols-outlined text-lg">arrow_back</span>
          Seguir comprando
        </Link>
      </div>
      <h2 className="text-2xl lg:text-3xl font-bold text-secondary-nav dark:text-white mb-8">Carrito de Compras</h2>
      <div className="flex flex-col lg:flex-row gap-8 items-start">
        <div className="flex-1 w-full flex flex-col gap-4">
          {cart.length === 0 ? (
            <div className="text-center py-12 bg-white dark:bg-zinc-800 rounded-xl border border-gray-100 dark:border-zinc-700">
               <span className="material-symbols-outlined text-6xl text-gray-300">shopping_cart_off</span>
               <p className="text-gray-500 mt-4">Tu carrito está vacío</p>
               <Link to="/" className="inline-block mt-4 text-primary font-bold hover:underline">Ir a comprar</Link>
            </div>
          ) : (
            cart.map(item => (
              <div key={item.id} className="bg-white dark:bg-zinc-800 p-4 rounded-xl shadow-sm border border-gray-100 dark:border-zinc-700 flex gap-4 relative">
                <div className="w-24 h-24 sm:w-28 sm:h-28 shrink-0 bg-gray-100 dark:bg-zinc-700 rounded-lg overflow-hidden border border-gray-100 dark:border-zinc-600">
                  <div className="w-full h-full bg-cover bg-center" style={{ backgroundImage: `url('${item.image}')` }}></div>
                </div>
                <div className="flex-1 flex flex-col justify-between">
                  <div>
                    <div className="flex justify-between items-start gap-2">
                      <h3 className="font-bold text-secondary-nav dark:text-white text-base sm:text-lg leading-tight line-clamp-2">{item.name}</h3>
                      <button onClick={() => removeFromCart(item.id)} aria-label="Eliminar producto" className="text-gray-400 hover:text-red-500 transition-colors p-1">
                        <span className="material-symbols-outlined text-cta-orange">delete</span>
                      </button>
                    </div>
                    {item.description && <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">{item.description}</p>}
                  </div>
                  <div className="flex justify-between items-end mt-2">
                    <div className="flex items-center bg-gray-100 dark:bg-zinc-900 rounded-lg border border-gray-200 dark:border-zinc-700 h-9">
                      <button onClick={() => updateQuantity(item.id, -1)} className="w-8 h-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-l-lg transition-colors">
                        <span className="material-symbols-outlined text-sm font-bold">remove</span>
                      </button>
                      <input className="w-8 h-full bg-transparent text-center text-sm font-bold text-secondary-nav dark:text-white border-none p-0 focus:ring-0" type="text" value={item.quantity} readOnly />
                      <button onClick={() => updateQuantity(item.id, 1)} className="w-8 h-full flex items-center justify-center text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-zinc-700 rounded-r-lg transition-colors">
                        <span className="material-symbols-outlined text-sm font-bold">add</span>
                      </button>
                    </div>
                    <div className="flex flex-col items-end">
                      {item.originalPrice && <span className="text-xs text-gray-400 line-through">S/. {(item.originalPrice * item.quantity).toFixed(2)}</span>}
                      <span className="text-lg sm:text-xl font-bold text-cta-orange">S/. {(item.price * item.quantity).toFixed(2)}</span>
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}

          <div className="mt-8 pt-8 border-t border-gray-200 dark:border-zinc-700">
            <div className="flex items-center justify-between mb-6">
              <h3 className="text-xl font-bold text-secondary-nav dark:text-white flex items-center gap-2">
                <span className="material-symbols-outlined text-cta-orange">verified</span>
                ¡Lo más vendido!
              </h3>
              <a href="#" className="text-sm font-semibold text-cta-orange hover:text-orange-600 flex items-center gap-1 transition-colors">
                Ver todo <span className="material-symbols-outlined text-base">arrow_forward</span>
              </a>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-4 lg:gap-6">
              {PRODUCTS.slice(4, 7).map(product => (
                 <div key={product.id} onClick={() => addToCart(product)} className="bg-white dark:bg-zinc-800 rounded-xl p-3 sm:p-4 border border-gray-100 dark:border-zinc-700 shadow-sm hover:shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col h-full group cursor-pointer">
                 <div className="aspect-square rounded-lg bg-gray-100 dark:bg-zinc-700 overflow-hidden mb-3 relative">
                   <div className="w-full h-full bg-cover bg-center group-hover:scale-110 transition-transform duration-500" style={{ backgroundImage: `url('${product.image}')` }}></div>
                   {product.badge && <div className="absolute top-2 left-2 bg-secondary-nav text-white text-[10px] uppercase font-bold px-2 py-0.5 rounded shadow-sm">{product.badge}</div>}
                 </div>
                 <div className="flex-1 flex flex-col">
                   <h4 className="font-bold text-secondary-nav dark:text-white text-sm sm:text-base leading-tight line-clamp-2 mb-1 group-hover:text-cta-orange transition-colors">{product.name}</h4>
                   <p className="text-xs text-gray-400 mb-3">{product.category}</p>
                   <div className="mt-auto">
                     <div className="flex items-center gap-2 mb-3">
                       <span className="text-base sm:text-lg font-bold text-secondary-nav dark:text-white">S/. {product.price.toFixed(2)}</span>
                       {product.originalPrice && <span className="text-xs text-gray-400 line-through">S/. {product.originalPrice.toFixed(2)}</span>}
                     </div>
                     <button className="w-full bg-white dark:bg-zinc-800 border-2 border-cta-orange text-cta-orange hover:bg-cta-orange hover:text-white text-xs sm:text-sm font-bold py-2 rounded-lg transition-colors flex items-center justify-center gap-1.5">
                       <span className="material-symbols-outlined text-lg">add_shopping_cart</span>
                       Agregar
                     </button>
                   </div>
                 </div>
               </div>
              ))}
            </div>
          </div>
        </div>

        <div className="w-full lg:w-[380px] shrink-0 hidden lg:block">
          <div className="bg-white dark:bg-zinc-800 rounded-xl shadow-lg border border-gray-100 dark:border-zinc-700 sticky top-28 overflow-hidden">
            <div className="p-6 border-b border-gray-100 dark:border-zinc-700">
              <h3 className="font-bold text-xl text-secondary-nav dark:text-white">Resumen del Pedido</h3>
            </div>
            <div className="p-6 flex flex-col gap-4">
              <div className="flex justify-between text-gray-600 dark:text-gray-300 text-sm">
                <span>Subtotal ({cart.length} productos)</span>
                <span className="font-medium">S/. {cartTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300 text-sm">
                <span>Descuento por ofertas</span>
                <span className="font-medium text-cta-orange">- S/. 0.00</span>
              </div>
              <div className="flex justify-between text-gray-600 dark:text-gray-300 text-sm">
                <span>Envío estimado</span>
                <span className="text-gray-400 text-xs text-right max-w-[120px]">Calculado en el siguiente paso</span>
              </div>
              <div className="border-t border-dashed border-gray-200 dark:border-zinc-700 my-2"></div>
              <div className="flex justify-between items-center">
                <span className="font-bold text-lg text-secondary-nav dark:text-white">Total</span>
                <span className="font-bold text-2xl text-secondary-nav dark:text-white">S/. {cartTotal.toFixed(2)}</span>
              </div>
              <button onClick={() => navigate('/checkout')} className="w-full bg-cta-orange hover:bg-orange-600 text-white font-bold py-4 rounded-xl shadow-lg transition-transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-2 mt-4">
                <span>Ir a Pagar</span>
                <span className="material-symbols-outlined">arrow_forward</span>
              </button>
              <div className="flex items-center justify-center gap-2 mt-2 text-xs text-gray-400">
                <span className="material-symbols-outlined text-sm">lock</span>
                Pago 100% seguro
              </div>
            </div>
          </div>
        </div>
      </div>
      {/* Mobile Sticky Footer */}
      <div className="lg:hidden fixed bottom-0 left-0 right-0 bg-white dark:bg-zinc-900 border-t border-gray-200 dark:border-zinc-700 p-4 shadow-[0_-4px_16px_rgba(0,0,0,0.1)] z-40">
        <div className="max-w-[1280px] mx-auto flex flex-col gap-3">
            <div className="flex justify-between items-end">
                <span className="text-sm font-medium text-gray-500 dark:text-gray-400">Total ({cart.length} prod.)</span>
                <span className="text-xl font-black text-secondary-nav dark:text-white">S/. {cartTotal.toFixed(2)}</span>
            </div>
            <button onClick={() => navigate('/checkout')} className="w-full bg-cta-orange hover:bg-orange-600 text-white font-bold py-3.5 rounded-xl shadow-md flex items-center justify-center gap-2">
                <span>Ir a Pagar</span>
                <span className="material-symbols-outlined">arrow_forward</span>
            </button>
        </div>
      </div>
    </main>
  );
};

const Checkout = () => {
    const { cart, cartTotal } = useCart();
    const navigate = useNavigate();

    return (
    <main className="flex-grow layout-container px-4 md:px-10 py-8 max-w-[1280px] mx-auto w-full">
        <div className="flex flex-col lg:flex-row gap-8">
            <div className="flex-1 flex flex-col gap-6">
                <div className="flex flex-col gap-1">
                    <h1 className="text-navy dark:text-white text-3xl font-black leading-tight tracking-[-0.033em]">Finalizar Compra</h1>
                    <p className="text-gray-500 dark:text-gray-400 text-base font-normal">Completa tus datos para recibir tu pedido hoy mismo.</p>
                </div>
                <section className="bg-white dark:bg-[#2a2a2a] rounded-xl p-6 shadow-sm border border-[#f0f0f0] dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-primary/10 text-primary w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">1</div>
                        <h3 className="text-lg font-bold text-navy dark:text-white">Método de Entrega</h3>
                    </div>
                    <div className="bg-[#f4f0f0] dark:bg-gray-800 p-1.5 rounded-lg flex flex-col sm:flex-row mb-6">
                        <label className="flex-1 cursor-pointer mb-2 sm:mb-0">
                            <input className="peer sr-only" name="delivery_method" type="radio" value="pickup" />
                            <div className="h-full flex items-center justify-center gap-2 py-3 px-4 rounded-md text-sm font-medium text-gray-500 transition-all peer-checked:bg-white dark:peer-checked:bg-gray-700 peer-checked:text-primary peer-checked:shadow-sm ring-1 ring-transparent peer-checked:ring-gray-200 dark:peer-checked:ring-gray-600">
                                <span className="material-symbols-outlined text-[20px]">storefront</span>
                                <span>Recojo en Tienda Buendía</span>
                            </div>
                        </label>
                        <label className="flex-1 cursor-pointer">
                            <input defaultChecked className="peer sr-only" name="delivery_method" type="radio" value="delivery" />
                            <div className="h-full flex items-center justify-center gap-2 py-3 px-4 rounded-md text-sm font-medium text-gray-500 transition-all peer-checked:bg-white dark:peer-checked:bg-gray-700 peer-checked:text-primary peer-checked:shadow-sm ring-1 ring-transparent peer-checked:ring-gray-200 dark:peer-checked:ring-gray-600">
                                <span className="material-symbols-outlined text-[20px]">local_shipping</span>
                                <span>Delivery (Gratis &gt; S/ 50)</span>
                            </div>
                        </label>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex flex-col flex-1">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Departamento / Distrito</span>
                            <div className="relative">
                                <select className="w-full appearance-none rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 pr-10 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all">
                                    <option>Lima, San Juan de Lurigancho</option>
                                    <option>Lima, La Molina</option>
                                    <option>Lima, Miraflores</option>
                                </select>
                                <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 pointer-events-none">expand_more</span>
                            </div>
                        </label>
                        <label className="flex flex-col flex-1">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Dirección exacta</span>
                            <input className="w-full rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="Av. Próceres de la Independencia 123" type="text" />
                        </label>
                        <label className="flex flex-col md:col-span-2">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Referencia</span>
                            <input className="w-full rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" placeholder="Ej: Portón negro, frente al parque, casa de 3 pisos" required type="text" />
                        </label>
                    </div>
                </section>
                <section className="bg-white dark:bg-[#2a2a2a] rounded-xl p-6 shadow-sm border border-[#f0f0f0] dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-primary/10 text-primary w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">2</div>
                        <h3 className="text-lg font-bold text-navy dark:text-white">Datos de Contacto</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <label className="flex flex-col flex-1">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Nombres</span>
                            <input className="w-full rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" type="text" defaultValue="Juan Alberto" />
                        </label>
                        <label className="flex flex-col flex-1">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Apellidos</span>
                            <input className="w-full rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" type="text" defaultValue="Pérez Rodriguez" />
                        </label>
                        <label className="flex flex-col flex-1">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Celular</span>
                            <input className="w-full rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" type="tel" defaultValue="987 654 321" />
                        </label>
                        <label className="flex flex-col flex-1">
                            <span className="text-navy dark:text-gray-300 text-sm font-medium pb-1.5">Correo Electrónico</span>
                            <input className="w-full rounded-lg border border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 text-navy dark:text-white h-12 px-4 placeholder:text-gray-400 focus:ring-2 focus:ring-primary/20 focus:border-primary outline-none transition-all" type="email" defaultValue="juan.perez@gmail.com" />
                        </label>
                    </div>
                </section>
                <section className="bg-white dark:bg-[#2a2a2a] rounded-xl p-6 shadow-sm border border-[#f0f0f0] dark:border-gray-700">
                    <div className="flex items-center gap-3 mb-6">
                        <div className="bg-primary/10 text-primary w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm">3</div>
                        <h3 className="text-lg font-bold text-navy dark:text-white">Método de Pago</h3>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                        <label className="relative cursor-pointer group">
                            <input defaultChecked className="peer sr-only" name="payment_method" type="radio" value="yape" />
                            <div className="h-full p-4 rounded-xl border-2 border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5 transition-all flex flex-col items-center justify-center text-center gap-3">
                                <div className="bg-purple-100 p-2 rounded-lg">
                                    <span className="material-symbols-outlined text-purple-600 text-3xl">qr_code_scanner</span>
                                </div>
                                <div>
                                    <p className="font-bold text-navy dark:text-white">YAPE / PLIN</p>
                                    <p className="text-xs text-gray-500">Escanea y paga</p>
                                </div>
                                <div className="absolute top-3 right-3 opacity-0 peer-checked:opacity-100 text-primary transition-opacity">
                                    <span className="material-symbols-outlined filled">check_circle</span>
                                </div>
                            </div>
                        </label>
                        <label className="relative cursor-pointer group">
                            <input className="peer sr-only" name="payment_method" type="radio" value="card" />
                            <div className="h-full p-4 rounded-xl border-2 border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5 transition-all flex flex-col items-center justify-center text-center gap-3">
                                <div className="bg-blue-100 p-2 rounded-lg">
                                    <span className="material-symbols-outlined text-blue-600 text-3xl">credit_card</span>
                                </div>
                                <div>
                                    <p className="font-bold text-navy dark:text-white">Tarjeta</p>
                                    <p className="text-xs text-gray-500">Crédito o Débito</p>
                                </div>
                                <div className="absolute top-3 right-3 opacity-0 peer-checked:opacity-100 text-primary transition-opacity">
                                    <span className="material-symbols-outlined filled">check_circle</span>
                                </div>
                            </div>
                        </label>
                        <label className="relative cursor-pointer group">
                            <input className="peer sr-only" name="payment_method" type="radio" value="cash" />
                            <div className="h-full p-4 rounded-xl border-2 border-[#e5dcdc] dark:border-gray-600 bg-white dark:bg-gray-800 hover:border-primary/50 peer-checked:border-primary peer-checked:bg-primary/5 transition-all flex flex-col items-center justify-center text-center gap-3">
                                <div className="bg-green-100 p-2 rounded-lg">
                                    <span className="material-symbols-outlined text-green-600 text-3xl">payments</span>
                                </div>
                                <div>
                                    <p className="font-bold text-navy dark:text-white">Efectivo</p>
                                    <p className="text-xs text-gray-500">Contraentrega</p>
                                </div>
                                <div className="absolute top-3 right-3 opacity-0 peer-checked:opacity-100 text-primary transition-opacity">
                                    <span className="material-symbols-outlined filled">check_circle</span>
                                </div>
                            </div>
                        </label>
                    </div>
                    <div className="mt-6 p-4 bg-yellow-50 dark:bg-yellow-900/10 border border-yellow-100 dark:border-yellow-900/30 rounded-lg flex gap-3">
                        <span className="material-symbols-outlined text-yellow-600 mt-0.5">info</span>
                        <div>
                            <p className="text-sm text-yellow-800 dark:text-yellow-200 font-medium">Instrucciones para Yape/Plin</p>
                            <p className="text-sm text-yellow-700 dark:text-yellow-300/80 mt-1">Al confirmar tu pedido, te mostraremos el código QR. Tu pedido se procesará una vez envíes la captura del pago al WhatsApp.</p>
                        </div>
                    </div>
                </section>
            </div>
            <div className="lg:w-[380px] flex-shrink-0">
                <div className="sticky top-24 flex flex-col gap-4">
                    <div className="bg-white dark:bg-[#2a2a2a] rounded-xl shadow-lg border border-[#f0f0f0] dark:border-gray-700 overflow-hidden">
                        <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-navy">
                            <h3 className="font-bold text-lg text-white">Resumen de tu Pedido</h3>
                        </div>
                        <div className="p-5 flex flex-col gap-4 max-h-[300px] overflow-y-auto">
                           {cart.map(item => (
                             <div key={item.id} className="flex gap-3">
                                <div className="w-16 h-16 rounded-lg bg-gray-100 flex-shrink-0 bg-cover bg-center border border-gray-200" style={{ backgroundImage: `url('${item.image}')` }}></div>
                                <div className="flex flex-col flex-1">
                                    <span className="text-sm font-bold text-navy dark:text-white line-clamp-2">{item.name}</span>
                                    <div className="flex justify-between items-center mt-auto">
                                        <span className="text-xs text-gray-500">Cant: {item.quantity}</span>
                                        <span className="text-sm font-bold text-primary">S/ {(item.price * item.quantity).toFixed(2)}</span>
                                    </div>
                                </div>
                            </div>
                           ))}
                        </div>
                        <div className="h-px bg-gray-100 dark:bg-gray-700 mx-5"></div>
                        <div className="p-5 pb-0">
                            <div className="flex gap-2">
                                <input className="flex-1 text-sm border border-gray-300 dark:border-gray-600 rounded-lg px-3 py-2 bg-transparent focus:outline-none focus:border-primary" placeholder="Código de cupón" type="text" />
                                <button className="text-sm font-bold text-navy hover:text-primary px-3 py-2 bg-gray-100 dark:bg-gray-700 rounded-lg transition-colors">Aplicar</button>
                            </div>
                        </div>
                        <div className="p-5 flex flex-col gap-2 text-sm">
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>Subtotal</span>
                                <span>S/ {cartTotal.toFixed(2)}</span>
                            </div>
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>Envío</span>
                                <span className="text-green-600 font-medium">Gratis</span>
                            </div>
                            <div className="flex justify-between text-gray-600 dark:text-gray-400">
                                <span>IGV (18%)</span>
                                <span>S/ {(cartTotal * 0.18).toFixed(2)}</span>
                            </div>
                            <div className="h-px bg-gray-200 dark:bg-gray-700 my-2"></div>
                            <div className="flex justify-between items-end">
                                <span className="font-bold text-lg text-navy dark:text-white">Total a Pagar</span>
                                <span className="font-black text-2xl text-navy dark:text-white">S/ {(cartTotal + (cartTotal * 0.18)).toFixed(2)}</span>
                            </div>
                        </div>
                        <div className="p-5 pt-0">
                            <button onClick={() => navigate('/confirmation')} className="w-full bg-[#FF4500] hover:bg-[#CC3700] text-white font-bold py-4 rounded-xl shadow-lg shadow-orange-500/30 transition-all active:scale-[0.98] flex items-center justify-center gap-2">
                                <span>Confirmar Pedido</span>
                                <span className="material-symbols-outlined text-lg">arrow_forward</span>
                            </button>
                            <p className="text-center text-xs text-gray-400 mt-3 flex items-center justify-center gap-1">
                                <span className="material-symbols-outlined text-sm">lock</span>
                                Tus datos están protegidos por SSL
                            </p>
                        </div>
                    </div>
                    <div className="bg-white dark:bg-[#2a2a2a] rounded-xl p-4 shadow-sm border border-[#f0f0f0] dark:border-gray-700 flex items-center gap-4">
                        <div className="size-10 rounded-full bg-green-100 flex items-center justify-center text-green-600">
                            <span className="material-symbols-outlined">support_agent</span>
                        </div>
                        <div>
                            <p className="text-sm font-bold text-navy dark:text-white">¿Necesitas ayuda?</p>
                            <a className="text-xs text-gray-500 hover:text-primary underline" href="#">Contáctanos por WhatsApp</a>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    </main>
    );
};

const Confirmation = () => (
    <main className="flex-grow flex items-center justify-center p-4 lg:p-8">
        <div className="w-full max-w-md bg-white dark:bg-zinc-800 rounded-3xl shadow-xl overflow-hidden border border-gray-100 dark:border-zinc-700">
            <div className="h-2 w-full bg-gradient-to-r from-whatsapp to-emerald-400"></div>
            <div className="p-8 flex flex-col items-center text-center">
                <div className="mb-6 relative">
                    <div className="absolute inset-0 bg-green-100 dark:bg-green-900/30 rounded-full scale-150 animate-pulse"></div>
                    <span className="material-symbols-outlined text-whatsapp text-8xl relative z-10 drop-shadow-sm">check_circle</span>
                </div>
                <h1 className="text-3xl font-black text-secondary-nav dark:text-white mb-2 tracking-tight">¡Pedido Registrado!</h1>
                <div className="bg-blue-50 dark:bg-blue-900/20 px-4 py-1.5 rounded-full mb-8 border border-blue-100 dark:border-blue-800">
                    <span className="text-sm font-bold text-secondary-nav dark:text-blue-200">Orden #12345</span>
                </div>
                <div className="w-full bg-gray-50 dark:bg-zinc-700/50 rounded-xl p-6 mb-8 border border-gray-100 dark:border-zinc-700">
                    <p className="text-lg text-secondary-nav dark:text-gray-200 font-medium mb-3 leading-snug">
                        Tu pedido <span className="font-bold">#12345</span> está listo.
                    </p>
                    <p className="text-secondary-nav dark:text-gray-300 text-sm leading-relaxed opacity-90">
                        Para procesar el envío, envía la constancia de tu <span className="font-bold text-primary">Yape/Plin</span> a nuestro WhatsApp ahora.
                    </p>
                </div>
                <div className="w-full space-y-4">
                    <button className="w-full group bg-whatsapp hover:bg-[#1ebc57] text-white py-4 px-6 rounded-xl font-bold shadow-lg shadow-green-200 dark:shadow-none transition-all transform hover:-translate-y-0.5 active:translate-y-0 flex items-center justify-center gap-3">
                        <svg className="w-6 h-6 fill-current" viewBox="0 0 16 16" xmlns="http://www.w3.org/2000/svg">
                            <path d="M13.601 2.326A7.854 7.854 0 0 0 7.994 0C3.627 0 .068 3.558.064 7.926c0 1.399.366 2.76 1.057 3.965L0 16l4.204-1.102a7.933 7.933 0 0 0 3.79.965h.004c4.368 0 7.926-3.558 7.93-7.93A7.898 7.898 0 0 0 13.6 2.326zM7.994 14.521a6.573 6.573 0 0 1-3.356-.92l-.24-.144-2.494.654.666-2.433-.156-.251a6.56 6.56 0 0 1-1.007-3.505c0-3.626 2.957-6.584 6.591-6.584a6.56 6.56 0 0 1 4.66 1.931 6.557 6.557 0 0 1 1.928 4.66c-.004 3.639-2.961 6.592-6.592 6.592zm3.615-4.934c-.197-.099-1.17-.578-1.353-.646-.182-.065-.315-.099-.445.099-.133.197-.513.646-.627.775-.114.133-.232.148-.43.05-.197-.1-.836-.308-1.592-.985-.59-.525-.985-1.175-1.103-1.372-.114-.198-.011-.304.088-.403.087-.088.197-.232.296-.346.1-.114.133-.198.198-.33.065-.134.034-.248-.015-.347-.05-.099-.445-1.076-.612-1.47-.16-.389-.323-.335-.445-.34-.114-.007-.247-.007-.38-.007a.729.729 0 0 0-.529.247c-.182.198-.691.677-.691 1.654 0 .977.71 1.916.81 2.049.098.133 1.394 2.132 3.383 2.992.47.205.84.326 1.129.418.475.152.904.129 1.246.08.38-.058 1.171-.48 1.338-.943.164-.464.164-.86.114-.943-.049-.084-.182-.133-.38-.232z"></path>
                        </svg>
                        <span>Enviar Constancia</span>
                    </button>
                    <Link to="/" className="w-full bg-white dark:bg-transparent border-2 border-secondary-nav hover:bg-secondary-nav hover:text-white text-secondary-nav dark:text-white dark:border-white dark:hover:bg-white dark:hover:text-zinc-900 py-3.5 px-6 rounded-xl font-bold transition-colors flex items-center justify-center">
                        Volver a la Tienda
                    </Link>
                </div>
            </div>
            <div className="bg-gray-50 dark:bg-zinc-900/50 p-4 text-center border-t border-gray-100 dark:border-zinc-700">
                <p className="text-xs text-gray-500 dark:text-gray-400">
                    ¿Dudas? Escríbenos a <span className="text-secondary-nav dark:text-gray-300 font-semibold">hola@tiendabuendia.pe</span>
                </p>
            </div>
        </div>
    </main>
);

const Layout = () => {
    return (
        <>
            <Header />
            <Outlet />
            <Footer />
        </>
    )
}

const App = () => {
  return (
    <CartProvider>
      <HashRouter>
        <Routes>
          <Route path="/" element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="/cart" element={<Cart />} />
            <Route path="/checkout" element={<Checkout />} />
            <Route path="/confirmation" element={<Confirmation />} />
          </Route>
          {/* Auth pages standalone */}
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
        </Routes>
      </HashRouter>
    </CartProvider>
  );
};

export default App;