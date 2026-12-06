import React, { useState, useRef, useEffect } from 'react';
import { Link, useParams, useSearchParams, useNavigate } from 'react-router-dom';
import {
  QrCode,
  Landmark,
  CreditCard,
  Clock,
  Award,
  ArrowLeft,
  Video,
  Folder,
  HelpCircle,
  CheckCircle2,
  Download,
  UserCog,
  Image,
  Key,
  X,
  BookOpen,
  PlayCircle,
  ShieldCheck,
  Trash2,
  FileText,
  ExternalLink
} from 'lucide-react';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND, validatePasswordComplexity } from '../../context/AppContext';
import { api } from '../../services/api';
import { adaptCourse, adaptClass, adaptEnrollment, adaptUser } from '../../services/adapters';

export function VNPaySandboxPage() {
  const { isLive, pendingEnrollment, confirmVNPayReturn, refreshMyEnrollments, notify } = useApp();
  const [pollStatus, setPollStatus] = useState('PENDING');
  const [confirming, setConfirming] = useState(false);
  const navigate = useNavigate();

  const order = pendingEnrollment || {
    title: 'Selected Program',
    price_paid: 120000,
    order_id: 'PRG1768117706116demo',
    txnRef: 'PRG1768117706116demo',
    payment_method: 'VietQR'
  };

  // Poll GET /api/payments/:txnRef/status every 3 seconds when connected to Live Backend
  useEffect(() => {
    if (!isLive || !pendingEnrollment?.txnRef) return undefined;
    const timer = setInterval(async () => {
      try {
        const res = await api.student.paymentStatus(pendingEnrollment.txnRef);
        setPollStatus(res.status);
        if (res.status === 'SUCCESS') {
          clearInterval(timer);
          await refreshMyEnrollments();
          notify('Payment confirmed automatically via SePay!', 'success');
          navigate('/enrollment-success', { state: { enrollment: pendingEnrollment } });
        }
      } catch {
        // ignore transient poll errors
      }
    }, 3000);
    return () => clearInterval(timer);
  }, [isLive, pendingEnrollment, refreshMyEnrollments, notify, navigate]);

  const handleSuccess = async () => {
    setConfirming(true);
    const res = await confirmVNPayReturn('00');
    setConfirming(false);
    if (res.success) {
      navigate('/enrollment-success', { state: { enrollment: res.enrollment || order } });
    }
  };

  const handleCancel = async () => {
    await confirmVNPayReturn('24');
    navigate('/public-courses');
  };

  return (
    <div style={{ minHeight: '100vh', padding: '40px 16px' }}>
      <div style={{ maxWidth: '820px', margin: '0 auto' }}>
        <div style={{ marginBottom: '16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <button
            type="button"
            onClick={handleCancel}
            style={{ background: 'transparent', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '6px', color: 'var(--text-main)', fontSize: '14px' }}
          >
            <ArrowLeft size={16} /> Back
          </button>
          <span className="badge-pill" style={{ background: '#e0f2fe', color: '#0369a1' }}>
            Status: {pollStatus}
          </span>
        </div>

        <div className="card" style={{ padding: '32px' }}>
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              paddingBottom: '20px',
              marginBottom: '24px',
              borderBottom: '1px solid var(--border-color)'
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
              <span style={{ fontWeight: 900, color: '#0066ff', fontSize: '18px' }}>PROGRAMMIZE PAY</span>
              <span style={{ color: '#cbd5e1' }}>|</span>
              <span style={{ fontWeight: 900, color: '#dc2626', fontSize: '18px' }}>
                VietQR<sup style={{ color: '#0066ff', fontSize: '10px' }}>SePay</sup>
              </span>
            </div>
          </div>

          <div
            style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '8px',
              padding: '12px 16px',
              fontSize: '13px',
              color: '#92400e',
              marginBottom: '24px'
            }}
          >
            ⚠️ Scan the QR code with your banking app and keep the exact transfer reference <strong>{order.txnRef}</strong> so your enrollment activates automatically.
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '28px', alignItems: 'center' }}>
            <div style={{ background: 'rgba(148, 163, 184, 0.08)', padding: '22px', borderRadius: '10px' }}>
              <h3 style={{ fontSize: '17px', fontWeight: 700, marginBottom: '18px' }}>Order Summary</h3>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Item</div>
                <div style={{ fontWeight: 700 }}>{order.title}</div>
              </div>
              <div style={{ marginBottom: '14px' }}>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Amount Due</div>
                <div style={{ fontSize: '24px', fontWeight: 800, color: '#0284c7' }}>
                  {Number(order.price_paid).toLocaleString('en-US')} VND
                </div>
              </div>
              <div style={{ marginBottom: '12px' }}>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Transfer Reference (txnRef)</div>
                <code style={{ fontWeight: 700, fontSize: '14px' }}>{order.txnRef}</code>
              </div>
              <div>
                <div style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>Transaction Fee</div>
                <div style={{ fontWeight: 700 }}>0 VND</div>
              </div>
            </div>

            <div style={{ textAlign: 'center' }}>
              <h4 style={{ fontSize: '16px', fontWeight: 700, marginBottom: '12px' }}>Scan VietQR Code</h4>
              <div
                style={{
                  width: '220px',
                  height: '220px',
                  margin: '0 auto 16px',
                  padding: '10px',
                  border: '2px solid #0284c7',
                  borderRadius: '12px',
                  display: 'flex',
                  alignItems: 'center',
                  justifyContent: 'center',
                  background: '#fff',
                  overflow: 'hidden'
                }}
              >
                {order.qrUrl ? (
                  <img src={order.qrUrl} alt="VietQR Payment" style={{ width: '100%', height: '100%', objectFit: 'contain' }} />
                ) : (
                  <QrCode size={160} color="#0f172a" />
                )}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {(!isLive || (import.meta.env.DEV && import.meta.env.VITE_ENABLE_DEV_PAYMENT_BYPASS === 'true')) && (
                  <button
                    type="button"
                    disabled={confirming}
                    onClick={handleSuccess}
                    className="btn btn-success btn-block"
                    style={{ padding: '11px' }}
                  >
                    {confirming ? 'Confirming...' : '✓ Confirm Payment'}
                  </button>
                )}
                <button type="button" onClick={handleCancel} className="btn btn-light btn-block">
                  Cancel Payment
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
