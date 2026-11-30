// Service worker: تذكير قبل الموعد ب 15 دقيقة
self.addEventListener('install', () => self.skipWaiting());
self.addEventListener('activate', e => e.waitUntil(self.clients.claim()));

self.addEventListener('push', e => {
  let d = {};
  try { d = e.data ? e.data.json() : {}; } catch (x) {}
  e.waitUntil(self.registration.showNotification(d.title || 'تذكير بالموعد', {
    body: d.body || '', tag: d.id || 'rem', renotify: true, requireInteraction: true,
    vibrate: [300, 100, 300], data: d, dir: 'rtl', lang: 'ar',
    actions: [{ action: 'yes', title: '✅ أكيد جاي' }]
  }));
});

async function confirmIt(d) {
  const r = await fetch(d.sb + '/rest/v1/rpc/confirm_booking', {
    method: 'POST',
    headers: { apikey: d.key, Authorization: 'Bearer ' + d.key, 'Content-Type': 'application/json' },
    body: JSON.stringify({ p_booking_id: d.id, p_phone: d.phone })
  });
  return r.ok;
}

self.addEventListener('notificationclick', e => {
  const d = e.notification.data || {};
  e.notification.close();
  if (e.action === 'yes') {
    e.waitUntil(confirmIt(d).then(ok => self.registration.showNotification(
      ok ? '✅ تم تأكيد الحضور' : '⚠️ ما تأكدش الحجز',
      { body: ok ? 'كنتسناوك. شكراً!' : 'حل الموقع وأكد من "حجوزاتي".', tag: (d.id || 'rem') + '-ok', dir: 'rtl', lang: 'ar' }
    )).catch(() => {}));
    return;
  }
  const url = (d.site || self.registration.scope) + '?confirm=' + encodeURIComponent(d.id || '');
  e.waitUntil(self.clients.openWindow(url));
});
