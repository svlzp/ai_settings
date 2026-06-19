// KB Gaps data — ported from D:\cnc_doc\needs\cnc_knowledge_gaps.html

export interface SystemStatus {
  name: string;
  docs: number;
  alarms: 'ok' | 'partial' | 'missing';
  params: 'ok' | 'partial' | 'missing';
  prog: 'ok' | 'partial' | 'missing';
  maint: 'ok' | 'partial' | 'missing';
  priority: 'high' | 'medium' | 'low' | 'ok';
}

export interface GapItem {
  id: string;
  category: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  status: 'missing' | 'partial' | 'done';
}

export const SYSTEM_STATUS: SystemStatus[] = [
  { name: 'Fanuc 0i-F / F+', docs: 8, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'ok', priority: 'ok' },
  { name: 'Fanuc 0i-D', docs: 5, alarms: 'ok', params: 'ok', prog: 'partial', maint: 'partial', priority: 'medium' },
  { name: 'Fanuc 0i-C', docs: 6, alarms: 'ok', params: 'ok', prog: 'partial', maint: 'partial', priority: 'medium' },
  { name: 'Fanuc 16i/18i/21i', docs: 14, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'partial', priority: 'low' },
  { name: 'Fanuc 30i/31i/32i', docs: 6, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'partial', priority: 'low' },
  { name: 'Fanuc 10/11/12/15', docs: 4, alarms: 'partial', params: 'partial', prog: 'missing', maint: 'missing', priority: 'medium' },
  { name: 'Siemens 840D sl', docs: 22, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'partial', priority: 'low' },
  { name: 'Siemens 828D', docs: 1, alarms: 'missing', params: 'missing', prog: 'partial', maint: 'missing', priority: 'high' },
  { name: 'Haas VF/ST Series', docs: 28, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'partial', priority: 'low' },
  { name: 'Mazak QTN/Matrix', docs: 80, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'ok', priority: 'ok' },
  { name: 'Mazak Nexus/i500', docs: 1, alarms: 'missing', params: 'missing', prog: 'partial', maint: 'missing', priority: 'high' },
  { name: 'Mitsubishi M70/M80', docs: 18, alarms: 'ok', params: 'ok', prog: 'ok', maint: 'partial', priority: 'low' },
  { name: 'Okuma OSP-P300', docs: 13, alarms: 'ok', params: 'partial', prog: 'ok', maint: 'partial', priority: 'medium' },
  { name: 'Heidenhain TNC 640', docs: 6, alarms: 'partial', params: 'partial', prog: 'partial', maint: 'partial', priority: 'medium' },
  { name: 'DMG Mori', docs: 18, alarms: 'partial', params: 'partial', prog: 'partial', maint: 'partial', priority: 'medium' },
  { name: 'Doosan Puma', docs: 12, alarms: 'partial', params: 'partial', prog: 'ok', maint: 'partial', priority: 'low' },
  { name: 'Brother TC-S2DN', docs: 0, alarms: 'missing', params: 'missing', prog: 'missing', maint: 'missing', priority: 'high' },
  { name: 'Renishaw Probing', docs: 0, alarms: 'missing', params: 'missing', prog: 'missing', maint: 'missing', priority: 'high' },
];

export const GAP_ITEMS: GapItem[] = [
  // Fanuc
  { id: 'f1', category: 'Fanuc', title: 'Fanuc 0i-D: Maintenance Manual RU', description: 'B-64305RU_Maintenance — только PDF, нужен MD конвертированный в KB', priority: 'high', status: 'partial' },
  { id: 'f2', category: 'Fanuc', title: 'Fanuc 15i Model A: Полный параметрник', description: 'Есть только список аварий, параметры отсутствуют', priority: 'medium', status: 'missing' },
  { id: 'f3', category: 'Fanuc', title: 'Fanuc 10/11/12: Programming Manual', description: 'Есть только Connecting Manual, нет Programming', priority: 'medium', status: 'missing' },
  { id: 'f4', category: 'Fanuc', title: 'Fanuc PMC: Ladder — полный EN', description: 'Есть фрагменты, нужен полный B-64513EN', priority: 'low', status: 'partial' },
  // Siemens
  { id: 's1', category: 'Siemens', title: 'Siemens 828D: Весь комплект', description: 'Добавлен 1 doc (FB-450-600MC с 828D), нужен полный комплект: аварии, параметры, программирование', priority: 'high', status: 'partial' },
  { id: 's2', category: 'Siemens', title: 'Siemens 840D sl: Parameter Manual EN', description: 'Загружен 840Dsl_md_para_lists_man_1219_en-US из Scribd', priority: 'high', status: 'done' },
  { id: 's3', category: 'Siemens', title: 'Siemens 840D sl: Cycles Manual', description: 'ShopMill/ShopTurn цикловой список', priority: 'medium', status: 'missing' },
  // Mazak
  { id: 'm1', category: 'Mazak', title: 'Mazak SmoothX / Nexus i500', description: 'Добавлен Operators Manual SmoothX, нужен полный комплект Nexus i500', priority: 'high', status: 'partial' },
  { id: 'm2', category: 'Mazak', title: 'Mazak FH6000: PLC Alarm полный', description: 'Есть частичный список, нужен полный', priority: 'low', status: 'partial' },
  // Heidenhain
  { id: 'h1', category: 'Heidenhain', title: 'TNC 640: Parameter Manual', description: 'Нет параметрника для TNC 640', priority: 'high', status: 'missing' },
  { id: 'h2', category: 'Heidenhain', title: 'TNC 640: Alarm List', description: 'Есть iTNC 530 аварии, нужен список для TNC 640', priority: 'high', status: 'missing' },
  { id: 'h3', category: 'Heidenhain', title: 'TNC 7 / TNC 620', description: 'Новые системы Heidenhain отсутствуют полностью', priority: 'medium', status: 'missing' },
  // Other
  { id: 'o1', category: 'Тематические', title: '5-осевая обработка G-code', description: 'Нет специализированной документации по 5-осевой', priority: 'high', status: 'missing' },
  { id: 'o2', category: 'Тематические', title: 'Renishaw: Macro для пробинга', description: 'Макросы и циклы Renishaw, OP-серия', priority: 'high', status: 'missing' },
  { id: 'o3', category: 'Тематические', title: 'DNC / RS-232 передача данных', description: 'Документация по DNC-связи для всех систем', priority: 'medium', status: 'missing' },
  { id: 'o4', category: 'Тематические', title: 'Brother TC-S2DN: всё', description: 'Популярная система для мелкосерийного производства', priority: 'high', status: 'missing' },
  // Quality
  { id: 'q1', category: 'Качество KB', title: 'Удалить дубликаты Fanuc alarm', description: '4 дубликата удалены: 381269540 (2 копии) и 466681920/466681748 (по 1 копии)', priority: 'medium', status: 'done' },
  { id: 'q2', category: 'Качество KB', title: 'Удалить дубликаты Mazak QT350', description: 'Дубликаты QT350-ALARM-LIST удалены', priority: 'low', status: 'done' },
  { id: 'q3', category: 'Качество KB', title: 'Конвертировать torrent_converted', description: '0 файлов в torrent_converted — конвертация не завершена', priority: 'high', status: 'missing' },
  { id: 'q4', category: 'Качество KB', title: 'Конвертировать scribd_converted', description: '173 файла конвертировано и загружено в KB (16 сканов пропущено, 10 ошибок OWUI)', priority: 'high', status: 'done' },
];
