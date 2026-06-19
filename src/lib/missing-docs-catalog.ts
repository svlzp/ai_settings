import type { Brand, DocType } from './kb-classify';

export interface CatalogEntry {
  series?: string;
  docType: DocType;
  status: 'have' | 'missing' | 'partial';
  title: string;
  docNumber?: string;
  priority: 'high' | 'medium' | 'low';
  note?: string;
}

// Curated from a manual 110-question KB test (25.05.2026) + Fanuc B-6xxxx manual
// inventory — kept as static reference data since it encodes domain knowledge
// (which controller series a document covers) that can't be derived from
// filenames alone. Re-check against D:\cnc_doc\needs\cnc_knowledge_gaps.html
// and missing_manuals.txt if the KB grows substantially.
export const DOC_CATALOG: Partial<Record<Brand, CatalogEntry[]>> = {
  Fanuc: [
    { series: '0i-B/C', docType: 'manual', status: 'have', title: 'Operator 0i-TC/0i-MC/0i-Mate TC/MC', docNumber: 'B-64114, B-64124, B-64134, B-64144', priority: 'low' },
    { series: '0i-B/C', docType: 'maint', status: 'have', title: 'Maintenance Manual 0i', docNumber: 'B-64115', priority: 'low' },
    { series: '0i-B/C', docType: 'params', status: 'have', title: 'Parameters 0i-B', docNumber: 'B-64120, B-64344 (Macro)', priority: 'low' },
    { series: '0i-B/C', docType: 'prog', status: 'missing', title: 'Programming Manual 0-C/0i-B', docNumber: 'B-64314EN', priority: 'medium', note: '#5 приоритет поиска' },
    { series: '0i-D', docType: 'manual', status: 'have', title: 'Operator 0i-D', docNumber: 'B-64304', priority: 'low' },
    { series: '0i-D', docType: 'maint', status: 'have', title: 'Maintenance 0i-D', docNumber: 'B-64305', priority: 'low' },
    { series: '0i-D', docType: 'params', status: 'have', title: 'Parameters 0i-D', docNumber: 'B-64310', priority: 'low' },
    { series: '0i-D', docType: 'prog', status: 'missing', title: 'Programming Manual 0i-D', docNumber: 'B-66304EN', priority: 'high', note: '#3 приоритет поиска' },
    { series: '0i-D', docType: 'alarms', status: 'missing', title: 'PMC Programming/Maintenance 0i-D', docNumber: 'B-64393EN / B-64125EN', priority: 'medium' },
    { series: '0i-F', docType: 'manual', status: 'have', title: 'Operator 0i-F / 0i-TF / 0i-MF', docNumber: 'B-64604', priority: 'low' },
    { series: '0i-F', docType: 'maint', status: 'have', title: 'Maintenance 0i-F', docNumber: 'B-64605', priority: 'low' },
    { series: '0i-F', docType: 'params', status: 'have', title: 'Parameters 0i-F', docNumber: 'B-64610, B-64700 (доп.)', priority: 'low' },
    { series: '0i-F', docType: 'prog', status: 'missing', title: 'Programming Manual 0i-F', docNumber: 'B-68030EN', priority: 'high', note: '#2 приоритет поиска' },
    { series: '0i-F', docType: 'alarms', status: 'missing', title: 'PMC Programming 0i-F', docNumber: 'B-64693EN', priority: 'medium' },
    { series: '0i-F', docType: 'other', status: 'missing', title: 'Connection Manual 0i-F', docNumber: 'B-68024EN', priority: 'low' },
    { series: '30i/31i/32i', docType: 'manual', status: 'have', title: 'Operator 30i/31i/32i', docNumber: 'B-64484', priority: 'low' },
    { series: '30i/31i/32i', docType: 'maint', status: 'have', title: 'Maintenance 30i', docNumber: 'B-64485', priority: 'low' },
    { series: '30i/31i/32i', docType: 'params', status: 'have', title: 'Parameters 30i', docNumber: 'B-64490', priority: 'low' },
    { series: '30i/31i/32i', docType: 'prog', status: 'missing', title: 'Programming Manual 30i/31i/32i-B', docNumber: 'B-64460EN', priority: 'high', note: '#1 приоритет — самый важный пробел во всей базе' },
    { series: '30i/31i/32i', docType: 'alarms', status: 'missing', title: 'PMC Programming 30i/31i', docNumber: 'B-64443EN', priority: 'medium' },
    { series: '30i/31i/32i', docType: 'other', status: 'missing', title: 'Connection Manual 30i/31i', docNumber: 'B-64494EN', priority: 'low' },
    { series: '16i/18i/21i', docType: 'prog', status: 'partial', title: 'Programming 16i/18i/21i (есть только RU Guide i)', docNumber: 'B-63944 (есть) / B-63522EN (нет)', priority: 'high', note: '#4 приоритет — самая распространённая стойка заводов 2000-2015 гг.' },
    { series: '16i/18i/21i', docType: 'manual', status: 'missing', title: 'Operator 16i/18i/21i', docNumber: 'B-63644EN', priority: 'medium' },
    { series: '16i/18i/21i', docType: 'maint', status: 'missing', title: 'Maintenance 16i/18i/21i', docNumber: 'B-63645EN', priority: 'medium' },
    { series: '16i/18i/21i', docType: 'params', status: 'missing', title: 'Parameters 16i/18i/21i', docNumber: 'B-63650EN', priority: 'medium' },
    { series: '16i/18i/21i', docType: 'other', status: 'missing', title: 'Connection/PMC 16i/18i/21i', docNumber: 'B-63654EN', priority: 'low' },
    { series: '21i-B', docType: 'maint', status: 'missing', title: 'Maintenance 21i-B', docNumber: 'B-63945EN', priority: 'low' },
    { series: '21i-B', docType: 'params', status: 'missing', title: 'Parameters 21i-B', docNumber: 'B-63950EN', priority: 'low' },
    { series: '35i', docType: 'manual', status: 'missing', title: 'Серия 35i полностью отсутствует — Operator/Parameters/Connection', docNumber: 'B-65284EN / B-65290EN / B-65294EN', priority: 'low' },
    { series: '0i-F Plus / iHMI', docType: 'manual', status: 'missing', title: 'Новый интерфейс iHMI / PANEL i (0i-F Plus, 30i-B Plus) — полностью отсутствует', priority: 'medium' },
    { docType: 'alarms', status: 'missing', title: 'Полный структурированный аларм-справочник (PS/OT/SV/SP/IO/DS коды по всем сериям)', priority: 'high' },
    { docType: 'other', status: 'missing', title: 'Системные переменные #1–#5999 структурированным списком (сейчас разбросаны по Appendix мануалов)', priority: 'high' },
    { docType: 'other', status: 'missing', title: 'PMC↔Macro переменные #1000–#1135 (обмен PLC ↔ макрос)', priority: 'high' },
    { docType: 'other', status: 'missing', title: 'Macro Compiler/Executor Manual', docNumber: 'B-66102E', priority: 'medium' },
    { docType: 'other', status: 'missing', title: '5-осевое программирование G43.4/G43.5 (RTCP/TCPM)', priority: 'medium' },
  ],
  Siemens: [
    { series: '840D sl', docType: 'prog', status: 'have', title: 'Grundlagen Programmieren + investsteel-статьи по макросам (R-переменные, G66/G181/G184)', priority: 'low' },
    { series: '840D sl', docType: 'manual', status: 'missing', title: '840D sl Programming Manual (основная)', docNumber: '6FC5398-2BP20', priority: 'high' },
    { series: '828D', docType: 'manual', status: 'missing', title: '828D Programming Manual (полный, не только панель управления)', docNumber: '6FC5398-7BP40', priority: 'high' },
    { docType: 'alarms', status: 'missing', title: '840D sl/828D Alarm List', docNumber: '6FC5398-6BP10', priority: 'high' },
    { series: '840D sl', docType: 'params', status: 'have', title: 'Parameters (Machine Data) — частично через md_para_lists', docNumber: '6FC5397-6EP10', priority: 'low' },
    { series: 'ShopMill/ShopTurn', docType: 'prog', status: 'missing', title: 'ShopMill Programming (диалоговое программирование, самый частый режим на производстве)', docNumber: '6FC5398-7BP20', priority: 'high' },
    { series: 'ShopMill/ShopTurn', docType: 'prog', status: 'partial', title: 'ShopTurn — есть статья-руководство investsteel, нет официального мануала', docNumber: '6FC5398-7BP30', priority: 'medium' },
    { docType: 'other', status: 'missing', title: '840D Commissioning Manual', docNumber: '6FC5397-0EP10', priority: 'medium' },
    { docType: 'other', status: 'missing', title: 'R-переменные (R0-R249), GUD/LUD — глобальные/локальные переменные', priority: 'high', note: 'частично закрыто статьями investsteel' },
    { docType: 'other', status: 'missing', title: 'Пользовательские циклы PROC/DEF/EXTCALL (аналог Fanuc G65)', priority: 'high' },
    { docType: 'other', status: 'missing', title: 'Стандартные циклы CYCLE81/95/97 (сверление, токарная черновая)', priority: 'medium' },
  ],
  Haas: [
    { series: 'Mill NGC', docType: 'manual', status: 'have', title: 'Mill Operator + Programming Manual NGC', docNumber: '837857891 / 211807884', priority: 'low' },
    { series: 'Lathe NGC', docType: 'prog', status: 'partial', title: 'Lathe Programming — только Workbook, нет полного мануала', priority: 'high', note: 'haascnc.com — бесплатно' },
    { docType: 'params', status: 'missing', title: 'Settings Reference (Setting 1-999)', priority: 'high', note: 'haascnc.com / Scribd' },
    { docType: 'alarms', status: 'missing', title: 'Alarm & Error Codes Manual', priority: 'high', note: 'Scribd: Haas alarm error codes manual' },
    { docType: 'prog', status: 'missing', title: 'Macro B Programming (HAAS-специфика, отличается от Fanuc нумерацией #1-#999)', priority: 'high', note: 'Scribd: Haas macro B programming' },
    { docType: 'manual', status: 'missing', title: 'UMC (5-axis) Programming Guide', priority: 'medium', note: 'haascnc.com' },
  ],
  Mazak: [
    { series: 'QTN/Mazatrol Matrix', docType: 'manual', status: 'have', title: 'Полный комплект RU (Руководство по эксплуатации/программированию/техобслуживанию + списки алармов/параметров)', priority: 'low' },
    { series: 'SmoothX', docType: 'manual', status: 'have', title: 'Operators Manual SmoothX (672 стр.) — перенесён из неправильной папки 12_OKUMA', docNumber: '605856182', priority: 'low' },
    { series: 'SmoothG/SmoothC/SmoothAi', docType: 'manual', status: 'missing', title: 'SmoothG/SmoothAi Programming — все современные Mazak 2015+ на этой платформе', priority: 'high', note: 'Mazak SmoothG operator manual / Mazak SmoothAi programming' },
    { series: 'Integrex', docType: 'prog', status: 'missing', title: 'Integrex i-Series Programming (мультизадачные станки)', priority: 'medium' },
    { docType: 'prog', status: 'missing', title: 'Mazak EIA пользовательские циклы (Custom Macro) — единственный реальный провал 110-вопросного теста', priority: 'high', note: 'Mazak EIA custom cycle user macro programming' },
    { docType: 'alarms', status: 'partial', title: 'QTN алармы есть, но не полный список 0-999 для всех моделей', priority: 'low' },
  ],
  Mitsubishi: [
    { series: 'M70/M700', docType: 'manual', status: 'have', title: 'M70 Manual + Maintenance + списки алармов', priority: 'low' },
    { series: 'M80/M800', docType: 'manual', status: 'missing', title: 'M80/M800 Series — актуальные контроллеры 2015+, вытесняют M70', docNumber: 'IB-1500400', priority: 'high', note: 'активно используются на Nakamura, Murata' },
    { docType: 'params', status: 'missing', title: 'Параметры M70/M700 и M80/M800 структурированно', priority: 'medium' },
  ],
  Okuma: [
    { series: 'OSP-P200/P300', docType: 'manual', status: 'have', title: 'OSP-P300 Basic Operation + P200L функции (RU)', priority: 'low' },
    { series: 'OSP-P300S', docType: 'alarms', status: 'partial', title: 'Alarm List P300S — есть, но не структурирован полностью', priority: 'medium' },
    { series: 'OSP-P500', docType: 'manual', status: 'missing', title: 'OSP-P500 (новее P300) — полностью отсутствует', priority: 'medium', note: 'Okuma OSP-P500 programming manual' },
    { docType: 'params', status: 'missing', title: 'Параметры OSP структурированным списком', priority: 'medium' },
    { docType: 'maint', status: 'missing', title: 'Maintenance/диагностика OSP', priority: 'medium' },
  ],
  'DMG Mori': [
    { docType: 'prog', status: 'partial', title: 'G/M-код список (NHX tool breakage, NV4000) — есть, но не полный курс программирования', priority: 'medium' },
    { docType: 'params', status: 'partial', title: 'NC Parameter List (Mori Seiki) — есть, без описаний', priority: 'medium' },
    { docType: 'maint', status: 'missing', title: 'Maintenance/диагностика DMG Mori', priority: 'medium' },
    { series: 'Celos', docType: 'manual', status: 'missing', title: 'DMG Mori Celos HMI (поверх Fanuc/Siemens, станки последних лет)', priority: 'medium', note: 'DMG Mori Celos programming HMI manual' },
  ],
  Doosan: [
    { docType: 'manual', status: 'have', title: 'Puma Series Operating Manual (RU + EN)', priority: 'low' },
    { docType: 'prog', status: 'partial', title: 'EZ-Guide i Programming for lathe — есть только базовый цикл', priority: 'medium' },
    { docType: 'alarms', status: 'missing', title: 'Doosan/DN Solutions работает на Fanuc-базе — нужен Fanuc alarm list под Doosan-специфику', priority: 'medium', note: 'Doosan Puma programming fanuc alarm list' },
    { docType: 'params', status: 'missing', title: 'Параметры Doosan структурированно', priority: 'medium' },
    { docType: 'maint', status: 'missing', title: 'Maintenance/ТО Doosan', priority: 'medium' },
  ],
  Heidenhain: [
    { series: 'iTNC 530', docType: 'manual', status: 'have', title: 'Operators Manual iTNC 530 (1 файл) + Service manual', priority: 'low' },
    { series: 'TNC 640', docType: 'manual', status: 'missing', title: 'TNC 640 — актуальная замена iTNC 530 (Hermle, DMU, Mikron) — нет вообще', priority: 'high', note: 'Heidenhain TNC 640 programming user manual' },
    { docType: 'alarms', status: 'missing', title: 'Список алармов Heidenhain (iTNC530/TNC640)', priority: 'high' },
    { docType: 'params', status: 'missing', title: 'Параметры станка Heidenhain', priority: 'high' },
    { docType: 'prog', status: 'missing', title: 'Программирование циклов (FUNCTION TCPM, 5-осевое)', priority: 'high' },
  ],
  Brother: [
    { docType: 'manual', status: 'missing', title: 'Brother TC-R/TC-S — полностью отсутствует, при этом распространён в РФ (скоростные ОЦ)', priority: 'high', note: 'Brother TC-R CNC programming manual' },
  ],
};

export function getCatalogFor(brand: Brand): CatalogEntry[] {
  return DOC_CATALOG[brand] ?? [];
}
