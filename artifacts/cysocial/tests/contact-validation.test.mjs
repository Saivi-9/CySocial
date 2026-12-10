import test from 'node:test';
import assert from 'node:assert/strict';
import { validateContactInquiry } from '../src/lib/contact-validation.ts';

const validInquiry = {
  name: 'Ayşe Yılmaz',
  email: '  ayse@cysocial.com  ',
  phone: '+90 533 000 0000',
  service: 'SEO Optimizasyonu',
  message: 'Kurumsal SEO ve sosyal medya yönetimi hakkında teklif almak istiyorum.',
};

test('validateContactInquiry accepts valid inquiry with trimmed email and optional phone', () => {
  assert.deepEqual(validateContactInquiry(validInquiry, 'tr'), {});
  assert.deepEqual(validateContactInquiry({ ...validInquiry, phone: '' }, 'en'), {});
});

test('validateContactInquiry returns localized errors for all 4 supported locales', () => {
  const empty = { name: ' ', email: 'invalid', phone: '123', message: 'hi' };

  const trErrors = validateContactInquiry(empty, 'tr');
  assert.match(trErrors.name ?? '', /Ad zorunludur/);
  assert.match(trErrors.email ?? '', /Geçerli e-posta/);
  assert.match(trErrors.phone ?? '', /telefon/);
  assert.match(trErrors.message ?? '', /Mesaj zorunludur/);

  const enErrors = validateContactInquiry(empty, 'en');
  assert.match(enErrors.name ?? '', /Name is required/);
  assert.match(enErrors.email ?? '', /valid email/);
  assert.match(enErrors.phone ?? '', /valid phone/);
  assert.match(enErrors.message ?? '', /Message is required/);

  const ruErrors = validateContactInquiry(empty, 'ru');
  assert.match(ruErrors.name ?? '', /Укажите имя/);
  assert.match(ruErrors.email ?? '', /email/);
  assert.match(ruErrors.phone ?? '', /телефона/);
  assert.match(ruErrors.message ?? '', /Сообщение/);

  const arErrors = validateContactInquiry(empty, 'ar');
  assert.match(arErrors.name ?? '', /الاسم/);
  assert.match(arErrors.email ?? '', /بريد/);
  assert.match(arErrors.phone ?? '', /هاتف/);
  assert.match(arErrors.message ?? '', /الرسالة/);
});

test('validateContactInquiry enforces upper length limits', () => {
  const errors = validateContactInquiry(
    {
      name: 'a'.repeat(101),
      email: 'ok@example.com',
      phone: '+905330000000',
      message: 'm'.repeat(2001),
    },
    'en',
  );
  assert.ok(errors.name);
  assert.equal(errors.email, undefined);
  assert.equal(errors.phone, undefined);
  assert.ok(errors.message);
});
