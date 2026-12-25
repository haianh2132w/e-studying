import React, { useEffect } from 'react';
<<<<<<< HEAD
import { useNavigate } from 'react-router-dom';
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND } from '../../context/AppContext';
import { useLanguage } from '../../context/LanguageContext';

export function MyEnrollmentsPage() {
  const { isLive, currentUser, enrollments, refreshMyEnrollments } = useApp();
  const { tr } = useLanguage();
  const navigate = useNavigate();
=======
import PublicLayout from '../../components/layout/PublicLayout';
import { useApp, formatVND } from '../../context/AppContext';

export function MyEnrollmentsPage() {
  const { isLive, currentUser, enrollments, refreshMyEnrollments } = useApp();
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be

  useEffect(() => {
    if (isLive && currentUser) void refreshMyEnrollments();
  }, [isLive, currentUser, refreshMyEnrollments]);

  const list = isLive ? enrollments : enrollments.filter((e) => !currentUser || e.user_id === currentUser.id);

  return (
    <PublicLayout>
      <div className="container-main">
<<<<<<< HEAD
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>
          {tr('Lịch sử đăng ký & Thanh toán', 'My Enrollments & Payment History')}
        </h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', marginBottom: '22px' }}>
          {tr(
            'Xem tất cả đơn đăng ký khóa học và lớp học, phương thức thanh toán và trạng thái kích hoạt.',
            'View all course and class registrations, enrollment dates, payment methods, and statuses.'
          )}
=======
        <h1 style={{ fontSize: '28px', fontWeight: 800, marginBottom: '8px' }}>My Enrollments &amp; Payment History</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '14.5px', marginBottom: '22px' }}>
          View all course and class registrations, enrollment dates, payment methods, and statuses.
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
        </p>

        <div className="card" style={{ overflow: 'hidden' }}>
          <table className="data-table">
            <thead>
              <tr>
                <th>ID</th>
<<<<<<< HEAD
                <th>{tr('LOẠI', 'TYPE')}</th>
                <th style={{ textAlign: 'left' }}>{tr('TÊN KHÓA HỌC / LỚP HỌC', 'COURSE / CLASS TITLE')}</th>
                <th>{tr('SỐ TIỀN', 'PRICE PAID')}</th>
                <th>{tr('PHƯƠNG THỨC', 'PAYMENT METHOD')}</th>
                <th>{tr('NGÀY ĐĂNG KÝ', 'ENROLLED DATE')}</th>
                <th>{tr('TRẠNG THÁI', 'STATUS')}</th>
                <th>{tr('THAO TÁC', 'ACTION')}</th>
=======
                <th>TYPE</th>
                <th style={{ textAlign: 'left' }}>COURSE / CLASS TITLE</th>
                <th>PRICE PAID</th>
                <th>PAYMENT METHOD</th>
                <th>ENROLLED DATE</th>
                <th>STATUS</th>
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              </tr>
            </thead>
            <tbody>
              {list.length === 0 ? (
                <tr>
<<<<<<< HEAD
                  <td colSpan={8} style={{ padding: '32px', color: 'var(--text-muted)' }}>
                    {tr('Chưa có lịch sử đăng ký nào.', 'No enrollment records found.')}
                  </td>
                </tr>
              ) : (
                list.map((e) => {
                  const rawStatus = e.statusRaw || (e.status === 1 ? 'ACTIVE' : 'PENDING');
                  return (
                    <tr key={e.id}>
                      <td>#{e.id}</td>
                      <td>
                        <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', textTransform: 'uppercase' }}>
                          {e.type === 'class' ? tr('Lớp học', 'Class') : tr('Khóa học', 'Course')}
                        </span>
                      </td>
                      <td style={{ textAlign: 'left', fontWeight: 700 }}>{e.title}</td>
                      <td style={{ fontWeight: 700, color: '#16a34a' }}>{formatVND(e.price_paid)}</td>
                      <td>{e.payment_method}</td>
                      <td>{e.enrolled_at}</td>
                      <td>
                        <span className={`badge-pill ${e.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                          {rawStatus === 'ACTIVE'
                            ? tr('ĐÃ KÍCH HOẠT', 'ACTIVE')
                            : rawStatus === 'PENDING'
                              ? tr('CHỜ THANH TOÁN', 'PENDING')
                              : tr('ĐÃ HỦY', rawStatus)}
                        </span>
                      </td>
                      <td>
                        {rawStatus === 'PENDING' ? (
                          <button
                            type="button"
                            className="btn btn-primary"
                            style={{ padding: '5px 12px', fontSize: '12.5px' }}
                            onClick={() => navigate(`/enrollment?type=${e.type}&id=${e.item_id}`)}
                          >
                            {tr('Thanh toán QR', 'Pay QR')}
                          </button>
                        ) : e.status === 1 ? (
                          <button
                            type="button"
                            className="btn btn-light"
                            style={{ padding: '5px 12px', fontSize: '12.5px' }}
                            onClick={() => navigate(e.type === 'class' ? `/my-class-details/${e.item_id}` : `/learn/${e.item_id}`)}
                          >
                            {tr('Vào học', 'Open')}
                          </button>
                        ) : (
                          <button
                            type="button"
                            className="btn btn-light"
                            style={{ padding: '5px 12px', fontSize: '12.5px' }}
                            onClick={() => navigate(`/enrollment?type=${e.type}&id=${e.item_id}`)}
                          >
                            {tr('Đăng ký lại', 'Retry')}
                          </button>
                        )}
                      </td>
                    </tr>
                  );
                })
=======
                  <td colSpan={7} style={{ padding: '32px', color: 'var(--text-muted)' }}>No enrollment records found.</td>
                </tr>
              ) : (
                list.map((e) => (
                  <tr key={e.id}>
                    <td>#{e.id}</td>
                    <td>
                      <span className="badge-pill" style={{ background: '#eef5ff', color: '#0066ff', textTransform: 'uppercase' }}>
                        {e.type}
                      </span>
                    </td>
                    <td style={{ textAlign: 'left', fontWeight: 700 }}>{e.title}</td>
                    <td style={{ fontWeight: 700, color: '#16a34a' }}>{formatVND(e.price_paid)}</td>
                    <td>{e.payment_method}</td>
                    <td>{e.enrolled_at}</td>
                    <td>
                      <span className={`badge-pill ${e.status === 1 ? 'badge-active' : 'badge-inactive'}`}>
                        {e.statusRaw || (e.status === 1 ? 'ACTIVE' : 'PENDING')}
                      </span>
                    </td>
                  </tr>
                ))
>>>>>>> c876f630a4d66606278075ea5e9d6fb148cee5be
              )}
            </tbody>
          </table>
        </div>
      </div>
    </PublicLayout>
  );
}
