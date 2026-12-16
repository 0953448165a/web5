// Запит на консультацію (форма відвідувача на details.html).
// Поля — за словником моделі docs/model.md.

export interface FeedbackRequest {
  breedCode: string;
  name: string | null;        // необов'язкове: null, якщо не заповнено
  email: string;
  phone: string | null;
  contactDate: string;        // РРРР-ММ-ДД, не раніше завтра
  contactMethod: string | null;
  rating: 1 | 2 | 3 | 4 | 5;
  experience: 0 | 1 | 2 | 3 | 4 | 5;
  comment: string | null;
  agree: true;
}
