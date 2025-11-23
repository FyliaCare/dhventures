import { useState, useEffect } from 'react';
import Head from 'next/head';
import ManagementLayout from '../../../components/ManagementLayout';
import axios from 'axios';
import { generateCompleteSEO, calculateSEOScore, getSEORecommendations } from '../../../lib/seo-generator';

interface Brand {
  id: string;
  name: string;
  slug: string;
  description: string;
  logo: string;
  website: string;
  country: string;
  isActive: boolean;
  position: number;
  productCount?: number;
  seo: { title: string; description: string; keywords: string[] };
  createdAt: string;
  updatedAt: string;
}

export default function BrandsPage() {
  const [brands, setBrands] = useState<Brand[]>([]);
  const [filteredBrands, setFilteredBrands] = useState<Brand[]>([]);
  const [search, setSearch] = useState('');
  const [filterStatus, setFilterStatus] = useState('all');
  const [filterCountry, setFilterCountry] = useState('all');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showEditModal, setShowEditModal] = useState(false);
  const [editingBrand, setEditingBrand] = useState<Brand | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => { fetchBrands(); }, []);
  useEffect(() => { applyFilters(); }, [brands, search, filterStatus, filterCountry]);

  const fetchBrands = async () => {
    try {
      const token = localStorage.getItem('token');
      const response = await axios.get(`${process.env.NEXT_PUBLIC_API_URL}/v1/brands/with-counts`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setBrands(response.data);
      setLoading(false);
    } catch (error) {
      console.error('Error fetching brands:', error);
      setLoading(false);
    }
  };

  const applyFilters = () => {
    let filtered = [...brands];
    if (search) {
      const searchLower = search.toLowerCase();
      filtered = filtered.filter(b => b.name.toLowerCase().includes(searchLower) || b.slug.toLowerCase().includes(searchLower) || b.country?.toLowerCase().includes(searchLower));
    }
    if (filterStatus !== 'all') filtered = filtered.filter(b => filterStatus === 'active' ? b.isActive : !b.isActive);
    if (filterCountry !== 'all') filtered = filtered.filter(b => b.country === filterCountry);
    setFilteredBrands(filtered);
  };

  const handleDelete = async (id: string) => {
    const brand = brands.find(b => b.id === id);
    if (brand?.productCount && brand.productCount > 0) {
      alert(`Cannot delete "${brand.name}" as it has ${brand.productCount} products. Please reassign or remove products first.`);
      return;
    }
    if (!confirm('Are you sure you want to delete this brand?')) return;
    try {
      const token = localStorage.getItem('token');
      await axios.delete(`${process.env.NEXT_PUBLIC_API_URL}/v1/brands/${id}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBrands();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error deleting brand');
    }
  };

  const handleToggleActive = async (id: string) => {
    try {
      const token = localStorage.getItem('token');
      await axios.put(`${process.env.NEXT_PUBLIC_API_URL}/v1/brands/${id}/toggle-active`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      fetchBrands();
    } catch (error) {
      alert('Error toggling brand status');
    }
  };

  const handleEdit = (brand: Brand) => {
    setEditingBrand(brand);
    setShowEditModal(true);
  };

  const countries = Array.from(new Set(brands.map(b => b.country).filter(Boolean)));
  const stats = {
    total: brands.length,
    active: brands.filter(b => b.isActive).length,
    countries: countries.length,
    totalProducts: brands.reduce((sum, b) => sum + (b.productCount || 0), 0)
  };

  return (
    <ManagementLayout>
      <Head><title>Brand Management | Afri-Mall Admin</title></Head>
      <div className="p-8">
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-900">Brand Management</h1>
            <p className="text-gray-600 mt-1">Manage product brands and manufacturers</p>
          </div>
          <button onClick={() => setShowAddModal(true)} className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-lg hover:from-purple-700 hover:to-pink-700 transition-all shadow-lg hover:shadow-xl flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" /></svg>
            Add New Brand
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8">
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Total Brands</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.total}</p>
              </div>
              <div className="w-12 h-12 bg-gray-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 7h.01M7 3h5c.512 0 1.024.195 1.414.586l7 7a2 2 0 010 2.828l-7 7a2 2 0 01-2.828 0l-7-7A1.994 1.994 0 013 12V7a4 4 0 014-4z" /></svg>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Active</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.active}</p>
              </div>
              <div className="w-12 h-12 bg-green-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-green-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Countries</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.countries}</p>
              </div>
              <div className="w-12 h-12 bg-blue-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-blue-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3.055 11H5a2 2 0 012 2v1a2 2 0 002 2 2 2 0 012 2v2.945M8 3.935V5.5A2.5 2.5 0 0010.5 8h.5a2 2 0 012 2 2 2 0 104 0 2 2 0 012-2h1.064M15 20.488V18a2 2 0 012-2h3.064M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
              </div>
            </div>
          </div>
          <div className="bg-white border border-gray-200 rounded-lg p-6 hover:shadow-md transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600">Products</p>
                <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.totalProducts}</p>
              </div>
              <div className="w-12 h-12 bg-purple-50 rounded-lg flex items-center justify-center">
                <svg className="w-6 h-6 text-purple-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" /></svg>
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <div className="md:col-span-2">
              <input type="text" placeholder="Search brands..." value={search} onChange={(e) => setSearch(e.target.value)} className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" />
            </div>
            <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
              <option value="all">All Status</option>
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
            </select>
            <select value={filterCountry} onChange={(e) => setFilterCountry(e.target.value)} className="px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500">
              <option value="all">All Countries</option>
              {countries.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>
          {(search || filterStatus !== 'all' || filterCountry !== 'all') && (
            <button onClick={() => { setSearch(''); setFilterStatus('all'); setFilterCountry('all'); }} className="mt-4 text-purple-600 hover:text-purple-700 text-sm font-medium">Clear all filters</button>
          )}
        </div>

        <div className="bg-white rounded-xl shadow-lg overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Brand</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Slug</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Country</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Products</th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">Status</th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">Actions</th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {loading ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading brands...</td></tr>
                ) : filteredBrands.length === 0 ? (
                  <tr><td colSpan={6} className="px-6 py-8 text-center text-gray-500">No brands found</td></tr>
                ) : (
                  filteredBrands.map(brand => (
                    <tr key={brand.id} className="hover:bg-gray-50">
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center">
                          <div className="flex-shrink-0 h-10 w-10">
                            {brand.logo ? (
                              <img className="h-10 w-10 rounded-lg object-cover" src={brand.logo} alt={brand.name} />
                            ) : (
                              <div className="h-10 w-10 rounded-lg bg-gradient-to-br from-purple-400 to-pink-400 flex items-center justify-center text-white font-bold text-lg">{brand.name.charAt(0)}</div>
                            )}
                          </div>
                          <div className="ml-4">
                            <div className="text-sm font-medium text-gray-900">{brand.name}</div>
                            {brand.website && <a href={brand.website} target="_blank" rel="noopener noreferrer" className="text-xs text-purple-600 hover:text-purple-700">Visit website →</a>}
                          </div>
                        </div>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap"><span className="text-sm text-gray-600 font-mono bg-gray-100 px-2 py-1 rounded">{brand.slug}</span></td>
                      <td className="px-6 py-4 whitespace-nowrap"><span className="text-sm text-gray-900">{brand.country || '-'}</span></td>
                      <td className="px-6 py-4 whitespace-nowrap"><span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800">{brand.productCount || 0}</span></td>
                      <td className="px-6 py-4 whitespace-nowrap">
                        <button onClick={() => handleToggleActive(brand.id)} className={`inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${brand.isActive ? 'bg-green-100 text-green-800 hover:bg-green-200' : 'bg-gray-100 text-gray-800 hover:bg-gray-200'}`}>
                          {brand.isActive ? (
                            <><svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" /></svg>Active</>
                          ) : (
                            <><svg className="w-3 h-3 mr-1" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" /></svg>Inactive</>
                          )}
                        </button>
                      </td>
                      <td className="px-6 py-4 whitespace-nowrap text-right text-sm font-medium">
                        <button onClick={() => handleEdit(brand)} className="text-purple-600 hover:text-purple-900 mr-3">Edit</button>
                        <button onClick={() => handleDelete(brand.id)} className="text-red-600 hover:text-red-900">Delete</button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {(showAddModal || showEditModal) && (
        <BrandModal brand={editingBrand} onClose={() => { setShowAddModal(false); setShowEditModal(false); setEditingBrand(null); }} onSave={() => { setShowAddModal(false); setShowEditModal(false); setEditingBrand(null); fetchBrands(); }} />
      )}
    </ManagementLayout>
  );
}

function BrandModal({ brand, onClose, onSave }: { brand: Brand | null; onClose: () => void; onSave: () => void }) {
  const [currentStep, setCurrentStep] = useState(1);
  const [formData, setFormData] = useState({
    name: brand?.name || '',
    slug: brand?.slug || '',
    description: brand?.description || '',
    logo: brand?.logo || '',
    website: brand?.website || '',
    country: brand?.country || '',
    isActive: brand?.isActive ?? true,
    position: brand?.position || 0,
    seo: brand?.seo || { title: '', description: '', keywords: [] }
  });
  const [autoGenerateSEO, setAutoGenerateSEO] = useState(false);
  const [seoScore, setSeoScore] = useState(0);
  const [keywordInput, setKeywordInput] = useState('');
  const [logoPreview, setLogoPreview] = useState(brand?.logo || '');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const countries = ['United States', 'United Kingdom', 'Canada', 'Germany', 'France', 'Italy', 'Spain', 'Australia', 'Japan', 'China', 'South Korea', 'India', 'Brazil', 'Mexico', 'South Africa', 'Nigeria', 'Kenya', 'Ghana', 'Other'];

  useEffect(() => {
    if (!brand && formData.name) {
      const slug = formData.name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
      setFormData(prev => ({ ...prev, slug }));
    }
  }, [formData.name, brand]);

  useEffect(() => {
    if (autoGenerateSEO && formData.name) {
      const generated = generateCompleteSEO({
        name: formData.name,
        description: formData.description,
        categoryName: formData.country || 'Brand',
        tags: []
      });
      setFormData(prev => ({ ...prev, seo: generated }));
    }
  }, [autoGenerateSEO, formData.name, formData.description, formData.country]);

  useEffect(() => {
    const score = calculateSEOScore({
      title: formData.seo.title,
      description: formData.seo.description,
      keywords: formData.seo.keywords,
      productName: formData.name
    });
    setSeoScore(score);
  }, [formData.seo, formData.name]);

  useEffect(() => {
    if (formData.logo) {
      setLogoPreview(formData.logo);
    }
  }, [formData.logo]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const token = localStorage.getItem('token');
      const url = brand ? `${process.env.NEXT_PUBLIC_API_URL}/v1/brands/${brand.id}` : `${process.env.NEXT_PUBLIC_API_URL}/v1/brands`;
      const method = brand ? 'put' : 'post';
      await axios[method](url, formData, { headers: { Authorization: `Bearer ${token}` } });
      onSave();
    } catch (error: any) {
      alert(error.response?.data?.message || 'Error saving brand');
      setIsSubmitting(false);
    }
  };

  const addKeyword = () => {
    if (keywordInput.trim() && !formData.seo.keywords.includes(keywordInput.trim())) {
      setFormData(prev => ({ ...prev, seo: { ...prev.seo, keywords: [...prev.seo.keywords, keywordInput.trim()] } }));
      setKeywordInput('');
    }
  };

  const removeKeyword = (keyword: string) => {
    setFormData(prev => ({ ...prev, seo: { ...prev.seo, keywords: prev.seo.keywords.filter(k => k !== keyword) } }));
  };

  const steps = [
    { id: 1, name: 'Basic Info', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' },
    { id: 2, name: 'Branding', icon: 'M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z' },
    { id: 3, name: 'SEO', icon: 'M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z' }
  ];

  const canProceed = () => {
    if (currentStep === 1) return formData.name && formData.slug;
    if (currentStep === 2) return true;
    return true;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-start justify-center z-50 p-4 overflow-y-auto pt-8 backdrop-blur-sm">
      <div className="bg-white rounded-2xl shadow-2xl w-full max-w-4xl my-8 max-h-[95vh] overflow-hidden flex flex-col">
        {/* Header */}
        <div className="bg-gradient-to-r from-purple-600 to-pink-600 px-8 py-6 text-white">
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-3xl font-bold">{brand ? 'Edit Brand' : 'Create New Brand'}</h2>
              <p className="text-purple-100 mt-1">Fill in the details to {brand ? 'update' : 'add'} your brand</p>
            </div>
            <button onClick={onClose} className="text-white hover:bg-white hover:bg-opacity-20 rounded-lg p-2 transition-colors">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" /></svg>
            </button>
          </div>
        </div>

        {/* Progress Steps */}
        <div className="px-8 py-6 bg-gray-50 border-b border-gray-200">
          <div className="flex items-center justify-between">
            {steps.map((step, idx) => (
              <div key={step.id} className="flex items-center flex-1">
                <div className={`flex items-center gap-3 ${idx > 0 ? 'ml-4' : ''}`}>
                  <div className={`w-10 h-10 rounded-full flex items-center justify-center transition-all ${
                    currentStep === step.id 
                      ? 'bg-purple-600 text-white shadow-lg scale-110' 
                      : currentStep > step.id 
                      ? 'bg-green-500 text-white' 
                      : 'bg-gray-200 text-gray-400'
                  }`}>
                    {currentStep > step.id ? (
                      <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" clipRule="evenodd" /></svg>
                    ) : (
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d={step.icon} /></svg>
                    )}
                  </div>
                  <span className={`font-medium ${currentStep === step.id ? 'text-purple-600' : currentStep > step.id ? 'text-green-600' : 'text-gray-400'}`}>
                    {step.name}
                  </span>
                </div>
                {idx < steps.length - 1 && (
                  <div className={`flex-1 h-0.5 mx-4 ${currentStep > step.id ? 'bg-green-500' : 'bg-gray-200'}`} />
                )}
              </div>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} className="flex-1 overflow-y-auto">
          <div className="p-8">
            {/* Step 1: Basic Info */}
            {currentStep === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Brand Name *</label>
                    <input 
                      type="text" 
                      required 
                      value={formData.name} 
                      onChange={(e) => setFormData({ ...formData, name: e.target.value })} 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all" 
                      placeholder="e.g., Nike, Apple, Samsung" 
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">
                      URL Slug *
                      <span className="text-xs text-gray-500 font-normal ml-2">(auto-generated)</span>
                    </label>
                    <input 
                      type="text" 
                      required 
                      value={formData.slug} 
                      onChange={(e) => setFormData({ ...formData, slug: e.target.value })} 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent font-mono text-sm" 
                      placeholder="nike-sportswear" 
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">Brand Description</label>
                  <textarea 
                    value={formData.description} 
                    onChange={(e) => setFormData({ ...formData, description: e.target.value })} 
                    rows={5} 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none" 
                    placeholder="Describe the brand, its mission, and what makes it unique..."
                  />
                  <p className="text-xs text-gray-500 mt-1">{formData.description.length} characters</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Country of Origin</label>
                    <select 
                      value={formData.country} 
                      onChange={(e) => setFormData({ ...formData, country: e.target.value })} 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent"
                    >
                      <option value="">Select Country</option>
                      {countries.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Display Position</label>
                    <input 
                      type="number" 
                      value={formData.position} 
                      onChange={(e) => setFormData({ ...formData, position: parseInt(e.target.value) || 0 })} 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                      placeholder="0"
                    />
                    <p className="text-xs text-gray-500 mt-1">Lower numbers appear first</p>
                  </div>
                </div>

                <div className="bg-purple-50 border border-purple-200 rounded-lg p-4">
                  <div className="flex items-center">
                    <input 
                      type="checkbox" 
                      id="isActive" 
                      checked={formData.isActive} 
                      onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} 
                      className="h-5 w-5 text-purple-600 focus:ring-purple-500 border-gray-300 rounded" 
                    />
                    <label htmlFor="isActive" className="ml-3 block">
                      <span className="text-sm font-semibold text-gray-900">Active Brand</span>
                      <p className="text-xs text-gray-600">Brand will be visible on the storefront</p>
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Branding */}
            {currentStep === 2 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Brand Logo URL</label>
                    <input 
                      type="url" 
                      value={formData.logo} 
                      onChange={(e) => setFormData({ ...formData, logo: e.target.value })} 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                      placeholder="https://example.com/logo.png" 
                    />
                    <p className="text-xs text-gray-500 mt-1">Recommended: 400x400px, PNG or SVG</p>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Website URL</label>
                    <input 
                      type="url" 
                      value={formData.website} 
                      onChange={(e) => setFormData({ ...formData, website: e.target.value })} 
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                      placeholder="https://brand-website.com" 
                    />
                  </div>
                </div>

                {logoPreview && (
                  <div className="bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl p-8 border border-gray-200">
                    <p className="text-sm font-semibold text-gray-700 mb-4">Logo Preview</p>
                    <div className="flex items-center justify-center">
                      <div className="bg-white rounded-xl shadow-lg p-6">
                        <img src={logoPreview} alt="Logo Preview" className="h-32 w-32 object-contain" onError={() => setLogoPreview('')} />
                      </div>
                    </div>
                  </div>
                )}

                {!logoPreview && (
                  <div className="border-2 border-dashed border-gray-300 rounded-xl p-12 text-center">
                    <svg className="mx-auto h-16 w-16 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                    </svg>
                    <p className="mt-4 text-sm text-gray-600">Enter a logo URL above to see preview</p>
                  </div>
                )}
              </div>
            )}

            {/* Step 3: SEO */}
            {currentStep === 3 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="bg-gradient-to-r from-blue-50 to-purple-50 border border-purple-200 rounded-xl p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="text-lg font-bold text-gray-900">SEO Optimization</h3>
                      <p className="text-sm text-gray-600 mt-1">Improve your brand's search engine visibility</p>
                    </div>
                    <label className="flex items-center cursor-pointer bg-white px-4 py-2 rounded-lg shadow-sm border border-gray-200 hover:bg-gray-50 transition-colors">
                      <input 
                        type="checkbox" 
                        checked={autoGenerateSEO} 
                        onChange={(e) => setAutoGenerateSEO(e.target.checked)} 
                        className="h-4 w-4 text-purple-600 focus:ring-purple-500 border-gray-300 rounded" 
                      />
                      <span className="ml-2 text-sm font-medium text-gray-700">Auto-generate</span>
                    </label>
                  </div>

                  <div className="bg-white rounded-lg p-4 shadow-sm">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-700">SEO Score</span>
                      <div className="flex items-center gap-3">
                        <div className="w-32 bg-gray-200 rounded-full h-3">
                          <div 
                            className={`h-3 rounded-full transition-all ${seoScore >= 80 ? 'bg-green-500' : seoScore >= 60 ? 'bg-yellow-500' : 'bg-red-500'}`} 
                            style={{ width: `${seoScore}%` }} 
                          />
                        </div>
                        <span className={`text-xl font-bold ${seoScore >= 80 ? 'text-green-600' : seoScore >= 60 ? 'text-yellow-600' : 'text-red-600'}`}>
                          {seoScore}/100
                        </span>
                      </div>
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    SEO Title ({formData.seo.title.length}/60)
                    <span className={`ml-2 text-xs ${formData.seo.title.length >= 50 && formData.seo.title.length <= 60 ? 'text-green-600' : 'text-orange-600'}`}>
                      {formData.seo.title.length >= 50 && formData.seo.title.length <= 60 ? '✓ Optimal length' : 'Aim for 50-60 chars'}
                    </span>
                  </label>
                  <input 
                    type="text" 
                    value={formData.seo.title} 
                    onChange={(e) => setFormData({ ...formData, seo: { ...formData.seo, title: e.target.value } })} 
                    maxLength={60} 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                    placeholder="Optimized brand title for search engines..." 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">
                    SEO Description ({formData.seo.description.length}/160)
                    <span className={`ml-2 text-xs ${formData.seo.description.length >= 120 && formData.seo.description.length <= 160 ? 'text-green-600' : 'text-orange-600'}`}>
                      {formData.seo.description.length >= 120 && formData.seo.description.length <= 160 ? '✓ Optimal length' : 'Aim for 120-160 chars'}
                    </span>
                  </label>
                  <textarea 
                    value={formData.seo.description} 
                    onChange={(e) => setFormData({ ...formData, seo: { ...formData.seo, description: e.target.value } })} 
                    maxLength={160} 
                    rows={3} 
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent resize-none" 
                    placeholder="Compelling description that appears in search results..." 
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-700 mb-2">SEO Keywords</label>
                  <div className="flex gap-2 mb-3">
                    <input 
                      type="text" 
                      value={keywordInput} 
                      onChange={(e) => setKeywordInput(e.target.value)} 
                      onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), addKeyword())} 
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-purple-500 focus:border-transparent" 
                      placeholder="Add a keyword..." 
                    />
                    <button 
                      type="button" 
                      onClick={addKeyword} 
                      className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 transition-colors font-medium shadow-sm hover:shadow-md"
                    >
                      Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.seo.keywords.map(keyword => (
                      <span key={keyword} className="inline-flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-purple-100 to-pink-100 text-purple-700 rounded-full text-sm font-medium shadow-sm">
                        {keyword}
                        <button 
                          type="button" 
                          onClick={() => removeKeyword(keyword)} 
                          className="hover:text-purple-900 hover:bg-white hover:bg-opacity-50 rounded-full p-0.5 transition-colors"
                        >
                          <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20"><path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" /></svg>
                        </button>
                      </span>
                    ))}
                    {formData.seo.keywords.length === 0 && (
                      <p className="text-sm text-gray-500">No keywords added yet. Add 5-10 relevant keywords.</p>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Footer Actions */}
          <div className="px-8 py-6 bg-gray-50 border-t border-gray-200 flex justify-between items-center">
            <div>
              {currentStep > 1 && (
                <button 
                  type="button" 
                  onClick={() => setCurrentStep(currentStep - 1)} 
                  className="px-6 py-3 text-gray-700 hover:bg-gray-200 rounded-lg transition-colors font-medium flex items-center gap-2"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" /></svg>
                  Previous
                </button>
              )}
            </div>
            <div className="flex gap-3">
              <button 
                type="button" 
                onClick={onClose} 
                className="px-6 py-3 border border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-colors font-medium"
              >
                Cancel
              </button>
              {currentStep < 3 ? (
                <button 
                  type="button" 
                  onClick={() => setCurrentStep(currentStep + 1)} 
                  disabled={!canProceed()}
                  className="px-6 py-3 bg-purple-600 text-white rounded-lg hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors font-medium flex items-center gap-2 shadow-lg hover:shadow-xl"
                >
                  Continue
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" /></svg>
                </button>
              ) : (
                <button 
                  type="submit" 
                  disabled={isSubmitting}
                  className="px-8 py-3 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all font-medium shadow-lg hover:shadow-xl flex items-center gap-2"
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin h-5 w-5" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Saving...
                    </>
                  ) : (
                    <>
                      <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" /></svg>
                      {brand ? 'Update Brand' : 'Create Brand'}
                    </>
                  )}
                </button>
              )}
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
