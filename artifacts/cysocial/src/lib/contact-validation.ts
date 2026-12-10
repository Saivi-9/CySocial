export type ContactLocale = 'tr' | 'en' | 'ru' | 'ar';

export interface ContactInquiryInput {
  name: string;
  email: string;
  phone?: string;
  service?: string;
  message: string;
}

export type ContactFormErrors = Partial<Record<'name' | 'email' | 'phone' | 'message', string>>;

const MESSAGES: Record<
  ContactLocale,
  {
    nameRequired: string;
    nameTooLong: string;
    emailInvalid: string;
    phoneInvalid: string;
    messageRequired: string;
    messageTooLong: string;
  }
> = {
  tr: {
    nameRequired: 'Ad zorunludur (en az 2 karakter)',
    nameTooLong: 'Ad en fazla 100 karakter olabilir',
    emailInvalid: 'Geçerli e-posta girin',
    phoneInvalid: 'Geçerli bir telefon numarası girin',
    messageRequired: 'Mesaj zorunludur (en az 5 karakter)',
    messageTooLong: 'Mesaj en fazla 2000 karakter olabilir',
  },
  en: {
    nameRequired: 'Name is required (at least 2 characters)',
    nameTooLong: 'Name must be 100 characters or fewer',
    emailInvalid: 'Enter a valid email address',
    phoneInvalid: 'Enter a valid phone number',
    messageRequired: 'Message is required (at least 5 characters)',
    messageTooLong: 'Message must be 2000 characters or fewer',
  },
  ru: {
    nameRequired: 'Укажите имя (минимум 2 символа)',
    nameTooLong: 'Имя должно содержать не более 100 символов',
    emailInvalid: 'Введите корректный email',
    phoneInvalid: 'Введите корректный номер телефона',
    messageRequired: 'Сообщение обязательно (минимум 5 символов)',
    messageTooLong: 'Сообщение должно содержать не более 2000 символов',
  },
  ar: {
    nameRequired: 'الاسم مطلوب (حرفان على الأقل)',
    nameTooLong: 'يجب ألا يتجاوز الاسم 100 حرف',
    emailInvalid: 'يرجى إدخال بريد إلكتروني صحيح',
    phoneInvalid: 'يرجى إدخال رقم هاتف صحيح',
    messageRequired: 'الرسالة مطلوبة (5 أحرف على الأقل)',
    messageTooLong: 'يجب ألا تتجاوز الرسالة 2000 حرف',
  },
};

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/**
 * Validate multilingual contact inquiry fields across all supported locales (tr, en, ru, ar).
 */
export function validateContactInquiry(
  input: ContactInquiryInput,
  locale: ContactLocale = 'tr',
): ContactFormErrors {
  const copy = MESSAGES[locale] ?? MESSAGES.tr;
  const errors: ContactFormErrors = {};

  const name = input.name.trim();
  if (name.length < 2) {
    errors.name = copy.nameRequired;
  } else if (name.length > 100) {
    errors.name = copy.nameTooLong;
  }

  const email = input.email.trim();
  if (!email || email.length > 254 || !EMAIL_PATTERN.test(email)) {
    errors.email = copy.emailInvalid;
  }

  const phone = (input.phone ?? '').trim();
  if (phone) {
    const digits = phone.replace(/\D/g, '');
    if (!/^[+\d()\s.-]+$/.test(phone) || digits.length < 7 || digits.length > 15) {
      errors.phone = copy.phoneInvalid;
    }
  }

  const message = input.message.trim();
  if (message.length < 5) {
    errors.message = copy.messageRequired;
  } else if (message.length > 2000) {
    errors.message = copy.messageTooLong;
  }

  return errors;
}
