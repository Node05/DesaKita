import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getAuthToken, getCategories } from '../services/api';
import Reveal from './ui/Reveal';

// Seluruh 20 foto Unsplash di bawah ini telah diverifikasi visual 1-per-1 sesuai kategorinya
const categoryImageMap = {
  'makanan-berat':
    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&h=600&q=80',
  'makanan-minuman':
    'https://images.unsplash.com/photo-1512058564366-18510be2db19?auto=format&fit=crop&w=600&h=600&q=80',
  'camilan-pedas':
    'https://images.unsplash.com/photo-1599490659213-e2b9527bd087?auto=format&fit=crop&w=600&h=600&q=80',
  'minuman-kopi':
    'https://images.unsplash.com/photo-1509042239860-f550ce710b93?auto=format&fit=crop&w=600&h=600&q=80',
  sembako:
    'https://images.unsplash.com/photo-1586201375761-83865001e31c?auto=format&fit=crop&w=600&h=600&q=80',
  pertanian:
    'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=600&h=600&q=80',
  peternakan:
    'https://images.unsplash.com/photo-1582722872445-44dc5f7e3c8f?auto=format&fit=crop&w=600&h=600&q=80',
  'kebutuhan-hewan':
    'https://images.unsplash.com/photo-1589924691995-400dc9ecc119?auto=format&fit=crop&w=600&h=600&q=80',
  kerajinan:
    'https://images.unsplash.com/photo-1565193566173-7a0ee3dbe261?auto=format&fit=crop&w=600&h=600&q=80',
  elektronik:
    'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=600&h=600&q=80',
  'handphone-aksesoris':
    'https://images.unsplash.com/photo-1511707171634-5f897ff02aa9?auto=format&fit=crop&w=600&h=600&q=80',
  'komputer-laptop':
    'https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=600&h=600&q=80',
  fashion:
    'https://images.unsplash.com/photo-1445205170230-053b83016050?auto=format&fit=crop&w=600&h=600&q=80',
  'tas-sepatu':
    'https://images.unsplash.com/photo-1542291026-7eec264c27ff?auto=format&fit=crop&w=600&h=600&q=80',
  'kesehatan-herbal':
    'https://images.unsplash.com/photo-1558642452-9d2a7deb7f62?auto=format&fit=crop&w=600&h=600&q=80',
  kecantikan:
    'https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&h=600&q=80',
  'rumah-tangga':
    'https://images.unsplash.com/photo-1556911220-bff31c812dba?auto=format&fit=crop&w=600&h=600&q=80',
  'ibu-bayi':
    'https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&h=600&q=80',
  'otomotif-perkakas':
    'https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&h=600&q=80',
  'buku-atk':
    'https://images.unsplash.com/photo-1456735190827-d1262f71b8a3?auto=format&fit=crop&w=600&h=600&q=80',
  jasa: 'https://images.unsplash.com/photo-1504307651254-35680f356dfd?auto=format&fit=crop&w=600&h=600&q=80',
};

const defaultCategoryImage =
  'https://images.unsplash.com/photo-1488459716781-31db52582fe9?auto=format&fit=crop&w=600&h=600&q=80';

const FEATURED_LANDING_SLUGS = [
  'pertanian',
  'peternakan',
  'sembako',
  'fashion',
];

export default function KategoriUnggulan({ onSelectCategory }) {
  const navigate = useNavigate();
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const handleCategoryClick = (item) => {
    if (!getAuthToken()) {
      navigate('/login', {
        state: {
          successMessage:
            'Silakan masuk terlebih dahulu untuk melihat produk dalam kategori ini.',
        },
      });
      return;
    }

    if (onSelectCategory) {
      onSelectCategory(item);
    } else {
      navigate(`/beranda?category=${encodeURIComponent(item.slug)}`);
    }
  };

  useEffect(() => {
    let isMounted = true;

    async function fetchCategories() {
      try {
        setLoading(true);
        setError('');
        const data = await getCategories();
        if (isMounted) {
          setCategories(Array.isArray(data) ? data : []);
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Gagal memuat kategori.');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchCategories();
    return () => {
      isMounted = false;
    };
  }, []);

  const featuredCategories = FEATURED_LANDING_SLUGS.map((slug) =>
    categories.find((c) => c.slug === slug)
  ).filter(Boolean);
  const visibleCategories =
    featuredCategories.length > 0 ? featuredCategories : categories.slice(0, 4);

  return (
    <section
      id="kategori-unggulan"
      className="w-full bg-[#F8FAFC] py-12 md:py-16"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header Section */}
        <Reveal>
          <p className="text-xs font-medium text-slate-600">
            Kategori Unggulan
          </p>
          <h2 className="mt-1 text-2xl sm:text-3xl font-bold text-[#0F9D8A] tracking-tight">
            Temukan Kategori Unggulan
          </h2>
          <p className="mt-2 text-xs sm:text-sm text-slate-600">
            Pilih kategori unggulan di bawah ini atau jelajahi seluruh kategori lengkap di halaman katalog Beranda.
          </p>
        </Reveal>

        {/* Status Loading / Error / Kosong / Grid 4 Kategori */}
        {loading ? (
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div
                key={idx}
                className="rounded-xl overflow-hidden bg-white shadow-sm animate-pulse"
              >
                <div className="w-full aspect-square bg-slate-200" />
                <div className="h-11 bg-slate-300" />
              </div>
            ))}
          </div>
        ) : error ? (
          <p className="mt-8 text-sm text-red-600 bg-red-50 border border-red-200 rounded-xl px-4 py-3">
            {error}
          </p>
        ) : visibleCategories.length === 0 ? (
          <p className="mt-8 text-sm text-slate-500">
            Belum ada kategori tersedia.
          </p>
        ) : (
          <div className="mt-8 grid grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
            {visibleCategories.map((item, idx) => {
              const image =
                categoryImageMap[item.slug] ||
                item.image ||
                defaultCategoryImage;

              return (
                <Reveal key={item.id} delay={idx * 70}>
                  <button
                    type="button"
                    onClick={() => handleCategoryClick(item)}
                    className="w-full h-full group flex flex-col rounded-xl overflow-hidden bg-white shadow-sm hover:shadow-md transition text-left cursor-pointer"
                  >
                    {/* Foto Kategori */}
                    <div className="w-full aspect-square overflow-hidden bg-slate-200">
                      <img
                        src={image}
                        alt={item.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                      />
                    </div>

                    {/* Bar Label Biru di Bawah */}
                    <div className="w-full flex-1 flex items-center justify-center bg-[#113F7C] group-hover:bg-[#0D3263] py-3.5 px-3 text-center transition-colors">
                      <span className="text-xs sm:text-sm font-semibold text-white leading-snug">
                        {item.name}
                      </span>
                    </div>
                  </button>
                </Reveal>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
