# Лабораторна робота №8 — Page Object Model, фікстури та тестові дані

**Об'єкт тестування:** Swag Labs (`https://www.saucedemo.com`)  
**Індивідуальний варіант №4:** користувач `problem_user`, окремий файл стану автентифікації та окремий проєкт Playwright.  
**Стек:** Playwright Test, TypeScript, Faker.

## 1. Підготовка у Windows CMD

```bat
cd /d D:\Desktop\lab8
npm install
npx playwright install chromium
```

Перевірка версій та компіляції:

```bat
npx playwright --version
npm list --depth=0
npm run typecheck
```

## 2. Вимірювання вихідного набору лабораторної №6

Перед рефакторингом ці команди виконуйте у PowerShell, указавши шлях до старого проєкту `D:\Desktop\lab6`. Вони рахують входження у файлах `*.spec.ts`:

```powershell
$oldTests = Get-ChildItem 'D:\Desktop\lab6\tests' -Filter '*.spec.ts' -Recurse
($oldTests | Select-String -Pattern 'getByPlaceholder\(["'']Username["'']\)').Count
($oldTests | Select-String -Pattern 'locator\(["'']\.inventory_item["'']\)').Count
```

Занесіть отримані числа до звіту як вихідні вимірювання. Їх не можна підміняти припущеннями.

## 3. Запуск тестів

```bat
npx playwright test
```

Перший запуск автоматично виконує проєкт `setup`, який створює:

- `.auth/standard.json` — сесія `standard_user`;
- `.auth/problem.json` — сесія `problem_user`.

Після цього запускаються залежні проєкти `chromium` та `problem-user`.

### Окремі набори

```bat
npx playwright test tests/login.spec.ts --project=chromium
npx playwright test tests/inventory.spec.ts --project=chromium
npx playwright test tests/checkout.spec.ts --project=chromium
npx playwright test tests/problem-user.spec.ts --project=problem-user
```

### Перевірка ізоляції й паралельного виконання

```bat
npx playwright test --workers=4 --repeat-each=5
```

Згідно з методичкою, запуск має пройти без падінь. Зафіксуйте фактичний результат і час.

## 4. HTML-звіт

```bat
npx playwright show-report
```

Якщо порт 9323 зайнятий:

```bat
npx playwright show-report --port 9324
```

## 5. Вимірювання після рефакторингу

У PowerShell з кореня `D:\Desktop\lab8`:

```powershell
$newTests = Get-ChildItem '.\tests' -Filter '*.spec.ts' -Recurse
($newTests | Select-String -Pattern 'getByPlaceholder\(["'']Username["'']\)').Count
($newTests | Select-String -Pattern 'locator\(["'']\.inventory_item["'']\)').Count
```

Очікуване значення для обох пошуків у тестових файлах після рефакторингу — `0`, оскільки локатори перенесені у Page Object/компоненти. Самі локатори залишаються в `tests/pages` та `tests/components`.

## 6. Структура

```text
lab8/
├── .auth/                         # створюється setup-тестами; не комітити
├── tests/
│   ├── pages/
│   │   ├── login.page.ts
│   │   ├── inventory.page.ts
│   │   ├── cart.page.ts
│   │   └── checkout.page.ts
│   ├── components/
│   │   ├── header.component.ts
│   │   └── product-card.component.ts
│   ├── fixtures/index.ts
│   ├── data/factories.ts
│   ├── auth.setup.ts
│   ├── login.spec.ts
│   ├── inventory.spec.ts
│   ├── checkout.spec.ts
│   └── problem-user.spec.ts
├── playwright.config.ts
├── package.json
├── tsconfig.json
└── .gitignore
```

## 7. Архітектурні правила

- Усі локатори зосереджено у сторінкових або компонентних об'єктах; тести не містять CSS/XPath-локаторів.
- Компоненти `Header` і `ProductCard` будуються від кореневого `Locator`.
- Page Object класи містять дії бізнес-рівня, але не містять `expect`.
- Тести отримують сторінкові об'єкти через фікстури з `tests/fixtures/index.ts`.
- Вхід виконується один раз у setup-проєкті; сторінка входу тестується з порожнім `storageState`.
- Faker ініціалізується детермінованим seed від шляху назви тесту.
- Для варіанта №4 використовується окремий файл `.auth/problem.json` і проєкт `problem-user`.

## 8. Безпека

Каталог `.auth/` містить cookies/local storage авторизованої сесії. Він включений до `.gitignore`; не додавайте його до архівів або публічного репозиторію.

## 9. Важливо для звіту

Потрібно додати фактичні результати команд `npm run typecheck`, `npx playwright test` і `npx playwright test --workers=4 --repeat-each=5`, скриншоти термінала та HTML-звіту, а також значення лічильників до/після рефакторингу. Не зазначайте неперевірені значення як результати запуску.
