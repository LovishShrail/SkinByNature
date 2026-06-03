import { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { ArrowRight, Star, ChevronDown, Sparkles, Shield, HeartHandshake, Leaf } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import ProductCard from '../components/ProductCard';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

// Animated Separator with Golden Leaf Motif
const BotanicalSeparator = () => (
  <div className="flex items-center justify-center space-x-4 max-w-lg mx-auto py-12">
    <div className="h-px bg-linear-to-r from-transparent to-brand-green/15 grow" />
    <motion.div
      animate={{ rotate: [0, 10, -10, 0] }}
      transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
    >
      <Leaf className="w-4 h-4 text-brand-gold/60 stroke-[1.2]" />
    </motion.div>
  </div>
);


// Inline custom Instagram SVG Icon for absolute compatibility
const InstagramIcon = ({ className }) => (
  <svg 
    className={className} 
    viewBox="0 0 24 24" 
    fill="none" 
    stroke="currentColor" 
    strokeWidth="1.5" 
    strokeLinecap="round" 
    strokeLinejoin="round"
  >
    <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
    <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
    <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
  </svg>
);


export default function Home({ onQuickView, addToast }) {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeFaq, setActiveFaq] = useState(null);
  const navigate = useNavigate();
  
  const [instagramPosts, setInstagramPosts] = useState([
    {
      image: 'https://images.unsplash.com/photo-1608248597279-f99d160bfcbc?auto=format&fit=crop&q=80&w=400',
      link: 'https://www.instagram.com/p/DYrOFy9B9QM/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
      caption: 'Micro-batches of our botanical soaps made fresh daily! 🌿🧼'
    },
    {
      image: 'https://images.unsplash.com/photo-1620916566398-39f1143ab7be?auto=format&fit=crop&q=80&w=400',
      link: 'https://www.instagram.com/p/DYmXThHJHHJ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
      caption: 'Dewy mornings with the nourishing Apricot Kernel Serum. 🍑✨'
    },
    {
      image: 'https://images.unsplash.com/photo-1556228720-195a672e8a03?auto=format&fit=crop&q=80&w=400',
      link: 'https://www.instagram.com/p/DYrOFy9B9QM/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
      caption: 'Hand-milled luxury, preserving cellular botanical nutrients. 🌸'
    },
    {
      image: 'https://images.unsplash.com/photo-1601049541289-9b1b7bbbfe19?auto=format&fit=crop&q=80&w=400',
      link: 'https://www.instagram.com/p/DYmXThHJHHJ/?utm_source=ig_web_copy_link&igsh=MzRlODBiNWFlZA==',
      caption: 'Gentle on skin, kind to nature. Botanical care, fresh batch luxury. 🌿🛁'
    }
  ]);

  // Load featured products
  useEffect(() => {
    const fetchFeatured = async () => {
      try {
        const response = await fetch(`${API_URL}/products?featured=true`);
        const data = await response.json();
        if (data.success) {
          setFeaturedProducts(data.data.slice(0, 3));
        }
      } catch (err) {
        console.error(err);
      } finally {
        setLoading(false);
      }
    };
    fetchFeatured();
  }, []);

  // Fetch aesthetic Instagram feed from database
  useEffect(() => {
    const fetchInstagramFeed = async () => {
      try {
        const response = await fetch(`${API_URL}/instagram`);
        const data = await response.json();
        if (data.success && data.data && data.data.length > 0) {
          setInstagramPosts(data.data.slice(0, 4));
        }
      } catch (err) {
        console.error('Failed to retrieve aesthetic feed:', err);
      }
    };
    fetchInstagramFeed();
  }, []);

  const trustBadges = [
    { icon: Leaf, title: '100% Handmade', desc: 'Sourced and crafted by hand in fresh batches' },
    { icon: Sparkles, title: 'Natural Actives', desc: 'Infused with active botanicals & plant enzymes' },
    { icon: Shield, title: 'Secure Payments', desc: 'Razorpay SSL protection & COD options' },
    { icon: HeartHandshake, title: 'Gentle Care', desc: 'No parabens, artificial sulphates, or silicones' },
  ];

  const testimonials = [
    { quote: "The D-Tan soap cleared my sun spots and tanned neck within just 10 days! It leaves the skin feeling extremely fresh, smooth, and naturally brightened.", author: "Aditi Sharma", rating: 5, category: "Verified D-Tan Soap User" },
    { quote: "Absolutely in love with the Apricot Serum! I press 3 drops into my skin at night, and I wake up with this beautiful, plump, translucent dewiness.", author: "Meera Sen", rating: 5, category: "Verified Apricot Serum User" },
    { quote: "Their Rice Soap is so soft and milky. It created a rich, luxurious foam that cleanses without giving that dry, tight feeling. Daily staple now!", author: "Rhea Kapoor", rating: 5, category: "Verified Rice Soap User" },
  ];

  const faqs = [
    { q: "Are your products 100% organic and natural?", a: "Yes. All our products are crafted by hand using organic extracts, cold-pressed oils, virgin butters, and therapeutic plant essences. We do not use parabens, sulfates, synthetic fragrances, or harsh artificial preservatives." },
    { q: "How long does a batch stay fresh?", a: "Since our formulations are handmade with botanical extracts and minimal mild organic food-grade preservatives, our soaps have a shelf life of 12 months, and our serums/lip balms have a shelf life of 8-10 months. Store in a cool, dry place." },
    { q: "Do you offer Cash on Delivery (COD)?", a: "For now, we accept secure online payments via cards and UPI through Razorpay with free delivery for all orders above ₹700 (and a flat ₹79 delivery fee for orders under ₹700). Cash on Delivery is temporarily disabled." },
    { q: "When will my order ship?", a: "Since all items are handcrafted in fresh micro-batches to ensure potency, orders are processed within 24-48 hours. Shipping takes 3-5 business days depending on your location." },
  ];



  // Framer Motion Variants
  const staggerContainer = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.12, delayChildren: 0.1 }
    }
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 35 },
    visible: {
      opacity: 1,
      y: 0,
      transition: { type: 'spring', stiffness: 70, damping: 14 }
    }
  };

  return (
    <div className="space-y-24 overflow-x-hidden pb-12">

      {/* 1. Immersive Hero Section */}
      <section className="relative min-h-[90vh] flex items-center justify-center bg-brand-cream/65 py-19 px-4 md:px-8 overflow-hidden border-b border-brand-green/5">

        {/* Floating Botanical Background Blobs */}
        <motion.div
          animate={{ y: [0, -20, 0], rotate: [0, 5, 0] }}
          transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute -top-12 -left-12 w-64 h-64 bg-brand-soft/20 rounded-full blur-3xl z-0"
        />
        <motion.div
          animate={{ y: [0, 25, 0], rotate: [0, -8, 0] }}
          transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
          className="absolute -bottom-20 -right-20 w-80 h-80 bg-brand-gold/5 rounded-full blur-3xl z-0"
        />

        {/* Background Image */}
        <div className="absolute inset-0 z-0 opacity-20">
          <img
            src="https://images.unsplash.com/photo-1546554137-f86b9593a222?auto=format&fit=crop&q=80&w=1200"
            alt=""
            className="w-full h-full object-cover filter brightness-[0.95]"
          />
        </div>

        {/* Glassmorphic Hero Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 30 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          transition={{ duration: 1, ease: [0.16, 1, 0.3, 1] }}
          className="max-w-4xl mx-auto z-10 text-center space-y-6 md:space-y-3.5 p-8 md:p-16 bg-white/45 backdrop-blur-md rounded-[2.5rem] shadow-premium border border-white/70"
        >
          {/* Brand Logo in Hero */}
          {/* <motion.img 
            initial={{ opacity: 0, y: -10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8 }}
            src="/Logo.svg" 
            alt="Skin by Nature Logo" 
            className="w-16 h-16 md:w-20 md:h-20 object-contain mx-auto mb-2" 
          /> */}

          {/* Eyebrow label */}
          <motion.span
            initial={{ opacity: 0, letterSpacing: "0.15em" }}
            animate={{ opacity: 1, letterSpacing: "0.3em" }}
            transition={{ duration: 1.2, delay: 0.3 }}
            className="inline-block text-[10px] md:text-xs uppercase font-bold tracking-[0.3em] text-brand-gold"
          >
            Handmilled Skincare Secrets
          </motion.span>

          {/* ✅ FIXED: bg-gradient-to-r (was bg-linear-to-r) + removed via-brand-green for visible gold */}
          <h1 className="font-serif text-5xl md:text-7xl text-brand-green tracking-wide leading-tight select-none">
            Natural Care.{" "}
            <br />
            <span
              style={{
                background:
                  "linear-gradient(90deg,#1F3A24 0%,#1F3A24 20%,#C8A96B 100%)",
                WebkitBackgroundClip: "text",
                WebkitTextFillColor: "transparent",
              }}
            >
              Healthy Glow.
            </span>
          </h1>

          {/* Body copy */}
          <p className="text-xs md:text-base text-brand-dark/85 font-light max-w-xl mx-auto leading-relaxed">
            Handmade botanical skincare designed to nourish naturally. Experience
            premium formulas loaded with plant enzymes, pure cold-pressed oils,
            and healing herbal extracts.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 pt-6">
            <motion.button
              whileHover={{ scale: 1.03, boxShadow: "0 10px 25px rgba(31,58,36,0.2)" }}
              whileTap={{ scale: 0.98 }}
              onClick={() => navigate("/shop")}
              className="btn-green w-full sm:w-auto flex items-center justify-center space-x-2 font-bold shadow-lg text-xs py-3.5 px-8 cursor-pointer"
            >
              <span>Shop Collection</span>
              <ArrowRight className="w-4 h-4 stroke-2" />
            </motion.button>

            <motion.a
              whileHover={{ scale: 1.03, backgroundColor: "rgba(31,58,36,0.03)" }}
              whileTap={{ scale: 0.98 }}
              href="#brand-story"
              className="btn-outline w-full sm:w-auto text-xs font-bold py-3.5 px-8"
            >
              Brand Story
            </motion.a>
          </div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          className="absolute bottom-6 left-1/2 -translate-x-1/2 flex flex-col items-center space-y-1.5 opacity-50 cursor-pointer select-none"
          onClick={() => {
            document.getElementById("trust-section")?.scrollIntoView({ behavior: "smooth" });
          }}
        >
          <span className="text-[8px] uppercase tracking-[0.2em] font-semibold text-brand-green/70">
            Scroll Down
          </span>
          <div className="w-[1.5px] h-8 bg-gradient-to-b from-brand-green to-transparent rounded-full" />
        </motion.div>

      </section>

      {/* 2. Trust Badges Section */}
      <section id="trust-section" className="max-w-7xl mx-auto px-6 md:px-8">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-80px" }}
          className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-6 md:gap-8"
        >
          {trustBadges.map((badge, i) => {
            const IconComp = badge.icon;
            return (
              <motion.div
                key={i}
                variants={fadeInUp}
                whileHover={{ y: -8, boxShadow: "0 15px 35px rgba(31,58,36,0.06)", borderColor: "rgba(31,58,36,0.15)" }}
                className="bg-white p-6 rounded-3xl border border-brand-green/5 shadow-sm text-center flex flex-col items-center space-y-3 transition-all duration-300 group"
              >
                <div className="p-3 bg-brand-cream rounded-2xl text-brand-gold group-hover:bg-brand-green group-hover:text-brand-cream transition-colors duration-500">
                  <IconComp className="w-5 h-5 stroke-[1.5]" />
                </div>
                <h3 className="font-serif text-base text-brand-green font-semibold leading-tight">{badge.title}</h3>
                <p className="text-[11px] md:text-xs text-brand-dark/65 font-light leading-relaxed">{badge.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </section>

      <BotanicalSeparator />

      {/* 3. Featured Products Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 25 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
          className="text-center space-y-2"
        >
          <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Our Bestselling Batches</span>
          <h2 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold leading-tight">Handcrafted Favorites</h2>
          <p className="text-xs md:text-sm text-brand-dark/60 font-light max-w-sm mx-auto leading-relaxed">Freshly made soaps, organic scrubs, and active face serums.</p>
        </motion.div>

        {loading ? (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[1, 2, 3].map(i => (
              <div key={i} className="aspect-[4/5] bg-white rounded-3xl skeleton border border-brand-green/5 shadow-premium" />
            ))}
          </div>
        ) : (
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-50px" }}
            className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6 md:gap-8"
          >
            {featuredProducts.map((product, i) => (
              <motion.div key={i} variants={fadeInUp}>
                <ProductCard
                  product={product}
                  onQuickView={onQuickView}
                  addToast={addToast}
                />
              </motion.div>
            ))}
          </motion.div>
        )}

        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="flex justify-center pt-4"
        >
          <Link to="/shop" className="group text-xs uppercase tracking-[0.2em] text-brand-green hover:text-brand-gold font-bold flex items-center space-x-2 transition-all">
            <span>Explore All Products</span>
            <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
          </Link>
        </motion.div>
      </section>

      {/* 4. Brand Story Section (Parallax visual layout) */}
      <section id="brand-story" className="bg-white border-y border-brand-green/5 py-20 md:py-28 relative overflow-hidden">

        {/* Soft decorative visual blur */}
        <div className="absolute top-1/2 left-0 -translate-y-1/2 w-96 h-96 bg-brand-soft/20 rounded-full blur-3xl z-0 opacity-40" />

        <div className="max-w-7xl mx-auto px-6 md:px-8 grid grid-cols-1 md:grid-cols-2 gap-12 md:gap-16 items-center relative z-10">

          {/* Visual Left */}
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="aspect-[4/3] bg-brand-cream rounded-[2.5rem] overflow-hidden relative shadow-premium border border-brand-green/5 group"
          >
            <img
              src="/soaps.png"
              alt="Handmade Botanical Soaps"
              className="w-full h-full object-cover transition-transform duration-[1200ms] group-hover:scale-105"
            />
            <div className="absolute inset-0 bg-brand-green/10 group-hover:bg-transparent transition-colors duration-700" />
          </motion.div>

          {/* Details Right */}
          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="space-y-6"
          >
            <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Nourish Naturally</span>
            <h2 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold leading-tight">
              Skin by Nature creates handmade skincare focused on gentle care & glowing skin.
            </h2>
            <p className="text-xs md:text-sm text-brand-dark/75 font-light leading-relaxed">
              Our journey began out of a simple, personal search for skin care that didn't rely on harsh synthetic chemicals. 
              Frustrated by commercial soaps loaded with artificial toxins, we set out to create a truly clean alternative—handcrafting small, 
              pure batches using wild turmeric, gram flour, and apricot kernels for ourselves and close friends. The immediate glowing results spoke for themselves, 
              and word quickly spread organically from DM to DM.
            </p>
            <p className="text-xs md:text-sm text-brand-dark/75 font-light leading-relaxed">
              Today, our promise remains unchanged: every bar of soap is hand-milled, every serum bottle is handfilled in small batches, preserving cellular nutrients and delivering natural botanical pampering.
            </p>
            <div className="pt-2">
              <motion.button
                whileHover={{ scale: 1.03 }}
                whileTap={{ scale: 0.98 }}
                onClick={() => navigate('/shop')}
                className="btn-green text-xs font-bold py-3.5 px-8 cursor-pointer"
              >
                Discover Our Craft
              </motion.button>
            </div>
          </motion.div>

        </div>
      </section>

      {/* 5. Glowing Testimonials Section */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 space-y-12">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-2"
        >
          <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Love from our Community</span>
          <h2 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold leading-tight">Glowing Testimonials</h2>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8"
        >
          {testimonials.map((test, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              whileHover={{ y: -8, boxShadow: "0 20px 40px rgba(199, 169, 107, 0.1)", borderColor: "rgba(199, 169, 107, 0.25)" }}
              className="bg-white p-8 rounded-3xl border border-brand-green/5 shadow-sm flex flex-col justify-between space-y-6 transition-all duration-300 group"
            >
              <div className="space-y-4">
                <div className="flex text-brand-gold space-x-0.5">
                  {[...Array(test.rating)].map((_, idx) => (
                    <Star key={idx} className="w-3.5 h-3.5 fill-current stroke-none" />
                  ))}
                </div>
                <p className="text-xs md:text-sm text-brand-dark/80 font-light leading-relaxed italic">
                  "{test.quote}"
                </p>
              </div>

              <div className="border-t border-brand-green/5 pt-4 flex items-center space-x-3">
                <div className="w-9 h-9 bg-brand-cream rounded-full flex items-center justify-center text-brand-green font-serif font-bold text-sm select-none shadow-sm group-hover:bg-brand-gold group-hover:text-white transition-colors duration-500">
                  {test.author[0]}
                </div>
                <div className="flex flex-col">
                  <span className="text-xs font-semibold text-brand-green leading-snug">{test.author}</span>
                  <span className="text-[10px] text-brand-dark/45 leading-none">{test.category}</span>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <BotanicalSeparator />

      {/* 6. Instagram simulated Aesthetic posts */}
      <section className="max-w-7xl mx-auto px-6 md:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="flex flex-col md:flex-row items-center justify-between gap-6"
        >
          <div className="text-center md:text-left space-y-1">
            <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">@skinbynature.in</span>
            <h2 className="font-serif text-2xl md:text-4xl text-brand-green font-semibold">Our Instagram Aesthetic</h2>
          </div>
          <motion.a
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            href="https://www.instagram.com/skinbynature.in/"
            target="_blank"
            rel="noreferrer"
            className="btn-outline py-2.5 px-8 rounded-full text-xs font-bold shrink-0 cursor-pointer"
          >
            Follow on Instagram
          </motion.a>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-2 md:grid-cols-4 gap-4"
        >
          {instagramPosts.map((post, i) => (
            <motion.a
              key={i}
              href={post.link}
              target="_blank"
              rel="noopener noreferrer"
              variants={fadeInUp}
              className="aspect-square bg-brand-cream rounded-3xl overflow-hidden relative group cursor-pointer shadow-sm border border-brand-green/5 block"
            >
              <img
                src={post.image}
                alt={post.caption}
                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
              />
              <div className="absolute inset-0 bg-brand-green/75 opacity-0 group-hover:opacity-100 transition-all duration-300 flex flex-col items-center justify-center p-4 text-center text-brand-cream space-y-2">
                <InstagramIcon className="w-6 h-6 text-brand-gold stroke-[1.5]" />
                <p className="text-[10px] md:text-xs font-light line-clamp-3 leading-relaxed">
                  {post.caption}
                </p>
                <span className="text-[9px] uppercase tracking-wider font-semibold text-brand-gold pt-1">
                  View Post
                </span>
              </div>
            </motion.a>
          ))}
        </motion.div>
      </section>

      {/* 7. FAQ Section */}
      <section className="max-w-3xl mx-auto px-6 md:px-8 space-y-8">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="text-center space-y-2"
        >
          <span className="text-[10px] uppercase tracking-[0.25em] font-semibold text-brand-gold">Got Questions?</span>
          <h2 className="font-serif text-3xl md:text-5xl text-brand-green font-semibold leading-tight">Common Queries</h2>
        </motion.div>

        <div className="space-y-4">
          {faqs.map((faq, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 15 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: i * 0.08 }}
              className="bg-white rounded-2xl border border-brand-green/5 shadow-sm overflow-hidden"
            >
              <button
                onClick={() => setActiveFaq(activeFaq === i ? null : i)}
                className="w-full py-5 px-6 text-left flex justify-between items-center text-brand-green font-serif text-xs md:text-sm font-semibold select-none cursor-pointer hover:bg-brand-cream/10 transition-colors"
              >
                <span>{faq.q}</span>
                <motion.div
                  animate={{ rotate: activeFaq === i ? 180 : 0 }}
                  transition={{ duration: 0.3 }}
                >
                  <ChevronDown className="w-4 h-4 text-brand-gold stroke-[2]" />
                </motion.div>
              </button>

              <AnimatePresence initial={false}>
                {activeFaq === i && (
                  <motion.div
                    key="content"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: "auto", opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.3, ease: "easeInOut" }}
                    className="overflow-hidden border-t border-brand-green/5"
                  >
                    <p className="p-6 text-xs md:text-sm text-brand-dark/70 font-light leading-relaxed bg-brand-cream/15">
                      {faq.a}
                    </p>
                  </motion.div>
                )}
              </AnimatePresence>
            </motion.div>
          ))}
        </div>
      </section>

    </div>
  );
}
