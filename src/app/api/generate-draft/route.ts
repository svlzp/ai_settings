import { NextRequest, NextResponse } from 'next/server';
import { owuiFetch, getActiveProfile } from '@/lib/owui';
import { CNC_MODEL } from '@/lib/config';
import type { Brand, DocType } from '@/lib/kb-classify';

const DOCTYPE_PROMPTS: Record<DocType, (brand: Brand) => string> = {
  alarms: (brand) =>
    `Создай справочное руководство по кодам аварий (ошибок) для ЧПУ системы ${brand}.
Формат:
- Заголовок: "Коды аварий ${brand}"
- Секции по группам: Ошибки программирования (PS), Ошибки сервопривода (SV), Ошибки шпинделя (SP), Системные ошибки (SYS)
- Для каждого кода: номер, описание на русском и английском, причины, методы устранения
- Минимум 20 кодов с полным описанием
- Включи советы по диагностике
Язык: русский/английский билингвальный документ.`,

  params: (brand) =>
    `Создай руководство по ключевым параметрам настройки ЧПУ системы ${brand}.
Формат:
- Заголовок: "Параметры ${brand}"
- Группы: Общие параметры осей, Параметры шпинделя, Параметры серводвигателей, Параметры коррекций
- Для каждого параметра: номер, название, диапазон значений, описание, типичное значение
- Минимум 30 параметров с описаниями
- Включи предупреждения об опасных изменениях
Язык: русский/английский билингвальный документ.`,

  prog: (brand) =>
    `Создай руководство по программированию на ЧПУ системе ${brand}.
Формат:
- Заголовок: "Программирование ${brand}"
- Секции: Структура программы, Основные G-коды, M-коды, Циклы обработки, Макропрограммирование
- Примеры кода для каждой функции
- Таблицы G-кодов и M-кодов с описаниями
- Практические примеры программ (токарная/фрезерная обработка)
Язык: русский/английский билингвальный документ.`,

  maint: (brand) =>
    `Создай руководство по техническому обслуживанию ЧПУ системы ${brand}.
Формат:
- Заголовок: "Техническое обслуживание ${brand}"
- Секции: Ежедневное ТО, Еженедельное ТО, Ежемесячное ТО, Годовое ТО
- Замена фильтров, смазка, проверка кабелей, батарей памяти
- Диагностические процедуры
- Процедуры резервного копирования параметров
Язык: русский/английский билингвальный документ.`,

  manual: (brand) =>
    `Создай руководство оператора для ЧПУ системы ${brand}.
Формат:
- Заголовок: "Руководство оператора ${brand}"
- Секции: Включение/выключение станка, Управление через панель оператора, Ручные режимы (JOG/MPG), Автоматический режим, Смена инструмента, Установка заготовки, Коррекции инструмента
- Пошаговые инструкции для каждой операции
- Описание кнопок и индикаторов панели управления
Язык: русский/английский билингвальный документ.`,

  other: (brand) =>
    `Создай общее техническое руководство для ЧПУ системы ${brand}.
Охвати: описание системы, технические характеристики, основные функции, типичные применения.
Язык: русский/английский билингвальный документ.`,
};

export async function POST(req: NextRequest) {
  try {
    const { brand, docType } = await req.json() as { brand: Brand; docType: DocType };

    if (!brand || !docType) {
      return NextResponse.json({ error: 'brand and docType required' }, { status: 400 });
    }

    const profile = await getActiveProfile();
    const promptFn = DOCTYPE_PROMPTS[docType] ?? DOCTYPE_PROMPTS.other;
    const userPrompt = promptFn(brand);

    const res = await owuiFetch('/api/chat/completions', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: CNC_MODEL,
        messages: [
          {
            role: 'user',
            content: userPrompt,
          },
        ],
        stream: false,
        temperature: 0.3,
        max_tokens: 4000,
      }),
    }, profile);

    if (!res.ok) throw new Error(`Chat API ${res.status}: ${await res.text()}`);

    const data = await res.json();
    const content: string = data.choices?.[0]?.message?.content ?? '';

    const filename = `${brand.toLowerCase().replace(/\s+/g, '_')}_${docType}_draft.md`;

    return NextResponse.json({ content, filename, brand, docType });
  } catch (err) {
    return NextResponse.json({ error: String(err) }, { status: 500 });
  }
}
