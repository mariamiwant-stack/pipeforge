# PipeForge

**Visual editor for multi-agent pipeline specifications.**

PipeForge — браузерный редактор спецификаций многоагентных пайплайнов. Он показывает агентов и связи на canvas, хранит роли, модели, инструменты и требования, проверяет схему линтером и экспортирует её в YAML, Mermaid и ZIP-дерево проекта.

`0.1.0` · React 18 · TypeScript · Vite · MIT

## Зачем

Спецификация сложного пайплайна быстро превращается в таблицу, которую трудно читать и синхронизировать с кодом. PipeForge даёт визуальную модель: агенты, связи, фазы, требования и файлы проекта в одном рабочем пространстве. Из этой модели можно получить YAML, Mermaid-диаграмму и дерево файлов для реализации.

## Возможности

- Canvas на React Flow: агенты, связи, фазы и обратные петли.
- Инспектор агента: роль, фаза, модель, системный промпт, инструменты и файлы.
- Панель требований: входные и выходные контракты, политика инструментов.
- Линтер схемы: проверка связей, фаз и обязательных полей.
- Дерево файлов проекта и экспорт в ZIP.
- Экспорт в YAML и Mermaid.
- Панель запуска: параметры цели, моделей, инструментов и уведомлений.
- Встроенная демо-спецификация ARtex как пример многоагентной архитектуры.

## Требования

- Node.js 18 или новее.
- npm 9 или новее.

## Установка

```powershell
git clone https://github.com/mariamiwant-stack/pipeforge.git
cd pipeforge
npm.cmd ci
```

## Запуск

```powershell
npm.cmd run dev
```

Vite откроет локальный адрес, обычно `http://127.0.0.1:5173`.

## Сборка

```powershell
npm.cmd run build
npm.cmd run preview
```

`build` выполняет `tsc -b` и `vite build`, результат — в `dist/`.

## Структура

```text
src/
  canvas/        React Flow canvas and agent nodes
  inspector/     agent inspector
  requirements/  requirements panel
  linter/        schema rules and diagnostics
  filetree/      file tree generation
  export/        YAML, Mermaid and ZIP exporters
  launch/        launch configuration panel
  model/         Zustand store, domain types and ARtex seed
  ui/            shared UI primitives
docs/
  ARTEX_ARCHITECTURE.md  bundled reference specification
```

## Ограничения

- Это frontend-приложение: у него нет backend и нет исполнения агентов.
- Панель запуска формирует конфигурацию, но не запускает пайплайн.
- Встроенная спецификация ARtex — пример архитектуры, а не готовый продукт.
- Состояние живёт в текущей сессии браузера; постоянное хранилище не настроено.
- Шрифты загружаются с Google Fonts; без сети интерфейс использует системные шрифты.

## Безопасность

PipeForge — инструмент проектирования и документации. Он не выполняет сканирование, не отправляет трафик к целям и не запускает агентов. Встроенная спецификация описывает offensive-пайплайн; используйте её только в авторизованных проектах. Подробнее — в [SECURITY.md](SECURITY.md).

## Лицензия

MIT. См. [LICENSE](LICENSE).
