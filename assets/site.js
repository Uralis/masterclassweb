(function () {
  "use strict";

  const workshops = [
    [1, "project-brief", "Веб-команда и проектный бриф", "Согласованный и безопасный проектный бриф"],
    [2, "ux-ui-prototype", "UX/UI: прототип и визуальная система", "Проверенный прототип и мини-набор визуальных правил"],
    [3, "semantic-html", "HTML: семантическая структура", "Открывающийся в браузере index.html с логичной структурой"],
    [4, "css-layout", "CSS: визуальное оформление и сетка", "Оформленная версия, сопоставимая с прототипом"],
    [5, "responsive-accessible", "Адаптивность и доступность", "Исправленная мобильная версия и заполненный чек-лист доступности"],
    [6, "javascript-interaction", "JavaScript: интерактивный сценарий", "Один работающий и понятный интерактивный элемент"],
    [7, "testing-publishing", "Тестирование и публикация", "Отчёт о тестировании и исправленная сохранённая версия"],
    [8, "defense-reflection", "Защита проекта и профессиональная рефлексия", "Защита, заполненная рубрика и реалистичный следующий шаг"],
  ];

  const progressKey = "web-project-series-progress-v1";
  const workbookKey = "web-project-student-workbook-v2";

  function readJson(key, fallback) {
    try {
      const value = window.localStorage.getItem(key);
      return value ? JSON.parse(value) : fallback;
    } catch (_) {
      return fallback;
    }
  }

  function writeJson(key, value) {
    try {
      window.localStorage.setItem(key, JSON.stringify(value));
      return true;
    } catch (_) {
      alert("Браузер не сохранил изменения. Скачайте текущие записи до ухода со страницы.");return false;
    }
  }

  function rootPath(path) {
    return (document.body.dataset.rootPrefix || "") + path;
  }

  function currentWorkshopSlug() {
    const page = document.body.dataset.page || "";
    const match = page.match(/^workshops\/([^/]+)\/index\.html$/);
    return match ? match[1] : "";
  }

  function downloadText(filename, text) {
    const blob = new Blob([text], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const anchor = document.createElement("a");
    anchor.href = url;
    anchor.download = filename;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    URL.revokeObjectURL(url);
  }

  const fieldsMap={"css-layout": {"notes": ["Переменные", "Компонент", "Связь с прототипом", "Уточнение"], "checks": ["Цвета взяты из визуальной системы.", "Страница не перегружена декоративными эффектами.", "Между блоками достаточно воздуха.", "Интерактивные элементы имеют заметный фокус.", "Оформление помогает читать содержание."]}, "defense-reflection": {"notes": ["Задача и решение", "Доказательство", "Личный вклад", "Следующий шаг"], "checks": ["Выступление не превращается в пересказ всего кода.", "Показана связь результата с исходным брифом.", "Обратная связь основана на критериях.", "Сертификат, если используется, перечисляет действия, а не «профессию».", "Следующий шаг конкретен и выполним."]}, "javascript-interaction": {"notes": ["Сценарий", "Селекторы", "Состояния", "Отладка"], "checks": ["Идентификаторы в HTML и JS совпадают.", "Скрипт загружается после разметки.", "Текст кнопки или состояние понятно пользователю.", "Элемент работает после перезагрузки.", "Ошибка описывается конкретно, а не «ничего не работает»."]}, "project-brief": {"notes": ["Аудитория", "Задача", "Главное действие", "Ограничения"], "checks": ["Название связано с задачей, а не с именем автора.", "Аудитория описана конкретнее, чем «для всех».", "Главное действие можно проверить.", "Разделы помогают выполнить это действие.", "Нет лишних персональных данных."]}, "responsive-accessible": {"notes": ["Условие проверки", "Барьер", "Исправление", "Повторная проверка"], "checks": ["Основное содержание доступно на телефоне.", "Кнопки и ссылки не накладываются друг на друга.", "Фокус не удалён через outline: none.", "Контраст текста достаточен для чтения.", "Анимация не мешает и может быть уменьшена."]}, "semantic-html": {"notes": ["Структура", "Заголовки", "Проверка без CSS", "Найденная ошибка"], "checks": ["Файл открывается двойным щелчком без сервера.", "В консоли нет критических ошибок разметки.", "Заголовки описывают содержание разделов.", "Нет реальных личных контактов.", "Текст соответствует брифу."]}, "testing-publishing": {"notes": ["Сценарий", "Ожидание и факт", "Приоритет", "Повторная проверка"], "checks": ["Проверены обязательные требования брифа.", "Все внутренние ссылки и кнопки работают.", "Пройдены мобильная и клавиатурная проверки.", "Источники изображений допустимы.", "Публикация не требуется для завершения занятия."]}, "ux-ui-prototype": {"notes": ["Путь пользователя", "Первый экран", "Проверка", "Изменение"], "checks": ["Страница понятна без объяснения автора.", "Есть один основной визуальный акцент.", "Текст можно прочитать без увеличения.", "Цвет не является единственным способом передать смысл.", "Решения связаны с брифом."]}};
  const bookLabels=["Код участника", "Рабочее название", "Для кого создаётся страница", "Проблема или потребность", "Главное действие пользователя", "Обязательные разделы", "Как проверить результат", "Ограничения и безопасность", "Главное сообщение первого экрана", "Основное действие", "Порядок разделов", "Что партнёр понял за 10 секунд", "Что партнёр не сразу нашёл", "Какое изменение внесено", "Цвета", "Шрифт и размеры", "Отступы и ширина", "Правила компонентов", "Результат проверки читаемости", "Условие проверки", "Обнаруженная проблема", "Влияние на пользователя", "Внесённое исправление", "Повторная проверка", "Короткое название", "Среда", "Шаги для повторения", "Ожидаемый результат", "Фактический результат", "Приоритет", "Результат повторной проверки", "Аудитория, задача и решение", "Доказательство качества", "Что выполнено самостоятельно", "Где и какая помощь понадобилась", "Какой вид работы был интересен", "Что оказалось трудным", "Следующий шаг на ближайший месяц"];

  const readMap = key => {
    const v = readJson(key,{});
    return v && typeof v === 'object' && !Array.isArray(v) ? v : {};
  };
  function lessonData(slug) {
    const m=fieldsMap[slug], notes=readMap('web-project-notebook-v2:'+slug), checks=readMap('web-project-checklist-v2:'+slug);
    return {notes:m.notes.map(k=>String(notes[k]??'').trim()),checks:m.checks.map(k=>checks[k]===true)};
  }
  function confirmFinish(slug) {
    const l=lessonData(slug), c=l.checks.filter(Boolean).length, n=l.notes.filter(Boolean).length;
    if(c===5 && n===4) return true;
    return confirm('Самопроверка: '+c+' из 5. Ответы: '+n+' из 4.\nОтметить занятие для себя без остальных записей? Учителю работа не отправится.');
  }
  function buildReport() {
    const fields=[...document.querySelectorAll('.workbook-sheet [id^="workbook-"]')];
    const book=fields.map(f=>f.value.trim());
    const lessons=workshops.map(([,slug])=>lessonData(slug));
    return {version:'web-portfolio-1',book,lessons};
  }
  function asText(report) {
    let out=['РАБОЧАЯ ТЕТРАДЬ И ЗАПИСИ 8 ЗАНЯТИЙ','Самопроверка ученика. Проект прилагается отдельно.',''];
    report.book.forEach((v,i)=>out.push(bookLabels[i],v||'—',''));
    report.lessons.forEach(({notes,checks},i)=>{
      const [num,slug,title]=workshops[i], m=fieldsMap[slug];
      out.push(num+'. '+title,'Самопроверка: '+checks.filter(Boolean).length+'/5');
      checks.forEach((v,k)=>out.push((v?'[x] ':'[ ] ')+m.checks[k]));
      notes.forEach((v,k)=>out.push(m.notes[k],v||'—'));
      out.push('');
    });
    return out.join('\n');
  }
  function initExchange() {
    const clear=document.getElementById('clear-local');
    if(clear)clear.onclick=()=>{
      if(!confirm('Стереть общую тетрадь, записи всех 8 занятий и отметки в этом профиле? Действие необратимо.'))return;
      for(const k of [workbookKey,progressKey,...workshops.flatMap(([,slug])=>['web-project-notebook-v2:'+slug,'web-project-checklist-v2:'+slug])])localStorage.removeItem(k);
      location.reload();
    };
    const save=document.getElementById('send-report');
    if(save) document.getElementById("text-copy").onclick=()=>downloadText("portfolio.txt",asText(buildReport()));
    if(save) save.onclick=()=>{
      const data=buildReport();
      const id=document.getElementById('workbook-participant-code');
      if(!id.value.trim()){id.focus();id.setCustomValidity('Введи условный код, например А07.');id.reportValidity();id.oninput=()=>id.setCustomValidity('');return;}
      if(confirm('В файл войдут общая тетрадь и записи всех занятий из этого браузера. Убедись, что они твои и не содержат личных данных. Скачать файл?'))
        downloadText('portfolio-'+id.value.trim().replace(/[^0-9a-zа-я_-]/gi,'_').slice(0,30)+'.json',JSON.stringify(data,null,2));
    };
    const panel=document.querySelector('#review');
    if(!panel) return;
    const input=panel.querySelector('input'), list=panel.querySelector('tbody'), info=panel.querySelector('[role=status]');
    const docs=new Map(), view=panel.querySelector('pre'), notes=panel.querySelector('textarea');
    function render(){
      list.replaceChildren();
      for(const [code,doc] of docs) {
        const row=list.insertRow();row.insertCell().textContent=code;
        row.insertCell().textContent=doc.book.filter(Boolean).length+'/'+bookLabels.length;
        for(const l of doc.lessons)row.insertCell().textContent=l.notes.filter(Boolean).length+' · '+l.checks.filter(Boolean).length;
        const btn=document.createElement('button');btn.type='button';btn.className='text-button';btn.textContent='Открыть';
        row.insertCell().append(btn);btn.onclick=()=>{view.textContent=asText(doc);view.hidden=false;view.focus()};
      }
    }
    input.onchange=async()=>{
      const files=Array.from(input.files);let rejected=0;
      for(const f of files)try{
        if(f.size>5000000)throw Error();
        const d=JSON.parse(await f.text());
        const strings=(a,len)=>Array.isArray(a)&&a.length===len&&a.every(x=>typeof x==='string');
        if(d.version!=='web-portfolio-1'||!strings(d.book,bookLabels.length)||!d.book[0].trim()||
          !Array.isArray(d.lessons)||d.lessons.length!==8||!d.lessons.every(l=>strings(l.notes,4)&&Array.isArray(l.checks)&&l.checks.length===5&&l.checks.every(v=>typeof v==='boolean')))throw Error();
        const code=d.book[0].trim();
        if(docs.has(code)&&!confirm('Код '+code.slice(0,40)+' уже есть. Заменить его отчёт?'))continue;
        docs.set(code,d);view.hidden=true;
      }catch{rejected++}
      input.value='';render();info.textContent='Отчётов в таблице: '+docs.size+'. Неверный формат или размер более 5 МБ: '+rejected+'.';
    };
    panel.querySelector('#summary').onclick=()=>{
      if(!docs.size&&!notes.value.trim()){info.textContent='Добавьте отчёт или наблюдение.';return}
      const rows=['Код | Тетрадь | Занятия 1–8 (ответы из 4 · отметки из 5)'];
      for(const row of list.rows)rows.push(Array.from(row.cells).slice(0,-1).map(c=>c.textContent.replace(/[\r\n|]/g,' ')).join(' | '));
      downloadText('group.txt',rows.join('\n')+'\n\nНаблюдения учителя\n'+notes.value);
    };
    panel.querySelector('#forget').onclick=()=>{
      if(!confirm('Убрать отчёты и заметки из этой вкладки? Сначала скачайте сводку.'))return;
      docs.clear();render();notes.value='';view.textContent='';view.hidden=true;info.textContent='Таблица очищена.';
    };
  }
  function initExamples(){
    document.querySelectorAll('[data-switch]').forEach(btn=>{
      const el=document.getElementById(btn.dataset.switch);
      btn.onclick=()=>{const state=el.classList.toggle(btn.dataset.mode);btn.setAttribute('aria-pressed',String(state))};
    });
    const toggle=document.getElementById('try-toggle');
    if(toggle)toggle.onclick=()=>{
      const more=document.getElementById('more-info');more.hidden=!more.hidden;toggle.setAttribute('aria-expanded',String(!more.hidden));
      toggle.textContent=more.hidden?'Показать время':'Скрыть время';
    };
  }
  document.addEventListener('DOMContentLoaded',()=>{initExchange();initExamples()});

  function initPrintButtons() {
    document.querySelectorAll(".print-button").forEach(function (button) {
      button.addEventListener("click", function () { window.print(); });
    });
  }

  function initProgressTracker() {
    const panel = document.querySelector(".progress-panel");
    if (!panel) return;

    let completed = readJson(progressKey, []);
    if (!Array.isArray(completed)) completed = [];

    const inputs = Array.from(panel.querySelectorAll(".progress-list input[type='checkbox']"));
    const title = panel.querySelector(".progress-summary h2");
    const ring = panel.querySelector(".progress-ring");
    const ringText = ring ? ring.querySelector("strong") : null;
    const bar = panel.querySelector(".progress-bar span");

    function render() {
      inputs.forEach(function (input) {
        const slug = input.id.replace(/^progress-/, "");
        input.checked = completed.includes(slug);
      });
      const percent = Math.round((completed.length / workshops.length) * 100);
      if (title) title.textContent = completed.length + " из " + workshops.length + " занятий";
      if (ring) ring.style.setProperty("--progress", percent + "%");
      if (ringText) ringText.textContent = percent + "%";
      if (bar) bar.style.width = percent + "%";
    }

    inputs.forEach(function (input) {
      input.addEventListener("change", function () {
        const slug = input.id.replace(/^progress-/, "");
        if(input.checked && !confirmFinish(slug)){input.checked=false;return;}
        completed = input.checked
          ? Array.from(new Set(completed.concat(slug)))
          : completed.filter(function (item) { return item !== slug; });
        writeJson(progressKey, completed);
        render();
      });
    });
    render();
  }

  function initResumeCard() {
    const card = document.getElementById("resume-learning");
    if (!card) return;

    let completed = readJson(progressKey, []);
    if (!Array.isArray(completed)) completed = [];
    const next = workshops.find(function (item) { return !completed.includes(item[1]); });

    if (!next) {
      card.classList.add("resume-card--complete");
      card.innerHTML =
        '<div class="resume-card__status"><span aria-hidden="true">✓</span><p>Все восемь занятий отмечены</p></div>' +
        '<h2 id="resume-title">Собери итоговые материалы</h2>' +
        '<p>Проверь контрольную папку, скачай записи и подготовь короткую защиту проекта.</p>' +
        '<a class="button button-primary" href="' + rootPath("workshops/defense-reflection/index.html") + '">Открыть финальное занятие</a>';
      return;
    }

    const percent = Math.round((completed.length / workshops.length) * 100);
    const isStart = completed.length === 0;
    card.innerHTML =
      '<div class="resume-card__status"><span>' + completed.length + '/8</span><p>' +
        (isStart ? "Твой маршрут ещё не начат" : "По твоим отметкам пройдено " + percent + "%") +
      '</p></div>' +
      '<div class="resume-card__bar" role="progressbar" aria-label="Прогресс по занятиям" aria-valuemin="0" aria-valuemax="100" aria-valuenow="' + percent + '"><span style="width:' + percent + '%"></span></div>' +
      '<p class="resume-card__kicker">' + (isStart ? "Первый шаг" : "Продолжить с контрольной точки") + '</p>' +
      '<h2 id="resume-title">' + next[0] + '. ' + next[2] + '</h2>' +
      '<p>' + next[3] + '</p>' +
      '<a class="button button-primary" href="' + rootPath("workshops/" + next[1] + "/index.html") + '">' +
        (isStart ? "Начать занятие" : "Продолжить маршрут") +
      '</a>' +
      '<a class="resume-card__all" href="' + rootPath("workshops/index.html") + '">Посмотреть все восемь занятий</a>';
  }

  function initCompletionButton() {
    const button = document.querySelector(".completion-button");
    const slug = currentWorkshopSlug();
    if (!button || !slug) return;

    function render() {
      const completed = readJson(progressKey, []);
      const active = Array.isArray(completed) && completed.includes(slug);
      button.classList.toggle("is-complete", active);
      button.textContent = active ? "Моя отметка · снять" : "Отметить для себя";
    }

    button.addEventListener("click", function () {
      let completed = readJson(progressKey, []);
      if (!Array.isArray(completed)) completed = [];
      if(!completed.includes(slug) && !confirmFinish(slug))return;
      completed = completed.includes(slug)
        ? completed.filter(function (item) { return item !== slug; })
        : completed.concat(slug);
      writeJson(progressKey, completed);
      render();
    });
    render();
  }

  function initChecklist() {
    const box = document.querySelector(".interactive-checklist");
    const slug = currentWorkshopSlug();
    if (!box || !slug) return;

    const key = "web-project-checklist-v2:" + slug;
    let state = readJson(key, {});
    if (!state || typeof state !== "object" || Array.isArray(state)) state = {};
    const inputs = Array.from(box.querySelectorAll("input[type='checkbox']"));
    const summary = box.querySelector(".interactive-checklist__summary strong");
    const progress = box.querySelector(".mini-progress");
    const bar = progress ? progress.querySelector("span") : null;

    let reset = box.querySelector(".text-button");
    if (!reset) {
      reset = document.createElement("button");
      reset.type = "button";
      reset.className = "text-button";
      reset.textContent = "Снять все отметки";
      box.appendChild(reset);
    }

    function itemText(input) {
      const label = box.querySelector("label[for='" + input.id + "']");
      return label ? label.textContent.trim() : input.id;
    }

    function render() {
      inputs.forEach(function (input) { input.checked = Boolean(state[itemText(input)]); });
      const count = inputs.filter(function (input) { return input.checked; }).length;
      const percent = Math.round((count / Math.max(inputs.length, 1)) * 100);
      if (summary) summary.textContent = count + " из " + inputs.length;
      if (progress) progress.setAttribute("aria-valuenow", String(percent));
      if (bar) bar.style.width = percent + "%";
      reset.hidden = count === 0;
    }

    inputs.forEach(function (input) {
      input.addEventListener("change", function () {
        state[itemText(input)] = input.checked;
        writeJson(key, state);
        render();
      });
    });
    reset.addEventListener("click", function () {
      if (!window.confirm("Снять все отметки самопроверки этого занятия?")) return;
      state = {};
      try { window.localStorage.removeItem(key); } catch (_) {}
      render();
    });
    render();
  }

  function initLessonNotebook() {
    const notebook = document.querySelector(".lesson-notebook");
    const slug = currentWorkshopSlug();
    if (!notebook || !slug) return;

    const key = "web-project-notebook-v2:" + slug;
    let answers = readJson(key, {});
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) answers = {};
    const fields = Array.from(notebook.querySelectorAll("textarea"));
    const status = notebook.querySelector(".lesson-notebook__head strong");
    const actions = notebook.querySelector(".lesson-notebook__actions");
    const download = actions ? actions.querySelector(".button-primary") : null;
    let reset = actions ? actions.querySelector(".text-button") : null;

    if (actions && !reset) {
      reset = document.createElement("button");
      reset.type = "button";
      reset.className = "text-button";
      reset.textContent = "Очистить записи";
      actions.appendChild(reset);
    }

    function labelOf(field) {
      const label = field.closest("label");
      const strong = label ? label.querySelector("strong") : null;
      return strong ? strong.textContent.trim() : "Поле";
    }

    function render() {
      fields.forEach(function (field) { field.value = answers[labelOf(field)] || ""; });
      const filled = fields.filter(function (field) { return field.value.trim(); }).length;
      if (status) status.textContent = filled + " из " + fields.length + " полей заполнено";
      if (reset) reset.hidden = filled === 0;
    }

    fields.forEach(function (field) {
      field.addEventListener("input", function () {
        answers[labelOf(field)] = field.value;
        writeJson(key, answers);
        const filled = fields.filter(function (item) { return item.value.trim(); }).length;
        if (status) status.textContent = filled + " из " + fields.length + " полей заполнено";
        if (reset) reset.hidden = filled === 0;
      });
    });

    if (download) {
      download.addEventListener("click", function () {
        const data = workshops.find(function (item) { return item[1] === slug; });
        const lines = ["Мастер-класс " + (data ? data[0] + ". " + data[2] : ""), ""];
        fields.forEach(function (field) {
          lines.push(labelOf(field), field.value.trim() || "Ответ не заполнен", "");
        });
        lines.push("Ответы сформированы локально. Файл не содержит имени участника.");
        downloadText("workshop-" + String(data ? data[0] : "notes").padStart(2, "0") + "-notes.txt", lines.join("\n"));
      });
    }

    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Очистить записи этого занятия на данном устройстве?")) return;
        answers = {};
        try { window.localStorage.removeItem(key); } catch (_) {}
        render();
      });
    }
    render();
  }

  function initCopyButtons() {
    document.querySelectorAll(".copy-code").forEach(function (button) {
      button.addEventListener("click", async function () {
        const container = button.closest(".code-example") || button.parentElement;
        const code = container ? container.querySelector("code") : null;
        const text = code ? code.textContent : "";
        try {
          if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
            await navigator.clipboard.writeText(text);
          } else {
            const field = document.createElement("textarea");
            field.value = text;
            field.setAttribute("readonly", "");
            field.style.position = "fixed";
            field.style.opacity = "0";
            document.body.appendChild(field);
            field.select();
            if (!document.execCommand("copy")) throw new Error("copy failed");
            field.remove();
          }
          button.textContent = "Скопировано";
        } catch (_) {
          button.textContent = "Выделите код вручную";
        }
        window.setTimeout(function () { button.textContent = "Копировать"; }, 2200);
      });
    });
  }

  function initWorkbook() {
    const layout = document.querySelector(".workbook-layout");
    if (!layout) return;

    let answers = readJson(workbookKey, {});
    if (!answers || typeof answers !== "object" || Array.isArray(answers)) answers = {};
    const fields = Array.from(layout.querySelectorAll("[id^='workbook-']"));
    const sidebar = layout.querySelector(".workbook-index");
    const status = sidebar ? sidebar.querySelector("strong") : null;
    const progress = sidebar ? sidebar.querySelector(".mini-progress") : null;
    const bar = progress ? progress.querySelector("span") : null;
    const download = sidebar ? sidebar.querySelector(".button-primary") : null;
    let reset = sidebar ? sidebar.querySelector(".text-button") : null;

    if (sidebar && !reset) {
      reset = document.createElement("button");
      reset.type = "button";
      reset.className = "text-button";
      reset.textContent = "Очистить тетрадь";
      sidebar.appendChild(reset);
    }

    function keyOf(field) { return field.id.replace(/^workbook-/, ""); }

    function updateStatus() {
      const filled = fields.filter(function (field) { return field.value.trim(); }).length;
      const percent = Math.round((filled / Math.max(fields.length, 1)) * 100);
      if (status) status.textContent = filled + " из " + fields.length;
      if (progress) progress.setAttribute("aria-valuenow", String(percent));
      if (bar) bar.style.width = percent + "%";
      if (reset) reset.hidden = filled === 0;
    }

    fields.forEach(function (field) {
      field.value = answers[keyOf(field)] || "";
      field.addEventListener("input", function () {
        answers[keyOf(field)] = field.value;
        writeJson(workbookKey, answers);
        updateStatus();
      });
    });

    if (download) {
      download.addEventListener("click", function () {
        downloadText("portfolio.txt",asText(buildReport()));
      });
    }

    if (reset) {
      reset.addEventListener("click", function () {
        if (!window.confirm("Очистить всю рабочую тетрадь на этом устройстве? Скачайте копию перед очисткой.")) return;
        answers = {};
        fields.forEach(function (field) { field.value = ""; });
        try { window.localStorage.removeItem(workbookKey); } catch (_) {}
        updateStatus();
      });
    }
    updateStatus();
  }

  function closeMobileMenuAfterNavigation() {
    const menu = document.querySelector(".mobile-menu");
    if (!menu) return;
    menu.querySelectorAll("a").forEach(function (link) {
      link.addEventListener("click", function () { menu.open = false; });
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    initPrintButtons();
    initProgressTracker();
    initResumeCard();
    initCompletionButton();
    initChecklist();
    initLessonNotebook();
    initCopyButtons();
    initWorkbook();
    closeMobileMenuAfterNavigation();
  });
})();
