import React from 'react';
import { Link2, FileText, Wifi, Contact, MapPin, PhoneCall } from 'lucide-react';

export const QR_TYPES = [
  { id: 'url', label: 'Tautan / URL', icon: Link2 },
  { id: 'text', label: 'Teks Bebas', icon: FileText },
  { id: 'wifi', label: 'Wi-Fi Network', icon: Wifi },
  { id: 'vcard', label: 'Kartu Nama (vCard)', icon: Contact },
  { id: 'gps', label: 'Koordinat GPS', icon: MapPin },
  { id: 'phone', label: 'Nomor Telepon', icon: PhoneCall },
];

// Helper to convert form fields to standard QR payloads
export const generateQRText = (type, data) => {
  if (!data) return '';
  switch (type) {
    case 'url': {
      let url = (data.url || '').trim();
      if (url && !/^https?:\/\//i.test(url)) {
        url = 'https://' + url;
      }
      return url;
    }
    case 'text':
      return data.text || '';
    case 'wifi': {
      const ssid = (data.ssid || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/:/g, '\\:').replace(/,/g, '\\,');
      const password = (data.password || '').replace(/\\/g, '\\\\').replace(/;/g, '\\;').replace(/:/g, '\\:').replace(/,/g, '\\,');
      const encryption = data.encryption || 'WPA';
      const hidden = data.hidden ? 'H:true;' : '';
      return `WIFI:S:${ssid};T:${encryption};P:${password};${hidden};`;
    }
    case 'vcard': {
      const name = data.name || '';
      const phone = data.phone || '';
      const email = data.email || '';
      const org = data.org || '';
      const title = data.title || '';
      const address = data.address || '';
      return [
        'BEGIN:VCARD',
        'VERSION:3.0',
        `N:;${name};;;`,
        `FN:${name}`,
        org ? `ORG:${org}` : '',
        title ? `TITLE:${title}` : '',
        phone ? `TEL:${phone}` : '',
        email ? `EMAIL:${email}` : '',
        address ? `ADR:;;${address};;;;` : '',
        'END:VCARD'
      ].filter(Boolean).join('\n');
    }
    case 'gps': {
      const lat = (data.lat || '').trim();
      const lon = (data.lon || '').trim();
      if (!lat || !lon) return '';
      return `geo:${lat},${lon}`;
    }
    case 'phone': {
      const number = (data.number || '').trim();
      return number ? `tel:${number}` : '';
    }
    default:
      return '';
  }
};

export const QRForm = ({ activeTab, setActiveTab, formData, setFormData }) => {
  const handleInputChange = (field, value) => {
    setFormData((prev) => ({
      ...prev,
      [activeTab]: {
        ...prev[activeTab],
        [field]: value
      }
    }));
  };

  const tabData = formData[activeTab] || {};

  return (
    <div className="form-container">
      {/* Tipe Tab Selector */}
      <div className="tab-container mb-4">
        {QR_TYPES.map((type) => {
          const Icon = type.icon;
          return (
            <button
              key={type.id}
              type="button"
              className={`tab-btn ${activeTab === type.id ? 'active' : ''}`}
              onClick={() => setActiveTab(type.id)}
            >
              <Icon size={16} />
              {type.label}
            </button>
          );
        })}
      </div>

      {/* Tab Contents */}
      <div className="tab-content">
        {activeTab === 'url' && (
          <div className="form-group">
            <label htmlFor="url-input">Tautan Website / URL</label>
            <input
              id="url-input"
              type="text"
              placeholder="Contoh: www.menlhk.go.id atau https://menlhk.go.id"
              value={tabData.url || ''}
              onChange={(e) => handleInputChange('url', e.target.value)}
            />
          </div>
        )}

        {activeTab === 'text' && (
          <div className="form-group">
            <label htmlFor="text-input">Isi Teks / Informasi</label>
            <textarea
              id="text-input"
              rows={4}
              placeholder="Ketik pesan atau informasi apa pun di sini..."
              value={tabData.text || ''}
              onChange={(e) => handleInputChange('text', e.target.value)}
            />
          </div>
        )}

        {activeTab === 'wifi' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="wifi-ssid">Nama Wi-Fi (SSID)</label>
                <input
                  id="wifi-ssid"
                  type="text"
                  placeholder="Nama network Wi-Fi"
                  value={tabData.ssid || ''}
                  onChange={(e) => handleInputChange('ssid', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="wifi-encryption">Keamanan</label>
                <select
                  id="wifi-encryption"
                  value={tabData.encryption || 'WPA'}
                  onChange={(e) => handleInputChange('encryption', e.target.value)}
                >
                  <option value="WPA">WPA/WPA2</option>
                  <option value="WEP">WEP</option>
                  <option value="nopass">Tanpa Sandi (Terbuka)</option>
                </select>
              </div>
            </div>
            {tabData.encryption !== 'nopass' && (
              <div className="form-group">
                <label htmlFor="wifi-password">Kata Sandi (Password)</label>
                <input
                  id="wifi-password"
                  type="password"
                  placeholder="Password Wi-Fi"
                  value={tabData.password || ''}
                  onChange={(e) => handleInputChange('password', e.target.value)}
                />
              </div>
            )}
            <div className="form-group" style={{ flexDirection: 'row', alignItems: 'center', gap: '0.5rem', marginTop: '0.25rem' }}>
              <input
                id="wifi-hidden"
                type="checkbox"
                checked={tabData.hidden || false}
                onChange={(e) => handleInputChange('hidden', e.target.checked)}
                style={{ width: 'auto', cursor: 'pointer' }}
              />
              <label htmlFor="wifi-hidden" style={{ cursor: 'pointer', userSelect: 'none' }}>SSID Tersembunyi (Hidden Network)</label>
            </div>
          </>
        )}

        {activeTab === 'vcard' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vcard-name">Nama Lengkap</label>
                <input
                  id="vcard-name"
                  type="text"
                  placeholder="Contoh: Budi Santoso"
                  value={tabData.name || ''}
                  onChange={(e) => handleInputChange('name', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vcard-phone">Nomor Telepon</label>
                <input
                  id="vcard-phone"
                  type="text"
                  placeholder="Contoh: 08123456789"
                  value={tabData.phone || ''}
                  onChange={(e) => handleInputChange('phone', e.target.value)}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vcard-email">Alamat Email</label>
                <input
                  id="vcard-email"
                  type="email"
                  placeholder="Contoh: budi@menlhk.go.id"
                  value={tabData.email || ''}
                  onChange={(e) => handleInputChange('email', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vcard-org">Instansi / Divisi</label>
                <input
                  id="vcard-org"
                  type="text"
                  placeholder="Contoh: FPPI KLH"
                  value={tabData.org || ''}
                  onChange={(e) => handleInputChange('org', e.target.value)}
                />
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="vcard-title">Jabatan / Pangkat</label>
                <input
                  id="vcard-title"
                  type="text"
                  placeholder="Contoh: Analis Kebijakan"
                  value={tabData.title || ''}
                  onChange={(e) => handleInputChange('title', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="vcard-address">Alamat Kantor</label>
                <input
                  id="vcard-address"
                  type="text"
                  placeholder="Contoh: Jl. Jend. Gatot Subroto"
                  value={tabData.address || ''}
                  onChange={(e) => handleInputChange('address', e.target.value)}
                />
              </div>
            </div>
          </>
        )}

        {activeTab === 'gps' && (
          <>
            <div className="form-row">
              <div className="form-group">
                <label htmlFor="gps-lat">Garis Lintang (Latitude)</label>
                <input
                  id="gps-lat"
                  type="text"
                  placeholder="Contoh: -6.2088"
                  value={tabData.lat || ''}
                  onChange={(e) => handleInputChange('lat', e.target.value)}
                />
              </div>
              <div className="form-group">
                <label htmlFor="gps-lon">Garis Bujur (Longitude)</label>
                <input
                  id="gps-lon"
                  type="text"
                  placeholder="Contoh: 106.8456"
                  value={tabData.lon || ''}
                  onChange={(e) => handleInputChange('lon', e.target.value)}
                />
              </div>
            </div>
            <p className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '-0.5rem' }}>
              Tips: Anda bisa menyalin koordinat ini dari Google Maps untuk menunjukkan lokasi kantor atau tempat rapat.
            </p>
          </>
        )}

        {activeTab === 'phone' && (
          <div className="form-group">
            <label htmlFor="phone-number">Nomor Telepon Direct</label>
            <input
              id="phone-number"
              type="text"
              placeholder="Contoh: +62215704501 atau 08123456789"
              value={tabData.number || ''}
              onChange={(e) => handleInputChange('number', e.target.value)}
            />
            <p className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
              Saat dipindai, HP pengguna akan langsung membuka aplikasi telepon dengan nomor ini terinput.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
