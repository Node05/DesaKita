import React, { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import AuthLayout from '../../components/layout/AuthLayout';
import Input from '../../components/ui/Input';
import CustomSelect from '../../components/ui/CustomSelect';
import {
  createMyUmkm,
  getCategories,
  getMyUmkm,
  saveAuthSession,
} from '../../services/api';

export default function BukaToko() {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    namaToko: '',
    kategori: '',
    whatsapp: '',
    alamat: '',
  });
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [fieldErrors, setFieldErrors] = useState({});

  useEffect(() => {
    let active = true;
    getMyUmkm()
      .then((res) => {
        if (active && res?.hasStore) {
          navigate('/dashboard_umkm', { replace: true });
        }
      })
      .catch(() => {});

    getCategories()
      .then((list) => {
        if (!active || !Array.isArray(list)) return;
        const sorted = [...list].sort((a, b) =>
          String(a.name || '').localeCompare(String(b.name || ''), 'id', {
            sensitivity: 'base',
          })
        );
        setCategories(sorted);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, [navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (error) setError('');
    if (fieldErrors[name]) {
      setFieldErrors((prev) => ({ ...prev, [name]: '' }));
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    const nextFieldErrors = {};
    const trimmedNamaToko = formData.namaToko.trim();
    const trimmedKategori = formData.kategori.trim();
    const trimmedWhatsapp = formData.whatsapp.trim();
    const trimmedAlamat = formData.alamat.trim();

    if (!trimmedNamaToko) {
      nextFieldErrors.namaToko = 'Nama toko wajib diisi.';
    }

    if (!trimmedKategori) {
      nextFieldErrors.kategori = 'Kategori usaha wajib diisi.';
    }

    if (!trimmedWhatsapp) {
      nextFieldErrors.whatsapp = 'Nomor WhatsApp toko wajib diisi.';
    } else if (!/^[0-9+\-\s]{9,15}$/.test(trimmedWhatsapp)) {
      nextFieldErrors.whatsapp = 'Format nomor WhatsApp tidak valid.';
    }

    if (!trimmedAlamat) {
      nextFieldErrors.alamat = 'Alamat singkat wajib diisi.';
    }

    if (Object.keys(nextFieldErrors).length > 0) {
      setFieldErrors(nextFieldErrors);
      setError('');
      return;
    }

    setFieldErrors({});
    setError('');

    try {
      setLoading(true);
      const res = await createMyUmkm({
        name: trimmedNamaToko,
        category: trimmedKategori,
        whatsapp: trimmedWhatsapp,
        address: trimmedAlamat,
      });

      if (res?.user) {
        saveAuthSession({ user: res.user, token: res.token });
      }

      navigate('/dashboard_umkm', {
        replace: true,
        state: {
          successMessage: res?.message || 'Toko UMKM berhasil didaftarkan!',
        },
      });
    } catch (err) {
      setError(err.message || 'Gagal mendaftarkan toko. Silakan coba lagi.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout
      title="Kembangkan UMKM Desamu"
      subtitle="Buka toko onlinemu dalam hitungan menit dan pasarkan produk unggulan desa lebih luas."
    >
      <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-3.5 w-full">
        <div className="mb-1">
          <h2 className="text-2xl font-primary font-bold text-primary-500 tracking-tight">
            Buat Tokomu
          </h2>
          <p className="mt-1 text-body-2 font-primary text-neutral-400">
            Lengkapi data di bawah ini untuk mendaftar.
          </p>
        </div>

        {error && (
          <div className="text-body-3 font-primary text-red-700 bg-red-50 border border-red-200 rounded-lg px-3.5 py-2.5">
            {error}
          </div>
        )}

        <Input
          label="Nama Toko"
          type="text"
          name="namaToko"
          placeholder="Masukkan nama toko UMKM"
          value={formData.namaToko}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.namaToko}
        />

        <div className="flex flex-col gap-1.5 w-full">
          <label className="text-body-2 leading-[18px] font-primary font-semibold text-neutral-500">
            Kategori Usaha
          </label>
          <CustomSelect
            value={formData.kategori}
            onChange={(val) => {
              setFormData((prev) => ({ ...prev, kategori: val }));
              if (error) setError('');
              if (fieldErrors.kategori) {
                setFieldErrors((prev) => ({ ...prev, kategori: '' }));
              }
            }}
            searchable
            placeholder="Pilih kategori usaha"
            searchPlaceholder="Cari kategori usaha..."
            className="w-full"
            menuWidthClass="min-w-full"
            options={categories.map((cat) => ({
              value: cat.name,
              label: cat.name,
            }))}
          />
          {fieldErrors.kategori && (
            <span className="text-[12px] font-primary text-red-600">
              {fieldErrors.kategori}
            </span>
          )}
        </div>

        <Input
          label="Nomor WhatsApp Toko"
          type="tel"
          name="whatsapp"
          placeholder="081234567890"
          value={formData.whatsapp}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.whatsapp}
        />

        <Input
          label="Alamat Singkat"
          type="text"
          name="alamat"
          placeholder="Jalan Merdeka No. 123. Jakarta"
          value={formData.alamat}
          onChange={handleChange}
          disabled={loading}
          error={fieldErrors.alamat}
        />

        <button
          type="submit"
          disabled={loading}
          className="w-full h-11 mt-2 rounded-lg bg-primary-400 hover:bg-primary-500 disabled:opacity-60 text-white font-primary font-bold text-body-2 transition cursor-pointer disabled:cursor-not-allowed"
        >
          {loading ? 'Mendaftarkan...' : 'Daftar'}
        </button>

        {/* Link Kembali ke Profil */}
        <p className="text-center text-body-2 font-primary text-neutral-400 mt-2">
          Belum siap buka toko?{' '}
          <Link to="/profil" className="text-primary-400 hover:text-primary-500 font-bold hover:underline">
            Kembali ke profil
          </Link>
        </p>
      </form>
    </AuthLayout>
  );
}