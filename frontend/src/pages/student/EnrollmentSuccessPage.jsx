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

export function EnrollmentSuccessPage() {
  return (
    <PublicLayout>
      <div className="container-main" style={{ maxWidth: '620px', textAlign: 'center', padding: '60px 20px' }}>
        <div className="card" style={{ padding: '40px 32px' }}>
          <div
            style={{
              width: '68px',
              height: '68px',
              borderRadius: '50%',
              background: '#dcfce7',
              color: '#16a34a',
              display: 'inline-flex',
              alignItems: 'center',
              justifyContent: 'center',
              marginBottom: '18px'
            }}
          >
            <CheckCircle2 size={38} />
          </div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, marginBottom: '10px' }}>Enrollment Successful!</h1>
          <p style={{ fontSize: '14.5px', color: 'var(--text-muted)', marginBottom: '26px' }}>
            Your transaction has been confirmed and your course/class enrollment is now ACTIVE.
          </p>
          <div style={{ display: 'flex', gap: '12px', justifyContent: 'center' }}>
            <Link to="/my-courses" className="btn btn-primary">Go to My Courses</Link>
            <Link to="/my-enrollments" className="btn btn-outline-primary">View My Enrollments</Link>
          </div>
        </div>
      </div>
    </PublicLayout>
  );
}

// Interactive Lesson & Quiz Player (Live NestJS + Demo fallback)
