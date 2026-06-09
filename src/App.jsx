import React, { useState, useEffect, useRef } from 'react';
import QRCodeStyling from 'qr-code-styling';
import { QRForm, generateQRText, QR_TYPES } from './components/QRForm';
import { QRDesignPanel } from './components/QRDesignPanel';
import { supabase } from './utils/supabaseClient';
import { VALID_GROUPS } from './config/groups';
import logoKlh from './assets/logo-klh.png';
import { 
  QrCode, History, Download, Save, LogOut, Moon, Sun, RefreshCw, Lock, Database, Trash2, Edit3, CheckCircle2, AlertTriangle, Search, X, ChevronRight, Plus, Users, Key, Eye, EyeOff, ChevronDown 
} from 'lucide-react';

const INITIAL_DESIGN_SETTINGS = {
  dotsColor: '#005952',
  dotsColor2: '#287ee7',
  colorType: 'single',
  gradientType: 'linear',
  gradientRotation: 45,
  bgTransparent: false,
  bgColor: '#ffffff',
  dotsType: 'rounded',
  cornersSquareType: 'extra-rounded',
  cornersDotType: 'dot',
  customCornerColors: false,
  cornersSquareColor: '#005952',
  cornersDotColor: '#f97910',
  image: '',
  logoType: 'none',
  hideBackgroundDots: true,
  imageSize: 0.3
};

const INITIAL_FORM_DATA = {
  url: { url: '' },
  text: { text: '' },
  wifi: { ssid: '', password: '', encryption: 'WPA', hidden: false },
  vcard: { name: '', phone: '', email: '', org: '', title: '', address: '' },
  gps: { lat: '', lon: '' },
  phone: { number: '' }
};

export default function App() {
  const [inputGroupCode, setInputGroupCode] = useState('');
  const [groupCode, setGroupCode] = useState(() => localStorage.getItem('qr_group_code') || '');
  const [isLoggedIn, setIsLoggedIn] = useState(() => !!localStorage.getItem('qr_group_code'));
  const [authError, setAuthError] = useState('');

  const [groupsList, setGroupsList] = useState(VALID_GROUPS);
  const [showAdminPassword, setShowAdminPassword] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');
  const [showPasswordText, setShowPasswordText] = useState(false);
  
  const [currentView, setCurrentView] = useState('generator');
  const [newGroupName, setNewGroupName] = useState('');
  const [adminGroupsSearch, setAdminGroupsSearch] = useState('');
  const [adminQrSearch, setAdminQrSearch] = useState('');
  const [adminQrGroupFilter, setAdminQrGroupFilter] = useState('');
  const [isFilterDropdownOpen, setIsFilterDropdownOpen] = useState(false);
  const [filterDropdownSearch, setFilterDropdownSearch] = useState('');
  const [isAddingGroup, setIsAddingGroup] = useState(false);
  const [loadingGroups, setLoadingGroups] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem('theme') || 'dark');
  const [activeTab, setActiveTab] = useState('url');
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [designSettings, setDesignSettings] = useState(INITIAL_DESIGN_SETTINGS);
  
  const [qrTitle, setQrTitle] = useState('');
  const [history, setHistory] = useState([]);
  const [editingId, setEditingId] = useState(null);
  const [toast, setToast] = useState({ show: false, message: '', type: 'success' });
  const [isSaving, setIsSaving] = useState(false);
  const [isLoadingHistory, setIsLoadingHistory] = useState(false);

  const qrCodeRef = useRef(null);
  const [qrCode] = useState(() => new QRCodeStyling({
    width: 300,
    height: 300,
    margin: 10
  }));

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    localStorage.setItem('theme', theme);
  }, [theme]);

  const showToast = (message, type = 'success') => {
    setToast({ show: true, message, type });
    setTimeout(() => setToast({ show: false, message: '', type: 'success' }), 3000);
  };

  const loadGroups = async () => {
    setLoadingGroups(true);
    try {
      const { data, error } = await supabase.from('workgroups').select('code');
      if (error) throw error;
      if (data) {
        setGroupsList(data.map(d => d.code));
      }
    } catch (err) {
      console.error('Failed to load groups:', err);
    } finally {
      setLoadingGroups(false);
    }
  };

  useEffect(() => {
    if (groupCode === 'ADMIN') {
      loadGroups();
    }
  }, [groupCode]);

  const handleLogin = async (e) => {
    e.preventDefault();
    const code = inputGroupCode.trim().toUpperCase();
    if (!code) {
      setAuthError('Mohon masukkan kode user!');
      return;
    }

    if (code === 'ADMIN') {
      if (!showAdminPassword) {
        setShowAdminPassword(true);
        setAuthError('');
        return;
      }
      if (adminPassword !== import.meta.env.VITE_ADMIN_PASSWORD) {
        setAuthError('Password Admin salah!');
        return;
      }
    }

    try {
      const { data, error } = await supabase.from('workgroups').select('code').eq('code', code).single();
      if (error && error.code !== 'PGRST116') throw error;
      
      if (!data && code !== 'ADMIN') {
        if (!groupsList.includes(code)) {
          setAuthError('Kode user tidak ditemukan!');
          return;
        }
      }
      
      localStorage.setItem('qr_group_code', code);
      setGroupCode(code);
      setIsLoggedIn(true);
      setAuthError('');
    } catch (err) {
      setAuthError('Terjadi kesalahan koneksi. Coba lagi.');
    }
  };

  const handleLogout = () => {
    localStorage.removeItem('qr_group_code');
    setGroupCode('');
    setIsLoggedIn(false);
    setInputGroupCode('');
    setAdminPassword('');
    setShowAdminPassword(false);
    setCurrentView('generator');
  };

  const getQrOptions = () => {
    let logoUrl = '';
    if (designSettings.logoType === 'klh') logoUrl = logoKlh;
    else if (designSettings.logoType === 'custom') logoUrl = designSettings.image;

    let dotsOptions = {
      type: designSettings.dotsType,
      color: designSettings.colorType === 'single' ? designSettings.dotsColor : undefined,
    };
    if (designSettings.colorType === 'gradient') {
      dotsOptions.gradient = {
        type: designSettings.gradientType,
        rotation: (designSettings.gradientRotation * Math.PI) / 180,
        colorStops: [
          { offset: 0, color: designSettings.dotsColor },
          { offset: 1, color: designSettings.dotsColor2 }
        ]
      };
    }

    return {
      data: generateQRText(activeTab, formData[activeTab]) || 'https://example.com',
      dotsOptions,
      backgroundOptions: {
        color: designSettings.bgTransparent ? 'transparent' : designSettings.bgColor,
      },
      cornersSquareOptions: {
        type: designSettings.cornersSquareType,
        color: designSettings.customCornerColors ? designSettings.cornersSquareColor : undefined,
      },
      cornersDotOptions: {
        type: designSettings.cornersDotType,
        color: designSettings.customCornerColors ? designSettings.cornersDotColor : undefined,
      },
      imageOptions: {
        hideBackgroundDots: designSettings.hideBackgroundDots,
        imageSize: designSettings.imageSize,
        margin: 5
      },
      image: logoUrl
    };
  };

  useEffect(() => {
    if (isLoggedIn) {
      qrCode.update(getQrOptions());
      if (qrCodeRef.current) {
        qrCodeRef.current.innerHTML = '';
        qrCode.append(qrCodeRef.current);
      }
    }
  }, [formData, activeTab, designSettings, isLoggedIn, qrCode]);

  const loadHistory = async () => {
    setIsLoadingHistory(true);
    try {
      let query = supabase.from('qrcodes').select('*').order('created_at', { ascending: false });
      if (groupCode !== 'ADMIN') {
        query = query.eq('group_code', groupCode);
      }
      const { data, error } = await query;
      if (error) throw error;
      setHistory(data || []);
    } catch (err) {
      console.error('Supabase history load failed, falling back to local storage:', err);
      // Fallback to local history
      try {
        const localHistory = JSON.parse(localStorage.getItem('qr_history_fallback') || '[]');
        if (groupCode === 'ADMIN') {
          setHistory(localHistory);
        } else {
          setHistory(localHistory.filter(h => h.group_code === groupCode));
        }
      } catch (e) {
        setHistory([]);
      }
    } finally {
      setIsLoadingHistory(false);
    }
  };

  useEffect(() => {
    if (isLoggedIn) {
      loadHistory();
    }
  }, [isLoggedIn, groupCode]);

  const handleSave = async () => {
    if (!qrTitle.trim()) {
      showToast('Mohon isi judul QR Code', 'error');
      return;
    }
    
    setIsSaving(true);
    const payload = {
      group_code: groupCode,
      title: qrTitle,
      type: activeTab,
      data_content: formData[activeTab],
      design_settings: designSettings
    };

    try {
      if (editingId) {
        const { error } = await supabase.from('qrcodes').update(payload).eq('id', editingId);
        if (error) throw error;
        showToast('QR Code berhasil diperbarui!');
      } else {
        const { error } = await supabase.from('qrcodes').insert([payload]);
        if (error) throw error;
        showToast('QR Code berhasil disimpan!');
      }
    } catch (err) {
      console.error('Supabase save failed, saving to local storage:', err);
      // Fallback local save
      try {
        let localHistory = JSON.parse(localStorage.getItem('qr_history_fallback') || '[]');
        if (editingId) {
          localHistory = localHistory.map(h => h.id === editingId ? { ...h, ...payload } : h);
        } else {
          localHistory.unshift({ ...payload, id: Date.now().toString(), created_at: new Date().toISOString() });
        }
        localStorage.setItem('qr_history_fallback', JSON.stringify(localHistory));
        showToast('QR Code disimpan secara lokal (Fallback)');
      } catch (e) {
        showToast('Gagal menyimpan data', 'error');
      }
    } finally {
      loadHistory();
      setQrTitle('');
      setEditingId(null);
      setIsSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Yakin ingin menghapus QR Code ini?')) return;
    try {
      const { error } = await supabase.from('qrcodes').delete().eq('id', id);
      if (error) throw error;
      showToast('QR Code berhasil dihapus');
    } catch (err) {
      console.error('Supabase delete failed, deleting locally:', err);
      try {
        let localHistory = JSON.parse(localStorage.getItem('qr_history_fallback') || '[]');
        localHistory = localHistory.filter(h => h.id !== id);
        localStorage.setItem('qr_history_fallback', JSON.stringify(localHistory));
        showToast('QR Code dihapus secara lokal (Fallback)');
      } catch (e) {
        showToast('Gagal menghapus data', 'error');
      }
    } finally {
      if (editingId === id) setEditingId(null);
      loadHistory();
    }
  };

  const handleEdit = (item) => {
    setEditingId(item.id);
    setQrTitle(item.title);
    setActiveTab(item.type);
    setFormData(prev => ({ ...prev, [item.type]: item.data_content }));
    setDesignSettings(item.design_settings);
    setCurrentView('generator');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const onDownload = (ext) => {
    qrCode.download({ name: qrTitle || 'QR_Code', extension: ext });
  };

  const handleAddGroup = async () => {
    const code = newGroupName.trim().toUpperCase();
    if (!code) return;
    try {
      const { error } = await supabase.from('workgroups').insert([{ code }]);
      if (error) throw error;
      showToast(`User ${code} berhasil ditambahkan`);
      setNewGroupName('');
      loadGroups();
    } catch (err) {
      showToast('Gagal menambah user', 'error');
    }
  };

  const handleDeleteGroup = async (code) => {
    if (code === 'ADMIN') {
      showToast('User ADMIN tidak dapat dihapus', 'error');
      return;
    }
    if (!window.confirm(`Yakin ingin menghapus user ${code}?`)) return;
    try {
      const { error } = await supabase.from('workgroups').delete().eq('code', code);
      if (error) throw error;
      showToast(`User ${code} berhasil dihapus`);
      loadGroups();
    } catch (err) {
      showToast('Gagal menghapus user', 'error');
    }
  };

  if (!isLoggedIn) {
    return (
      <div className="app-container" style={{ justifyContent: 'center' }}>
        <div className="glass login-screen">
          <img src={logoKlh} alt="Logo" className="login-logo" />
          <div>
            <h1 className="login-title">QR Code Customizer</h1>
            <p className="login-subtitle">Masuk menggunakan kode user Anda</p>
          </div>
          <form onSubmit={handleLogin} className="form-group" style={{ marginBottom: 0 }}>
            <input
              type="text"
              placeholder="Masukkan Kode User..."
              value={inputGroupCode}
              onChange={(e) => setInputGroupCode(e.target.value.toUpperCase())}
              style={{ textAlign: 'center', textTransform: 'uppercase', letterSpacing: '2px', fontWeight: 'bold' }}
              readOnly={showAdminPassword}
            />
            {showAdminPassword && (
              <div style={{ position: 'relative', marginTop: '1rem' }}>
                <input
                  type={showPasswordText ? "text" : "password"}
                  placeholder="Password Admin"
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  style={{ textAlign: 'center' }}
                  autoFocus
                />
                <button
                  type="button"
                  onClick={() => setShowPasswordText(!showPasswordText)}
                  style={{ position: 'absolute', right: '12px', top: '12px', background: 'none', border: 'none', color: 'var(--text-secondary)', cursor: 'pointer' }}
                >
                  {showPasswordText ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
            )}
            {authError && <div style={{ color: 'var(--toast-error)', fontSize: '0.85rem', marginTop: '0.5rem' }}>{authError}</div>}
            <button type="submit" className="btn btn-primary" style={{ marginTop: '1rem' }}>
              <Lock size={18} /> {showAdminPassword ? "Login Admin" : "Masuk"}
            </button>
            {showAdminPassword && (
              <button type="button" className="btn btn-secondary" style={{ marginTop: '0.5rem' }} onClick={() => { setShowAdminPassword(false); setAuthError(''); }}>
                Batal
              </button>
            )}
          </form>
        </div>
      </div>
    );
  }

  const filteredGroups = groupsList.filter(g => g.toLowerCase().includes(adminGroupsSearch.toLowerCase()));
  const filteredAllHistory = history.filter(item => {
    const matchesSearch = item.title.toLowerCase().includes(adminQrSearch.toLowerCase());
    const matchesGroup = adminQrGroupFilter ? item.group_code === adminQrGroupFilter : true;
    return matchesSearch && matchesGroup;
  });

  return (
    <div className="app-container">
      <header className="glass" style={{ width: '100%' }}>
        <div className="header-brand">
          <img src={logoKlh} alt="Logo KLH" />
          <div>
            <h1>Generator QR Code</h1>
            <span>USER: {groupCode === 'ADMIN' ? 'Administrator' : groupCode}</span>
          </div>
        </div>
        <div className="header-actions">
          {groupCode === 'ADMIN' && (
            <button className="btn btn-secondary" onClick={() => setCurrentView(currentView === 'admin' ? 'generator' : 'admin')}>
              {currentView === 'admin' ? <QrCode size={18} /> : <Database size={18} />}
              {currentView === 'admin' ? "Buat QR Code Baru" : "Kelola User"}
            </button>
          )}
          <button className="theme-toggle" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>
            {theme === 'dark' ? <Sun size={20} /> : <Moon size={20} />}
          </button>
          <button className="btn btn-danger" onClick={handleLogout}>
            <LogOut size={18} /> Keluar
          </button>
        </div>
      </header>

      {currentView === 'admin' && groupCode === 'ADMIN' ? (
        <div className="main-layout" style={{ gridTemplateColumns: '1fr 1fr' }}>
          <section className="glass panel">
            <h2 className="panel-title"><Users size={20} /> Daftar User</h2>
            
            <div style={{ margin: '0 0 1rem 0', position: 'relative' }}>
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-secondary)', pointerEvents: 'none' }} />
              <input
                type="text"
                placeholder="Cari user..."
                value={adminGroupsSearch}
                onChange={e => setAdminGroupsSearch(e.target.value)}
                style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: 'var(--input-bg)', border: '1px solid var(--input-border)', borderRadius: '10px', color: 'var(--text-primary)' }}
              />
            </div>

            <div className="form-group" style={{ display: 'flex', flexDirection: 'row', gap: '0.5rem', marginBottom: '1.5rem' }}>
              <input type="text" placeholder="Tambah user baru (mis: GUDANG)" value={newGroupName} onChange={e => setNewGroupName(e.target.value.toUpperCase())} style={{ flexGrow: 1 }} />
              <button className="btn btn-primary" onClick={handleAddGroup}><Plus size={18} /> Tambah</button>
            </div>

            <div className="history-list" style={{ maxHeight: '500px' }}>
              {loadingGroups ? <div className="empty-state">Memuat...</div> : 
               filteredGroups.length === 0 ? <div className="empty-state">Tidak ada user</div> :
               filteredGroups.map(group => (
                <div key={group} className="history-item">
                  <div className="history-item-details">
                    <span className="history-item-title">{group}</span>
                  </div>
                  {group !== 'ADMIN' && (
                    <button className="history-action-btn delete" onClick={() => handleDeleteGroup(group)} title="Hapus User">
                      <Trash2 size={16} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="glass panel">
            <h2 className="panel-title"><History size={20} /> Monitoring QR Code Sistem</h2>
            
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '1rem' }}>
              <div style={{ position: 'relative' }}>
                <Search size={16} style={{ position: 'absolute', left: '12px', top: '13px', color: 'var(--text-secondary)', pointerEvents: 'none' }} />
                <input
                  type="text"
                  placeholder="Cari judul QR..."
                  value={adminQrSearch}
                  onChange={e => setAdminQrSearch(e.target.value)}
                  style={{ width: '100%', padding: '0.75rem 1rem 0.75rem 2.5rem', background: 'var(--input-bg)', border: '1px solid var(--input-border)', borderRadius: '10px', color: 'var(--text-primary)' }}
                />
              </div>

              <div style={{ position: 'relative' }}>
                <div 
                  onClick={() => setIsFilterDropdownOpen(!isFilterDropdownOpen)}
                  style={{ width: '100%', padding: '0.75rem 1rem', background: 'var(--input-bg)', border: '1px solid var(--input-border)', borderRadius: '10px', color: 'var(--text-primary)', cursor: 'pointer', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
                >
                  <span style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {adminQrGroupFilter ? `User: ${adminQrGroupFilter}` : 'Semua User'}
                  </span>
                  <ChevronDown size={16} style={{ flexShrink: 0 }} />
                </div>
                {isFilterDropdownOpen && (
                  <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: '0.5rem', background: 'var(--bg-card)', border: '1px solid var(--border-card)', borderRadius: '10px', zIndex: 100, boxShadow: '0 10px 25px rgba(0,0,0,0.5)', overflow: 'hidden', display: 'flex', flexDirection: 'column' }}>
                    <div style={{ padding: '0.5rem', borderBottom: '1px solid var(--border-card)' }}>
                      <input type="text" placeholder="Ketik nama user..." value={filterDropdownSearch} onChange={(e) => setFilterDropdownSearch(e.target.value)} style={{ width: '100%', padding: '0.5rem', background: 'var(--input-bg)', border: '1px solid var(--input-border)', borderRadius: '6px', color: 'var(--text-primary)', fontSize: '0.85rem' }} autoFocus onClick={(e) => e.stopPropagation()} />
                    </div>
                    <div style={{ maxHeight: '200px', overflowY: 'auto' }}>
                      <div onClick={() => { setAdminQrGroupFilter(''); setIsFilterDropdownOpen(false); setFilterDropdownSearch(''); }} style={{ padding: '0.75rem 1rem', cursor: 'pointer', borderBottom: '1px solid var(--border-card)', background: adminQrGroupFilter === '' ? 'rgba(var(--color-primary-rgb), 0.2)' : 'transparent' }}>
                        Semua User
                      </div>
                      {groupsList.filter(g => g.toLowerCase().includes(filterDropdownSearch.toLowerCase())).map(group => (
                        <div key={group} onClick={() => { setAdminQrGroupFilter(group); setIsFilterDropdownOpen(false); setFilterDropdownSearch(''); }} style={{ padding: '0.75rem 1rem', cursor: 'pointer', borderBottom: '1px solid var(--border-card)', background: adminQrGroupFilter === group ? 'rgba(var(--color-primary-rgb), 0.2)' : 'transparent' }}>
                          {group}
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>

            <div className="history-list" style={{ maxHeight: '500px' }}>
              {isLoadingHistory ? <div className="empty-state">Memuat...</div> : 
               filteredAllHistory.length === 0 ? <div className="empty-state">Tidak ada data</div> :
               filteredAllHistory.map(item => (
                <div key={item.id} className="history-item">
                  <div className="history-item-details">
                    <span className="history-item-title">{item.title}</span>
                    <span className="history-item-meta">User: {item.group_code} • {new Date(item.created_at).toLocaleDateString('id-ID')} • {QR_TYPES.find(t => t.id === item.type)?.label || item.type}</span>
                  </div>
                  <div className="history-item-actions">
                    <button className="history-action-btn delete" onClick={() => handleDelete(item.id)} title="Hapus"><Trash2 size={16} /></button>
                  </div>
                </div>
              ))}
            </div>
          </section>
        </div>
      ) : (
        <main className="main-layout">
          <section className="glass panel">
            <h2 className="panel-title"><Database size={20} /> Input Data QR Code</h2>
            <QRForm activeTab={activeTab} setActiveTab={setActiveTab} formData={formData} setFormData={setFormData} />
            <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border-card)', paddingTop: '1.5rem' }}>
              <QRDesignPanel designSettings={designSettings} setDesignSettings={setDesignSettings} />
            </div>
          </section>

          <section className="glass panel" style={{ position: 'sticky', top: '2rem', height: 'fit-content' }}>
            <h2 className="panel-title"><QrCode size={20} /> Preview & Simpan</h2>
            <div className="preview-container">
              <div className="qr-preview-wrapper" ref={qrCodeRef}></div>
            </div>
            
            <div className="form-group" style={{ marginTop: '1rem' }}>
              <label>Nama / Label QR Code</label>
              <input type="text" value={qrTitle} onChange={e => setQrTitle(e.target.value)} placeholder="Misal: Website KLH Utama" />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '0.5rem' }}>
              <button className={`btn btn-primary ${isSaving ? 'loading' : ''}`} onClick={handleSave} disabled={isSaving}>
                <Save size={18} /> {editingId ? 'Update' : 'Simpan'}
              </button>
              {editingId && (
                <button className="btn btn-secondary" onClick={() => { setEditingId(null); setQrTitle(''); }}>
                  Batal Edit
                </button>
              )}
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginTop: '1rem', borderTop: '1px solid var(--border-card)', paddingTop: '1.5rem' }}>
              <button className="btn btn-secondary" onClick={() => onDownload('png')}><Download size={18} /> PNG</button>
              <button className="btn btn-secondary" onClick={() => onDownload('svg')}><Download size={18} /> SVG</button>
            </div>

            <div style={{ marginTop: '2rem' }}>
              <h3 style={{ fontSize: '1rem', fontWeight: 600, marginBottom: '1rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                <History size={18} /> Riwayat QR Code Anda
              </h3>
              <div className="history-list">
                {isLoadingHistory ? <div className="empty-state">Memuat riwayat...</div> :
                 history.filter(h => h.group_code === groupCode).length === 0 ? <div className="empty-state">Belum ada QR Code yang disimpan</div> :
                 history.filter(h => h.group_code === groupCode).map(item => (
                  <div key={item.id} className={`history-item ${editingId === item.id ? 'is-editing' : ''}`}>
                    <div className="history-item-details">
                      <span className="history-item-title">{item.title}</span>
                      <span className="history-item-meta">{new Date(item.created_at).toLocaleDateString('id-ID')} • {QR_TYPES.find(t => t.id === item.type)?.label || item.type}</span>
                    </div>
                    <div className="history-item-actions">
                      <button className="history-action-btn edit" onClick={() => handleEdit(item)} title="Edit"><Edit3 size={16} /></button>
                      <button className="history-action-btn delete" onClick={() => handleDelete(item.id)} title="Hapus"><Trash2 size={16} /></button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>
        </main>
      )}
      
      {toast.show && (
        <div className={`toast ${toast.type}`}>
          {toast.type === 'success' ? <CheckCircle2 size={20} /> : <AlertTriangle size={20} />}
          {toast.message}
        </div>
      )}
    </div>
  );
}
