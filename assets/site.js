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
      return false;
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
        (isStart ? "Твой маршрут ещё не начат" : "Маршрут выполнен на " + percent + "%") +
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
      button.textContent = active ? "Занятие отмечено как пройденное" : "Отметить занятие пройденным";
    }

    button.addEventListener("click", function () {
      let completed = readJson(progressKey, []);
      if (!Array.isArray(completed)) completed = [];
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
        const lines = ["РАБОЧАЯ ТЕТРАДЬ УЧАСТНИКА", "«Веб-проект: от задачи пользователя до защиты решения»", ""];
        layout.querySelectorAll(".workbook-sheet").forEach(function (sheet) {
          const heading = sheet.querySelector("h2");
          lines.push((heading ? heading.textContent : "РАЗДЕЛ").toUpperCase(), "");
          sheet.querySelectorAll("[id^='workbook-']").forEach(function (field) {
            const label = field.closest("label");
            const title = label ? label.querySelector("strong") : null;
            lines.push(title ? title.textContent.trim() : "Поле", field.value.trim() || "Не заполнено", "");
          });
        });
        lines.push("Файл сформирован локально. Данные не отправлялись на сервер.");
        downloadText("rabochaya-tetrad-web-proekt.txt", lines.join("\n"));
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
