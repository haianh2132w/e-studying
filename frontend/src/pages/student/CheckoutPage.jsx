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

export function CheckoutPage() {
  const [searchParams] = useSearchParams();
  const type = searchParams.get('type') || 'course';
  const id = Number(searchParams.get('id')) || 1;

  const { isLive, courses, classes, currentUser, csrfToken, initiateEnrollment, notify } = useApp();
  const [paymentMethod, setPaymentMethod] = useState('VietQR');
  const [submitting, setSubmitting] = useState(false);
  const navigate = useNavigate();

  const item =
    type === 'class'
      ? classes.find((c) => Number(c.class_id) === id) || classes[0]
      : courses.find((c) => Number(c.course_id) === id) || courses[0];

  const title = type === 'class' ? item.full_title || item.class_name : item.course_name;
  const price = item.sale_price ?? item.listed_price;
  const durationLabel = type === 'class' ? `${item.total_hours} hrs` : `${item.duration || 0} min`;

  const handleCompleteEnrollment = async (e) => {
    e.preventDefault();
    if (!currentUser) {
      navigate('/login');
      return;
    }
    setSubmitting(true);
    try {
      const pending = await initiateEnrollment({ type, item, paymentMethod });
      if (!pending.requiresPayment) {
        notify('Enrolled for free successfully!', 'success');
        navigate('/enrollment-success', { state: { enrollment: pending } });
      } else {
        navigate('/vnpay-sandbox');
      }
    } catch (err) {
      notify(err.message || 'Unable to initiate enrollment.', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <PublicLayout>
      <div className="container-main" style={{ maxWidth: '1080px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '22px' }}>Checkout</h1>

        <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '28px', alignItems: 'start' }}>
          <form onSubmit={handleCompleteEnrollment} className="card" style={{ padding: '28px' }}>
            <input type="hidden" name="csrfToken" value={csrfToken} />

            <h3 style={{ fontSize: '16.5px', fontWeight: 700, marginBottom: '18px' }}>
              1. Select Payment Method {isLive ? '(VietQR + SePay Webhook)' : ''}
            </h3>

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '14px', marginBottom: '26px' }}>
              {[
                { key: 'VietQR', label: 'VietQR / SePay', icon: <QrCode size={26} color="#0066ff" /> },
                { key: 'Bank Transfer', label: 'Bank Transfer', icon: <Landmark size={26} color="#15803d" /> },
                { key: 'Credit Card', label: 'Credit Card', icon: <CreditCard size={26} color="#eab308" /> }
              ].map((m) => (
                <div
                  key={m.key}
                  onClick={() => setPaymentMethod(m.key)}
                  style={{
                    border: paymentMethod === m.key ? '2px solid #0066ff' : '1px solid var(--border-color)',
                    background: paymentMethod === m.key ? 'var(--primary-light)' : 'var(--bg-card)',
                    borderRadius: '10px',
                    padding: '22px 14px',
                    textAlign: 'center',
                    cursor: 'pointer'
                  }}
                >
                  <div style={{ marginBottom: '8px' }}>{m.icon}</div>
                  <div style={{ fontSize: '13.5px', fontWeight: 600 }}>{m.label}</div>
                </div>
              ))}
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="btn btn-primary btn-block btn-lg"
              style={{ fontWeight: 700, letterSpacing: '0.4px' }}
            >
              {submitting ? 'PROCESSING...' : price === 0 ? 'ENROLL FOR FREE' : 'COMPLETE ENROLLMENT'}
            </button>

            <div
              style={{
                marginTop: '18px',
                padding: '10px 14px',
                borderRadius: '8px',
                background: 'rgba(148, 163, 184, 0.08)',
                border: '1px solid var(--border-color)',
                fontSize: '12px',
                color: 'var(--text-muted)',
                display: 'flex',
                alignItems: 'center',
                gap: '8px'
              }}
            >
              <ShieldCheck size={16} color="#16a34a" />
              <span>
                Secured with Double-Submit CSRF Token &amp; Authoritative Server-Side Price Verification from MySQL.
              </span>
            </div>
          </form>

          <div className="card" style={{ padding: '24px' }}>
            <h3 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '14px' }}>Order Summary</h3>
            <img
              src={item.thumbnail_url}
              alt={title}
              style={{ width: '100%', height: '165px', objectFit: 'cover', borderRadius: '8px', marginBottom: '14px' }}
            />
            <h4 style={{ fontSize: '17px', fontWeight: 800, marginBottom: '10px' }}>{title}</h4>

            <div style={{ display: 'flex', gap: '8px', marginBottom: '12px' }}>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', gap: '4px' }}>
                <Clock size={12} /> {durationLabel}
              </span>
              <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', gap: '4px' }}>
                <Award size={12} /> Certificate
              </span>
            </div>

            <p style={{ fontSize: '13px', color: 'var(--text-muted)', marginBottom: '18px' }}>{item.description}</p>

            <div
              style={{
                paddingTop: '16px',
                borderTop: '1px solid var(--border-color)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between'
              }}
            >
              <span style={{ fontSize: '19px', fontWeight: 800, color: '#0066ff' }}>Total:</span>
              <span style={{ fontSize: '21px', fontWeight: 800, color: '#0066ff', textDecoration: 'underline' }}>
                {price === 0 ? 'FREE' : formatVND(price)}
              </span>
            </div>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

// Payment Gateway: Real VietQR + SePay Polling + Dev Confirm (Live) or Demo Sandbox
