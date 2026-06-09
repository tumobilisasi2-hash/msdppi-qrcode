import React, { useState } from 'react';
import { Palette, Layers, Image as ImageIcon } from 'lucide-react';
import logoKlh from '../assets/logo-klh.png';

const DOT_TYPES = [
  { id: 'square', label: 'Kotak (Square)' },
  { id: 'dots', label: 'Bulat (Dots)' },
  { id: 'rounded', label: 'Tepi Bulat (Rounded)' },
  { id: 'extra-rounded', label: 'Bulat Tebal (Extra-Rounded)' },
  { id: 'classy', label: 'Klasik (Classy)' },
  { id: 'classy-rounded', label: 'Klasik Bulat (Classy-Rounded)' }
];

const CORNER_SQUARE_TYPES = [
  { id: 'square', label: 'Kotak (Square)' },
  { id: 'dot', label: 'Lingkaran (Dot)' },
  { id: 'extra-rounded', label: 'Bulat Tebal (Extra-Rounded)' }
];

const CORNER_DOT_TYPES = [
  { id: 'square', label: 'Kotak (Square)' },
  { id: 'dot', label: 'Lingkaran (Dot)' }
];

export const QRDesignPanel = ({ designSettings, setDesignSettings }) => {
  const [activeSection, setActiveSection] = useState('colors'); // colors, shapes, logo

  const onChangeSetting = (key, value) => {
    setDesignSettings((prev) => ({
      ...prev,
      [key]: value
    }));
  };

  const handleLogoUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      const img = new Image();
      img.onload = () => {
        const canvas = document.createElement('canvas');
        const MAX_WIDTH = 120;
        const MAX_HEIGHT = 120;
        let width = img.width;
        let height = img.height;

        if (width > height) {
          if (width > MAX_WIDTH) {
            height *= MAX_WIDTH / width;
            width = MAX_WIDTH;
          }
        } else {
          if (height > MAX_HEIGHT) {
            width *= MAX_HEIGHT / height;
            height = MAX_HEIGHT;
          }
        }

        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, width, height);

        // Compress to optimized JPEG
        const compressedBase64 = canvas.toDataURL('image/jpeg', 0.85);
        onChangeSetting('image', compressedBase64);
        onChangeSetting('logoType', 'custom');
      };
      img.src = event.target.result;
    };
    reader.readAsDataURL(file);
  };

  const selectPresetLogo = (type) => {
    if (type === 'klh') {
      onChangeSetting('image', logoKlh);
      onChangeSetting('logoType', 'klh');
    } else {
      onChangeSetting('image', '');
      onChangeSetting('logoType', 'none');
    }
  };

  const toggleSection = (section) => {
    setActiveSection(activeSection === section ? '' : section);
  };

  return (
    <div className="design-panel-container" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
      
      {/* SECTION 1: WARNA & GRADASI */}
      <div className="design-section">
        <div className="design-section-header" onClick={() => toggleSection('colors')}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Palette size={18} style={{ color: 'var(--color-secondary)' }} />
            Warna & Gradasi QR
          </span>
          <span>{activeSection === 'colors' ? '▲' : '▼'}</span>
        </div>
        
        {activeSection === 'colors' && (
          <div className="design-section-content">
            {/* Tipe Warna QR */}
            <div className="form-group">
              <label>Tipe Warna QR</label>
              <select
                value={designSettings.colorType}
                onChange={(e) => onChangeSetting('colorType', e.target.value)}
              >
                <option value="single">Satu Warna Solid</option>
                <option value="gradient">Gradasi Dua Warna</option>
              </select>
            </div>

            {/* Pilihan Warna QR */}
            {designSettings.colorType === 'single' ? (
              <div className="form-group">
                <label>Warna Utama QR</label>
                <div className="color-picker-row">
                  <div className="color-picker-wrapper">
                    <input
                      type="color"
                      value={designSettings.dotsColor}
                      onChange={(e) => onChangeSetting('dotsColor', e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    className="color-picker-text"
                    value={designSettings.dotsColor.toUpperCase()}
                    onChange={(e) => onChangeSetting('dotsColor', e.target.value)}
                  />
                </div>
              </div>
            ) : (
              <>
                <div className="form-row">
                  <div className="form-group">
                    <label>Warna Awal (Start)</label>
                    <div className="color-picker-row">
                      <div className="color-picker-wrapper">
                        <input
                          type="color"
                          value={designSettings.dotsColor}
                          onChange={(e) => onChangeSetting('dotsColor', e.target.value)}
                        />
                      </div>
                      <input
                        type="text"
                        className="color-picker-text"
                        value={designSettings.dotsColor.toUpperCase()}
                        onChange={(e) => onChangeSetting('dotsColor', e.target.value)}
                      />
                    </div>
                  </div>
                  <div className="form-group">
                    <label>Warna Akhir (End)</label>
                    <div className="color-picker-row">
                      <div className="color-picker-wrapper">
                        <input
                          type="color"
                          value={designSettings.dotsColor2}
                          onChange={(e) => onChangeSetting('dotsColor2', e.target.value)}
                        />
                      </div>
                      <input
                        type="text"
                        className="color-picker-text"
                        value={designSettings.dotsColor2.toUpperCase()}
                        onChange={(e) => onChangeSetting('dotsColor2', e.target.value)}
                      />
                    </div>
                  </div>
                </div>

                <div className="form-row">
                  <div className="form-group">
                    <label>Tipe Gradasi</label>
                    <select
                      value={designSettings.gradientType}
                      onChange={(e) => onChangeSetting('gradientType', e.target.value)}
                    >
                      <option value="linear">Linear (Garis Lurus)</option>
                      <option value="radial">Radial (Melingkar)</option>
                    </select>
                  </div>
                  {designSettings.gradientType === 'linear' && (
                    <div className="form-group">
                      <label>Sudut Putar (Rotasi: {designSettings.gradientRotation}°)</label>
                      <input
                        type="range"
                        min="0"
                        max="360"
                        value={designSettings.gradientRotation}
                        onChange={(e) => onChangeSetting('gradientRotation', parseInt(e.target.value))}
                        style={{ height: '36px', cursor: 'pointer' }}
                      />
                    </div>
                  )}
                </div>
              </>
            )}

            {/* Warna Latar Belakang */}
            <div className="form-group">
              <label>Latar Belakang (Background)</label>
              <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '0.5rem' }}>
                <input
                  type="checkbox"
                  id="bg-transparent"
                  checked={designSettings.bgTransparent}
                  onChange={(e) => onChangeSetting('bgTransparent', e.target.checked)}
                  style={{ width: 'auto', cursor: 'pointer' }}
                />
                <label htmlFor="bg-transparent" style={{ cursor: 'pointer', userSelect: 'none' }}>Transparan</label>
              </div>
              {!designSettings.bgTransparent && (
                <div className="color-picker-row">
                  <div className="color-picker-wrapper">
                    <input
                      type="color"
                      value={designSettings.bgColor}
                      onChange={(e) => onChangeSetting('bgColor', e.target.value)}
                    />
                  </div>
                  <input
                    type="text"
                    className="color-picker-text"
                    value={designSettings.bgColor.toUpperCase()}
                    onChange={(e) => onChangeSetting('bgColor', e.target.value)}
                  />
                </div>
              )}
            </div>
          </div>
        )}
      </div>

      {/* SECTION 2: BENTUK & POLA QR */}
      <div className="design-section">
        <div className="design-section-header" onClick={() => toggleSection('shapes')}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <Layers size={18} style={{ color: 'var(--color-secondary)' }} />
            Bentuk & Pola QR
          </span>
          <span>{activeSection === 'shapes' ? '▲' : '▼'}</span>
        </div>

        {activeSection === 'shapes' && (
          <div className="design-section-content">
            {/* Pola Titik QR */}
            <div className="form-group">
              <label>Pola Titik (Dots Pattern)</label>
              <select
                value={designSettings.dotsType}
                onChange={(e) => onChangeSetting('dotsType', e.target.value)}
              >
                {DOT_TYPES.map(type => (
                  <option key={type.id} value={type.id}>{type.label}</option>
                ))}
              </select>
            </div>

            {/* Bingkai Sudut */}
            <div className="form-row">
              <div className="form-group">
                <label>Bingkai Sudut (Corners Square)</label>
                <select
                  value={designSettings.cornersSquareType}
                  onChange={(e) => onChangeSetting('cornersSquareType', e.target.value)}
                >
                  {CORNER_SQUARE_TYPES.map(type => (
                    <option key={type.id} value={type.id}>{type.label}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Titik Sudut (Corners Dot)</label>
                <select
                  value={designSettings.cornersDotType}
                  onChange={(e) => onChangeSetting('cornersDotType', e.target.value)}
                >
                  {CORNER_DOT_TYPES.map(type => (
                    <option key={type.id} value={type.id}>{type.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Warna Kustom untuk Sudut */}
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <input
                type="checkbox"
                id="custom-corner-colors"
                checked={designSettings.customCornerColors}
                onChange={(e) => onChangeSetting('customCornerColors', e.target.checked)}
                style={{ width: 'auto', cursor: 'pointer' }}
              />
              <label htmlFor="custom-corner-colors" style={{ cursor: 'pointer', userSelect: 'none' }}>Gunakan warna kustom untuk sudut</label>
            </div>

            {designSettings.customCornerColors && (
              <div className="form-row" style={{ marginTop: '0.5rem' }}>
                <div className="form-group">
                  <label>Warna Bingkai Sudut</label>
                  <div className="color-picker-row">
                    <div className="color-picker-wrapper">
                      <input
                        type="color"
                        value={designSettings.cornersSquareColor}
                        onChange={(e) => onChangeSetting('cornersSquareColor', e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      className="color-picker-text"
                      value={designSettings.cornersSquareColor.toUpperCase()}
                      onChange={(e) => onChangeSetting('cornersSquareColor', e.target.value)}
                    />
                  </div>
                </div>
                <div className="form-group">
                  <label>Warna Titik Sudut</label>
                  <div className="color-picker-row">
                    <div className="color-picker-wrapper">
                      <input
                        type="color"
                        value={designSettings.cornersDotColor}
                        onChange={(e) => onChangeSetting('cornersDotColor', e.target.value)}
                      />
                    </div>
                    <input
                      type="text"
                      className="color-picker-text"
                      value={designSettings.cornersDotColor.toUpperCase()}
                      onChange={(e) => onChangeSetting('cornersDotColor', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION 3: PENYISIPAN LOGO */}
      <div className="design-section">
        <div className="design-section-header" onClick={() => toggleSection('logo')}>
          <span style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
            <ImageIcon size={18} style={{ color: 'var(--color-secondary)' }} />
            Logo di Tengah QR
          </span>
          <span>{activeSection === 'logo' ? '▲' : '▼'}</span>
        </div>

        {activeSection === 'logo' && (
          <div className="design-section-content">
            {/* Pilihan Logo Bawaan (Preset) */}
            <div className="form-group">
              <label>Pilihan Cepat (Preset Logo)</label>
              <div className="preset-selector">
                <button
                  type="button"
                  className={`preset-option ${designSettings.logoType === 'none' ? 'active' : ''}`}
                  onClick={() => selectPresetLogo('none')}
                >
                  Tanpa Logo
                </button>
                <button
                  type="button"
                  className={`preset-option ${designSettings.logoType === 'klh' ? 'active' : ''}`}
                  onClick={() => selectPresetLogo('klh')}
                >
                  <img src={logoKlh} alt="Logo KLH" />
                  Logo KLH
                </button>
              </div>
            </div>

            {/* Unggah Logo Kustom */}
            <div className="form-group">
              <label htmlFor="logo-upload-input">Unggah Logo Kustom (Kompres Otomatis)</label>
              <input
                id="logo-upload-input"
                type="file"
                accept="image/*"
                onChange={handleLogoUpload}
                style={{ padding: '0.5rem' }}
              />
              <p className="text-secondary" style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                Format didukung: PNG, JPG, WEBP. Gambar Anda akan langsung dikompres otomatis demi kecepatan unduh.
              </p>
            </div>

            {/* Opsi Tampilan Logo */}
            {designSettings.image && (
              <>
                <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                  <input
                    type="checkbox"
                    id="hide-bg-dots"
                    checked={designSettings.hideBackgroundDots}
                    onChange={(e) => onChangeSetting('hideBackgroundDots', e.target.checked)}
                    style={{ width: 'auto', cursor: 'pointer' }}
                  />
                  <label htmlFor="hide-bg-dots" style={{ cursor: 'pointer', userSelect: 'none' }}>Bersihkan area QR di belakang logo</label>
                </div>

                <div className="form-group" style={{ marginTop: '0.5rem' }}>
                  <label>Ukuran Logo di QR (Skala: {Math.round(designSettings.imageSize * 100)}%)</label>
                  <input
                    type="range"
                    min="0.1"
                    max="0.5"
                    step="0.05"
                    value={designSettings.imageSize}
                    onChange={(e) => onChangeSetting('imageSize', parseFloat(e.target.value))}
                    style={{ height: '36px', cursor: 'pointer' }}
                  />
                </div>
              </>
            )}
          </div>
        )}
      </div>

    </div>
  );
};
