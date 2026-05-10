import React, { useEffect, useState } from 'react';
import { Html5QrcodeScanner } from 'html5-qrcode';

const QRScanner = ({ onScanSuccess }) => {
  const [scanResult, setScanResult] = useState(null);

  useEffect(() => {
    // Initialize the scanner on component mount
    const scanner = new Html5QrcodeScanner(
      "reader",
      { fps: 10, qrbox: { width: 250, height: 250 } },
      false
    );

    scanner.render(
      (decodedText) => {
        setScanResult(decodedText);
        scanner.clear(); // Stop scanning once we get a result
        if (onScanSuccess) onScanSuccess(decodedText);
      },
      (errorMessage) => {
        // Ignore normal scanning errors (like "no code found")
      }
    );

    // Cleanup when component unmounts
    return () => {
      scanner.clear().catch(console.error);
    };
  }, [onScanSuccess]);

  return (
    <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
      <h3 style={{ color: 'var(--accent-primary)', marginBottom: '1rem' }}>Scan Event Ticket</h3>
      
      {scanResult ? (
        <div>
          <h4 style={{ color: 'var(--accent-secondary)' }}>Success!</h4>
          <p>Scanned ID: {scanResult}</p>
          <button className="btn-primary" onClick={() => setScanResult(null)} style={{ marginTop: '1rem' }}>
            Scan Another
          </button>
        </div>
      ) : (
        <div id="reader" style={{ width: '100%', maxWidth: '400px', margin: '0 auto', background: 'rgba(255,255,255,0.1)' }}></div>
      )}
    </div>
  );
};

export default QRScanner;
