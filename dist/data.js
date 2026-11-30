export const categories = [
  {id:'weapon',title:'Зброя',icon:'5d7b2.svg'},
  {id:'documents',title:'Документи та витяги',icon:'961b5.svg'},
  {id:'social',title:'Соціальний захист',icon:'be0dc.svg'},
  {id:'transport',title:'Транспорт',icon:'5b44a.svg'},
  {id:'mail',title:'Кореспонденція',icon:'7a6fa.svg'},
  {id:'payment',title:'Оплата',icon:'aadca.svg'},
  {id:'other',title:'Інші державні послуги',icon:'961b5.svg'},
];
export const services = [
  {id:'criminal-record', title:'Отримання витягу про несудимість',short:'Витяг про несудимість', description:'Відомості з інформаційно-аналітичної системи «Облік відомостей про притягнення особи до кримінальної відповідальності»', homeDescription:'Подання заяви на отримання довідки онлайн', category:'documents',days:'До 10 робочих днів',paid:false,icon:'079c0.svg',homeIcon:'bc97a.svg'},
  {id:'weapon-purchase',title:'Дозвіл на придбання зброї',homeTitle:'Зброя у розшуку',description:'Оформлення дозволу для громадян, які перебувають в Україні легально',homeDescription:'Безкоштовна перевірка за номерними ознаками',category:'weapon',days:'До 30 днів',paid:true,icon:'41918.svg',homeIcon:'d282b.svg'},
  {id:'weapon-storage',title:'Дозвіл на зберігання холодної зброї',description:'Оформлення дозволу для колекціонування холодної зброї',category:'weapon',days:'До 30 днів',paid:true,icon:'41918.svg',homeIcon:'d282b.svg'},
  {id:'missing-persons',title:'Запит на отримання витягу з Єдиного реєстру осіб, зниклих безвісти за особливих обставин',short:'Отримання витягу з Єдиного реєстру зброї',description:'Сформуйте та отримайте електронний витяг із реєстру',homeDescription:'Сформуйте та отримайте електронний витяг',category:'documents',days:'Миттєво',paid:false,icon:'079c0.svg',homeIcon:'bc97a.svg'},
  {id:'correspondence',title:'Пошук вхідної кореспонденції',short:'Електронне звернення',description:'Пошук вхідних документів і листів за реєстраційним номером',homeDescription:'Створюйте й відстежуйте звернення онлайн',category:'mail',days:'Миттєво',paid:false,icon:'52599.svg',homeIcon:'9a7af.svg'},
  {id:'assistance',title:'Одноразова грошова допомога',short:'Одноразова грошова допомога',description:'Подання заяви на отримання одноразової грошової допомоги',homeDescription:'Подання заяви на отримання одноразової грошової допомоги',category:'social',days:'До 15 робочих днів',paid:false,icon:'eaefc.svg',homeIcon:'a145e.svg'},
  {id:'weapon-sale',title:'Отримання направлення на комісійний продаж зброї',description:'Подайте заявку та отримайте направлення онлайн',category:'weapon',days:'До 5 робочих днів',paid:false,icon:'41918.svg',homeIcon:'d282b.svg'},
  {id:'patient-cabinet',title:'Кабінет пацієнта',description:'Електронний кабінет пацієнта закладів охорони здоров’я',category:'other',paid:null,icon:'Logo.svg',logo:true,url:'https://cabinet-health.mvs.gov.ua/'},
  {id:'ukraine-demining',title:'Розмінування України',description:'Інформація про небезпечні території та повідомлення про вибухонебезпечні предмети',category:'other',paid:null,icon:'Logo-1.svg',logo:true,url:'https://mine.dsns.gov.ua/'},
  {id:'electronic-documents',title:'Система електронного документообігу',description:'Обмін документами з органами системи МВС',category:'other',paid:null,icon:'Logo-2.svg',logo:true,url:'https://sed.mvs.gov.ua/'},
  {id:'domestic-violence',title:'Протидія домашньому насильству',description:'Інформація та контакти допомоги постраждалим від домашнього насильства',category:'other',paid:null,icon:'Logo-4.svg',logo:true,url:'https://mvs.gov.ua/activity/domestic-violence'},
  {id:'invalid-documents',title:'Перевірка недійсних документів',description:'Перевірте, чи не внесено документ до переліку недійсних',category:'other',paid:null,icon:'Logo-5.svg',logo:true,url:'https://dmsu.gov.ua/services/nd.html'},
  {id:'weapon-license-register',title:'Ліцензійний реєстр «Діяльність з виробництва, ремонту, торгівлі вогнепальною зброєю та боєприпасами, спеціальними засобами»',description:'Відомості про суб’єктів господарювання, що мають ліцензію',category:'other',paid:null,icon:'Logo-3.svg',logo:true,url:'https://mvs.gov.ua/licenzuvannia-ta-provedennia-zaxodiv-derzavnogo-nagliadu-kontroliu/licenzuvannia/licenziinii-rejestr-diialnist-z-virobnictva-remontu-torgivli-vognepalnoiu-zbrojeiu-ta-bojepripasami-specialnimi-zasobami'},
  {id:'security-license-register',title:'Ліцензійний реєстр «Охоронна діяльність»',description:'Відомості про суб’єктів охоронної діяльності, що мають ліцензію',category:'other',paid:null,icon:'Logo-3.svg',logo:true,url:'https://mvs.gov.ua/licenzuvannia-ta-provedennia-zaxodiv-derzavnogo-nagliadu-kontroliu/licenzuvannia/licenziinii-rejestr-oxoronna-diialnist'},
  {id:'tattoo',title:'Впізнання за татуюванням',description:'Пошук особи за особливими ознаками татуювання',category:'other',days:'Онлайн',paid:false,icon:'09266.svg',homeIcon:'09266.svg'},
];
export const homeServices = ['tattoo','criminal-record','assistance','correspondence','weapon-purchase','missing-persons'];
export const steps = ['Мета запиту','Особисті дані','Отримання','Підтвердження','Підпис','Оплата'];
export const purposes = ['Оформлення візи для виїзду за кордон','Працевлаштування','Пред’явлення на вимогу','Оформлення громадянства','Інше'];
export const statusLabels = {completed:'Виконано',pending:'Очікує оплати',rejected:'Відхилено',processing:'В обробці',draft:'Чернетка'};
// JSON-compatible data shared by the form and the PDF generator.
export const demoExtract = {
  "fullName": "ТЕСТОВИЙ ТЕСТ ТЕСТОВИЧ",
  "birthDate": "2026-01-22",
  "citizenship": "УКРАЇНИ",
  "birthPlace": "УКРАЇНА, КИЇВ",
  "asOf": "2026-11-18",
  "purpose": "ПРЕД’ЯВЛЕННЯ ЗА МІСЦЕМ ВИМОГИ",
  "criminalLiability": "ВІДСУТНІ",
  "conviction": "ВІДСУТНІ",
  "wanted": "ВІДСУТНІ",
  "certificate": "jbas8761287hlaksjdh9812yjqwd98y12",
  "validFrom": "2025-10-30",
  "validUntil": "2027-10-30"
};
export const defaultDraft = () => ({step:1,purpose:purposes[2],type:'full',format:'paper',citizenship:'Україна',country:'Україна',region:'Київська',city:'Київ',nameChanged:'no',previousName:'',email:'demo@example.com',phone:'+380980000000',military:'Відсутні',delivery:'post',deliveryCity:'Київ',branch:'01001 Київ: вул. Хрещатик, 22',address:'',deliveryConsent:false,confirmation:false,signed:false,signature:'',requestId:null,updatedAt:null});
export const seedRequests = () => [
  {id:'demo-payment',number:'20/2026-02/1-2',title:services[0].title,status:'pending',format:'paper',delivery:'post',created:'2026-02-22',updated:'2026-02-22',total:351.9,archive:false},
  {id:'demo-delivery',trackingNumber:'5649365782034915802739',deliveryStatus:'В сортувальному центрі',number:'65/2025-11/1-9',title:services[0].title,status:'delivery',format:'paper',delivery:'post',created:'2025-11-12',updated:'2025-11-13',total:351.9,archive:false},
  {id:'demo-digital',number:'45/2025-11/1-9',title:services[0].title,status:'ready',format:'digital',delivery:'digital',created:'2025-11-11',updated:'2026-03-06',total:0,archive:false},
  {id:'demo-archive',number:'12/2025-10/1-3',title:services[0].title,status:'completed',format:'digital',delivery:'digital',created:'2025-10-01',updated:'2025-10-03',total:0,archive:true},
];
export const homeFaq = [
  ['Для чого призначене Єдине вікно?','Єдине вікно об’єднує державні послуги МВС. Тут можна знайти послугу, оформити запит та відстежити його статус.'],
  ['Що таке кваліфікований електронний підпис (КЕП) і де його взяти?','КЕП — це цифровий підпис, який має юридичну силу власноручного. Його можна отримати безкоштовно в «Дії» (Дія.Підпис), у більшості банків або в кваліфікованих надавачів електронних довірчих послуг.'],
  ['Як оплатити послугу?','Відкрийте запит у розділі «Мої запити» та натисніть «Оплатити». У цьому прототипі оплата демонстраційна, кошти не списуються.'],
  ['Скільки часу займає отримання послуги?','Термін зазначено на сторінці кожної послуги. У прототипі зміни статусів демонструються відразу.'],
  ['Як увійти в особистий кабінет, якщо відсутній РНОКПП?','Для перевірки цього прототипу використайте демонстраційний вхід. Питання щодо реального входу можна уточнити в контактному центрі.'],
];
export const serviceFaq = [
  ['Хто може отримати витяг про несудимість?','Будь-яка фізична особа, якій виповнилося 14 років. Іноземці та особи без громадянства можуть отримати витяг за умови легального перебування в Україні.'],
  ['Чим відрізняються «повний» та «скорочений» типи витягів?','Скорочений витяг містить відомості про наявність або відсутність судимості. Повний також містить відомості про притягнення до кримінальної відповідальності та передбачені законодавством обмеження.'],
  ['Апостилювання та доставка','Для паперового витягу можна обрати апостиль, самовивіз або доставку Укрпоштою. Вартість у прототипі відтворює макет і є демонстраційною.'],
  ['Нормативні документи, що регулюють надання послуги','У концепції цей розділ демонструє розміщення нормативних документів. Актуальні документи буде додано під час підключення реальної послуги.'],
];
