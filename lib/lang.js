import { cookies, headers } from 'next/headers';

export function getLang() {
  const saved = cookies().get('ds_lang')?.value;
  if (['en', 'ru', 'uk'].includes(saved)) return saved;
  const first = (headers().get('accept-language') || '').slice(0, 2).toLowerCase();
  return first === 'ru' || first === 'uk' ? first : 'en';
}
