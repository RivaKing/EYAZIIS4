let appData = null;
let currentView = 'const';
let currentIdx = 0;

// =================================================================
// ГЛОБАЛЬНЫЕ ПЕРЕМЕННЫЕ ДЛЯ РЕДАКТИРОВАНИЯ (массивы для <select>)
// =================================================================
let editContext = { type: null, nodeId: null, linkIndex: null };
const POS_TAGS = ["NOUN","VERB","ADJ","ADV","PRON","DET","ADP","CONJ","PART","NUM","PROPN","AUX","INTJ","PUNCT"];
const DEP_TAGS = ["nsubj","dobj","amod","advmod","prep","pobj","conj","cc","aux","mark","ROOT","compound","case","xcomp","acl","relcl","nmod"];

// =================================================================
// СПРАВОЧНЫЕ ДАННЫЕ (объекты с описаниями для справки) - _REF суффикс!
// =================================================================
const POS_TAGS_REF = {
  "NN": { en: "Noun, singular", ru: "Существительное, ед. ч.", ex: "cat, tree" },
  "NNS": { en: "Noun, plural", ru: "Существительное, мн. ч.", ex: "cats, trees" },
  "NNP": { en: "Proper noun, singular", ru: "Имя собственное", ex: "John, London" },
  "NNPS": { en: "Proper noun, plural", ru: "Имя собственное, мн. ч.", ex: "Americans" },
  "VB": { en: "Verb, base form", ru: "Глагол, начальная форма", ex: "take, eat" },
  "VBD": { en: "Verb, past tense", ru: "Глагол, прошедшее время", ex: "took, ate" },
  "VBG": { en: "Verb, gerund", ru: "Глагол, герундий/причастие", ex: "taking, eating" },
  "VBN": { en: "Verb, past participle", ru: "Глагол, причастие", ex: "taken, eaten" },
  "VBP": { en: "Verb, non-3rd sing pres", ru: "Глагол, не 3-е лицо", ex: "take" },
  "VBZ": { en: "Verb, 3rd sing pres", ru: "Глагол, 3-е лицо ед.ч.", ex: "takes" },
  "JJ": { en: "Adjective", ru: "Прилагательное", ex: "big, fast" },
  "JJR": { en: "Adjective, comparative", ru: "Прилагательное, сравнит. степень", ex: "bigger" },
  "JJS": { en: "Adjective, superlative", ru: "Прилагательное, превосх. степень", ex: "biggest" },
  "RB": { en: "Adverb", ru: "Наречие", ex: "quickly, very" },
  "RBR": { en: "Adverb, comparative", ru: "Наречие, сравнит. степень", ex: "faster" },
  "RBS": { en: "Adverb, superlative", ru: "Наречие, превосх. степень", ex: "fastest" },
  "PRP": { en: "Personal pronoun", ru: "Личное местоимение", ex: "I, he, she" },
  "PRP$": { en: "Possessive pronoun", ru: "Притяжательное местоимение", ex: "my, his" },
  "WP": { en: "Wh-pronoun", ru: "Вопросительное местоимение", ex: "who, what" },
  "DT": { en: "Determiner", ru: "Определитель/Артикль", ex: "the, a, an" },
  "IN": { en: "Preposition/subordinating conjunction", ru: "Предлог/подчинительный союз", ex: "in, of, like" },
  "CC": { en: "Coordinating conjunction", ru: "Сочинительный союз", ex: "and, but, or" },
  "CD": { en: "Cardinal number", ru: "Количественное числительное", ex: "one, two" },
  "TO": { en: "to", ru: "Частица 'to'", ex: "to go" },
  "RP": { en: "Particle", ru: "Частица фразового глагола", ex: "up, off" },
  "EX": { en: "Existential there", ru: "Вводное there", ex: "there is" },
  ".": { en: "Punctuation", ru: "Знак препинания", ex: ". , ! ?" },
  ",": { en: "Comma", ru: "Запятая", ex: "," }
};

const DEP_TAGS_REF = {
  "nsubj": { en: "Nominal subject", ru: "Подлежащее (сущ.)", desc: "Главное действующее лицо" },
  "nsubjpass": { en: "Passive nominal subject", ru: "Подлежащее (пассив)", desc: "Подлежащее в пассивном залоге" },
  "csubj": { en: "Clausal subject", ru: "Подлежащее (придаточное)", desc: "Придаточное как подлежащее" },
  "dobj": { en: "Direct object", ru: "Прямое дополнение", desc: "Объект, на который направлено действие" },
  "iobj": { en: "Indirect object", ru: "Косвенное дополнение", desc: "Получатель действия" },
  "aux": { en: "Auxiliary", ru: "Вспомогательный глагол", desc: "be, have, do" },
  "auxpass": { en: "Passive auxiliary", ru: "Вспом. глагол (пассив)", desc: "be в пассиве" },
  "cop": { en: "Copula", ru: "Связка", desc: "Глагол-связка (be, seem)" },
  "det": { en: "Determiner", ru: "Определитель", desc: "Артикли, указательные местоимения" },
  "amod": { en: "Adjectival modifier", ru: "Определение (прил.)", desc: "Прилагательное при существительном" },
  "advmod": { en: "Adverbial modifier", ru: "Обстоятельство (наречие)", desc: "Наречие или наречная фраза" },
  "prep": { en: "Prepositional modifier", ru: "Обстоятельство (предлог)", desc: "Предложная конструкция" },
  "pobj": { en: "Object of preposition", ru: "Объект предлога", desc: "Существительное после предлога" },
  "poss": { en: "Possession modifier", ru: "Притяжательное", desc: "Притяжательный падеж" },
  "compound": { en: "Compound", ru: "Сложное слово", desc: "Часть составного существительного" },
  "conj": { en: "Conjunct", ru: "Однородный член", desc: "Слово, соединенное союзом" },
  "cc": { en: "Coordinating conjunction", ru: "Сочинительный союз", desc: "and, but, or" },
  "relcl": { en: "Relative clause modifier", ru: "Определительное придаточное", desc: "Придаточное с which/that/who" },
  "acl": { en: "Clausal modifier of noun", ru: "Придаточное при сущ.", desc: "Причастный оборот" },
  "xcomp": { en: "Open clausal complement", ru: "Открытое дополнение", desc: "Инфинитив без субъекта" },
  "ccomp": { en: "Clausal complement", ru: "Дополнительное придаточное", desc: "Дополнительное придаточное" },
  "mark": { en: "Marker", ru: "Подчинительный союз", desc: "that, whether, if" },
  "case": { en: "Case marking", ru: "Падежный маркер", desc: "Предлог" },
  "prt": { en: "Particle", ru: "Частица", desc: "Частица фразового глагола (up, out)" },
  "neg": { en: "Negation modifier", ru: "Отрицание", desc: "not, never" },
  "ROOT": { en: "Root", ru: "Корень предложения", desc: "Главный глагол предложения" },
  "punct": { en: "Punctuation", ru: "Пунктуация", desc: "Знаки препинания" }
};

const CONST_TAGS_REF = {
  "S": { en: "Simple declarative clause", ru: "Простое повествовательное предложение", desc: "Основное предложение" },
  "SBAR": { en: "Clause with subordinator", ru: "Придаточное предложение", desc: "Придаточное с that/whether/if" },
  "NP": { en: "Noun phrase", ru: "Именная группа", desc: "Существительное с зависимыми" },
  "VP": { en: "Verb phrase", ru: "Глагольная группа", desc: "Глагол с дополнениями" },
  "PP": { en: "Prepositional phrase", ru: "Предложная группа", desc: "Предлог + существительное" },
  "ADVP": { en: "Adverb phrase", ru: "Наречная группа", desc: "Наречие с зависимыми" },
  "ADJP": { en: "Adjective phrase", ru: "Прилагательная группа", desc: "Прилагательное с зависимыми" },
  "WHNP": { en: "Wh-noun phrase", ru: "Вопросительная именная группа", desc: "which/what/who + сущ." },
  "QP": { en: "Quantifier phrase", ru: "Количественная группа", desc: "Числительное" },
  "INTJ": { en: "Interjection", ru: "Междометие", desc: "oh, well" }
};

// =================================================================
// ЗАГРУЗКА ФАЙЛА
// =================================================================
document.getElementById('fileInput').addEventListener('change', async (e) => {
    const file = e.target.files[0];
    if (file) {
        document.getElementById('inputText').value = await file.text();
        document.getElementById('loading').classList.add('d-none');
    }
});

// =================================================================
// ОСНОВНОЙ АНАЛИЗ
// =================================================================
async function startAnalysis() {
    const text = document.getElementById('inputText').value.trim();
    if (!text) return alert("Введите текст!");

    const btn = document.getElementById('btnAnalyze');
    btn.disabled = true;
    document.getElementById('loading').classList.remove('d-none');
    document.getElementById('canvasArea').innerHTML = '<div class="text-center p-5">⏳ Анализ...</div>';

    try {
        const res = await fetch('/analyze', {
            method: 'POST',
            headers: {'Content-Type': 'application/json'},
            body: JSON.stringify({ text })
        });

        if (!res.ok) {
            const err = await res.json();
            throw new Error(err.detail || "Ошибка сервера");
        }

        appData = await res.json();
        renderResults();
    } catch (err) {
        alert("Ошибка: " + err.message);
    } finally {
        btn.disabled = false;
        document.getElementById('loading').classList.add('d-none');
    }
}

// =================================================================
// ОТРИСОВКА ИНТЕРФЕЙСА
// =================================================================
function renderResults() {
    const perf = appData.performance;
    document.getElementById('perfInfo').classList.remove('d-none');
    document.getElementById('perfInfo').innerText = 
        `Время: ${perf.analysis_time_sec}с | Предложений: ${perf.sentences_processed} | Чанков: ${perf.chunks_used}`;

    const sel = document.getElementById('sentSelect');
    sel.innerHTML = appData.sentences.map((s, i) => `<option value="${i}">${i+1}. ${s.text.substring(0,50)}...</option>`).join('');
    document.getElementById('sentenceSelector').classList.remove('d-none');
    
    renderSelected();
}

function renderSelected() {
    currentIdx = document.getElementById('sentSelect').value;
    document.getElementById('emptyState')?.remove();
    switchTab(currentView);
}

function switchTab(view) {
    currentView = view;
    document.querySelectorAll('#tabs .nav-link').forEach(el => el.classList.remove('active'));
    if (event && event.target) event.target.classList.add('active');
    const sent = appData.sentences[currentIdx];
    const container = document.getElementById('canvasArea');
    container.innerHTML = '';
    if (view === 'const') drawTree(sent.constituency);
    else if (view === 'dep') drawDependencies(sent.dependencies);
    else if (view === 'sem') renderSemantics(sent.semantics);
}

// =================================================================
// D3: ДЕРЕВО СОСТАВЛЯЮЩИХ
// =================================================================
function drawTree(treeData) {
    const container = document.getElementById('canvasArea');
    container.innerHTML = '';
    const width = container.clientWidth, height = container.clientHeight;

    const svg = d3.select("#canvasArea").append("svg").attr("width", width).attr("height", height);
    const g = svg.append("g");

    const root = d3.hierarchy(treeData);
    const treeLayout = d3.tree().size([width - 40, height - 40]);
    treeLayout(root);

    g.selectAll(".link").data(root.links()).enter().append("path")
        .attr("class", "link")
        .attr("d", d3.linkHorizontal().x(d => d.y).y(d => d.x));

    const node = g.selectAll(".node").data(root.descendants()).enter().append("g")
        .attr("class", "node").attr("transform", d => `translate(${d.y},${d.x})`);

    node.append("circle").attr("r", 5);
    node.append("text").attr("dy", 3).attr("x", d => d.children ? -8 : 8)
        .attr("text-anchor", d => d.children ? "end" : "start").text(d => d.data.name);

    const zoom = d3.zoom().scaleExtent([0.1, 4]).on("zoom", e => g.attr("transform", e.transform));
    svg.call(zoom);
}

// =================================================================
// D3: ДЕРЕВО ЗАВИСИМОСТЕЙ (ОБНОВЛЁННОЕ С РЕДАКТИРОВАНИЕМ)
// =================================================================
function drawDependencies(depData) {
    const container = document.getElementById('canvasArea');
    container.innerHTML = '';
    const width = container.clientWidth, height = container.clientHeight;
    const svg = d3.select("#canvasArea").append("svg").attr("width", width).attr("height", height);
    const g = svg.append("g");

    const zoom = d3.zoom().scaleExtent([0.2, 5]).on("zoom", e => g.attr("transform", e.transform));
    svg.call(zoom);

    const defs = svg.append("defs");
    defs.append("marker").attr("id", "arrow").attr("viewBox", "0 -5 10 10")
        .attr("refX", 9).attr("refY", 0).attr("markerWidth", 6).attr("markerHeight", 6)
        .attr("orient", "auto")
        .append("path").attr("d", "M0,-5L10,0L0,5").attr("fill", "#444");

    const nodes = depData.nodes;
    const links = depData.links;
    const paddingX = 60;
    const baseY = height - 80;
    const stepX = Math.max(70, (width - paddingX * 2) / Math.max(nodes.length, 1));

    // 1. Координаты слов
    nodes.forEach((d, i) => { d.x = paddingX + i * stepX; d.y = baseY; });

    // 2. Слова (кликабельны для смены POS)
    g.selectAll(".node-text").data(nodes).enter().append("text")
        .attr("class", "node-text")
        .attr("x", d => d.x).attr("y", d => d.y)
        .attr("text-anchor", "middle").attr("dy", "0.35em")
        .attr("font-size", "15px").attr("font-weight", "600")
        .text(d => d.name)
        .on("click", (e, d) => openEditModal('pos', d.id));

    // 3. Части речи (кликабельны)
    g.selectAll(".pos-text").data(nodes).enter().append("text")
        .attr("class", "pos-text")
        .attr("x", d => d.x).attr("y", d => d.y + 22)
        .attr("text-anchor", "middle").attr("font-size", "11px").attr("fill", "#666")
        .text(d => d.pos)
        .on("click", (e, d) => openEditModal('pos', d.id));

    // 4. Дуги зависимостей
    g.selectAll(".arc").data(links).enter().append("path")
        .attr("class", "arc")
        .attr("d", d => {
            const src = nodes.find(n => n.id === d.source);
            const tgt = nodes.find(n => n.id === d.target);
            if (!src || !tgt) return "";
            const dist = Math.abs(tgt.x - src.x);
            const arcHeight = Math.max(40, dist * 0.35);
            const cpY = baseY - arcHeight;
            return `M${src.x},${baseY - 18} C${src.x},${cpY} ${tgt.x},${cpY} ${tgt.x},${baseY - 18}`;
        })
        .attr("fill", "none").attr("stroke", "#888").attr("stroke-width", 2)
        .attr("marker-end", "url(#arrow)")
        .attr("pointer-events", "stroke");

    // 5. Подписи ролей на дугах (кликабельны)
    g.selectAll(".dep-label").data(links).enter().append("text")
        .attr("class", "dep-label")
        .attr("x", d => {
            const src = nodes.find(n => n.id === d.source);
            const tgt = nodes.find(n => n.id === d.target);
            return src && tgt ? (src.x + tgt.x) / 2 : 0;
        })
        .attr("y", d => {
            const src = nodes.find(n => n.id === d.source);
            const tgt = nodes.find(n => n.id === d.target);
            if (!src || !tgt) return 0;
            const dist = Math.abs(tgt.x - src.x);
            const arcHeight = Math.max(40, dist * 0.35);
            return baseY - arcHeight;
        })
        .attr("text-anchor", "middle").attr("font-size", "10px").attr("fill", "#0d6efd").attr("dy", "-4")
        .text(d => d.relation)
        .on("click", (e, d) => openEditModal('dep', null, links.indexOf(d)))
        .on("mouseover", function() { d3.select(this).attr("font-weight", "bold").attr("font-size", "12px"); })
        .on("mouseout", function() { d3.select(this).attr("font-weight", "normal").attr("font-size", "10px"); });
}

// =================================================================
// ЛОГИКА МОДАЛЬНОГО ОКНА РЕДАКТИРОВАНИЯ
// =================================================================
function openEditModal(type, params) {
    editContext = { type, ...params };
    const modal = document.getElementById('editModal');
    const title = document.getElementById('editTitle');
    const body = document.getElementById('editBody');
    body.innerHTML = ''; // очищаем

    if (type === 'pos') {
        title.innerText = 'Изменить часть речи (POS)';
        const node = appData.sentences[currentIdx].dependencies.nodes.find(n => n.id === params.nodeId);
        const select = document.createElement('select');
        select.id = 'editSelect';
        select.className = 'form-select';
        const options = ["NOUN","VERB","ADJ","ADV","PRON","DET","ADP","CONJ","PART","NUM","PROPN","AUX","INTJ"];
        options.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt;
            option.textContent = opt;
            if (node.pos === opt) option.selected = true;
            select.appendChild(option);
        });
        body.appendChild(select);
    } 
    else if (type === 'dep') {
        title.innerText = 'Изменить синтаксическую связь';
        const link = appData.sentences[currentIdx].dependencies.links[params.linkIndex];
        const select = document.createElement('select');
        select.id = 'editSelect';
        select.className = 'form-select';
        const options = ["nsubj","dobj","amod","advmod","prep","pobj","conj","cc","aux","mark","ROOT","compound","case","xcomp","acl","relcl","nmod"];
        options.forEach(opt => {
            const option = document.createElement('option');
            option.value = opt;
            option.textContent = opt;
            if (link.relation === opt) option.selected = true;
            select.appendChild(option);
        });
        body.appendChild(select);
    } 
    else if (type === 'sem') {
        title.innerText = 'Редактировать семантический список';
        const item = appData.sentences[currentIdx].semantics[params.semIndex];
        const currentVal = (item[params.field] || []).join(', ');
        const input = document.createElement('input');
        input.type = 'text';
        input.id = 'editInput';
        input.className = 'form-control';
        input.value = currentVal;
        body.appendChild(input);
        const hint = document.createElement('small');
        hint.className = 'text-muted';
        hint.innerText = ' Введите значения через запятую (пример: cat, dog, animal)';
        body.appendChild(hint);
    }

    modal.style.display = 'block';
    document.getElementById('modalOverlay').style.display = 'block';
}

function closeEditModal() {
    document.getElementById('editModal').style.display = 'none';
    document.getElementById('modalOverlay').style.display = 'none';
    editContext = { type: null, nodeId: null, linkIndex: null };
}

async function saveEdit() {
    const { type, nodeId, linkIndex, semIndex, field } = editContext;
    const sent = appData.sentences[currentIdx];
    
    if (type === 'pos') {
        const select = document.getElementById('editSelect');
        if (select) {
            const newPos = select.value;
            const node = sent.dependencies.nodes.find(n => n.id === nodeId);
            if (node) node.pos = newPos;
        }
    } 
    else if (type === 'dep') {
        const select = document.getElementById('editSelect');
        if (select) {
            const newRel = select.value;
            const link = sent.dependencies.links[linkIndex];
            if (link) link.relation = newRel;
        }
    } 
    else if (type === 'sem') {
        const input = document.getElementById('editInput');
        if (input) {
            let newVal = input.value.split(',').map(s => s.trim()).filter(s => s);
            sent.semantics[semIndex][field] = newVal;
        }
    }
    
    closeEditModal();
    renderSelected();  // перерисовываем текущую вкладку

    // Сохраняем изменения в БД
    try {
        const dbId = appData.metadata.db_id;
        if (dbId) {
            await fetch(`/api/update/${dbId}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(appData)
            });
            console.log("✅ Изменения сохранены в БД");
        }
    } catch (err) {
        console.error("Ошибка сохранения в БД:", err);
    }
}


// =================================================================
// ФУНКЦИИ СПРАВКИ (используют _REF переменные!)
// =================================================================
function showHelp() {
    fillPOSTable();
    fillDepTable();
    fillConstTable();
    
    const modal = new bootstrap.Modal(document.getElementById('helpModal'));
    modal.show();
}

function closeHelp() {
    const modal = bootstrap.Modal.getInstance(document.getElementById('helpModal'));
    if (modal) modal.hide();
}

function fillPOSTable() {
    const tbody = document.getElementById('posTable');
    if (!tbody) return;
    tbody.innerHTML = Object.entries(POS_TAGS_REF).map(([tag, data]) => `
        <tr>
            <td><strong>${tag}</strong></td>
            <td>${data.en}</td>
            <td>${data.ru}</td>
            <td><em>${data.ex}</em></td>
        </tr>
    `).join('');
}

function fillDepTable() {
    const tbody = document.getElementById('depTable');
    if (!tbody) return;
    tbody.innerHTML = Object.entries(DEP_TAGS_REF).map(([tag, data]) => `
        <tr>
            <td><strong>${tag}</strong></td>
            <td>${data.en}</td>
            <td>${data.ru}</td>
            <td>${data.desc}</td>
        </tr>
    `).join('');
}

function fillConstTable() {
    const tbody = document.getElementById('constTable');
    if (!tbody) return;
    tbody.innerHTML = Object.entries(CONST_TAGS_REF).map(([tag, data]) => `
        <tr>
            <td><strong>${tag}</strong></td>
            <td>${data.en}</td>
            <td>${data.ru}</td>
            <td>${data.desc}</td>
        </tr>
    `).join('');
}

// =================================================================
// ПОДСКАЗКИ ПРИ НАВЕДЕНИИ (используют _REF переменные!)
// =================================================================
function addHoverHints() {
    document.querySelectorAll('.pos-text').forEach(el => {
        el.addEventListener('mouseenter', (e) => {
            const tag = e.target.textContent;
            if (POS_TAGS_REF[tag]) {
                showTooltip(e.target, `${tag}: ${POS_TAGS_REF[tag].ru}`);
            }
        });
        el.addEventListener('mouseleave', hideTooltip);
    });
    
    document.querySelectorAll('.dep-label').forEach(el => {
        el.addEventListener('mouseenter', (e) => {
            const tag = e.target.textContent;
            if (DEP_TAGS_REF[tag]) {
                showTooltip(e.target, `${tag}: ${DEP_TAGS_REF[tag].ru}`);
            }
        });
        el.addEventListener('mouseleave', hideTooltip);
    });
}

function showTooltip(element, text) {
    hideTooltip({ target: element });
    const tooltip = document.createElement('div');
    tooltip.className = 'tooltip-hint';
    tooltip.textContent = text;
    tooltip.style.cssText = `
        position: absolute;
        background: #0d6efd;
        color: white;
        padding: 4px 8px;
        border-radius: 4px;
        font-size: 12px;
        z-index: 1000;
        pointer-events: none;
        white-space: nowrap;
    `;
    document.body.appendChild(tooltip);
    
    const rect = element.getBoundingClientRect();
    tooltip.style.left = rect.left + 'px';
    tooltip.style.top = (rect.top - 30) + 'px';
    
    element.tooltipElement = tooltip;
}

function hideTooltip(e) {
    if (e.target?.tooltipElement) {
        e.target.tooltipElement.remove();
        e.target.tooltipElement = null;
    }
}

function escapeHtml(str) {
    if (!str) return '';
    return str.replace(/[&<>]/g, function(m) {
        if (m === '&') return '&amp;';
        if (m === '<') return '&lt;';
        if (m === '>') return '&gt;';
        return m;
    });
}

function renderSemantics(semData) {
    const container = document.getElementById('canvasArea');
    container.innerHTML = '';
    if (!semData || semData.length === 0) {
        container.innerHTML = '<div class="alert alert-info m-3">Семантическая информация не найдена.</div>';
        return;
    }
    const html = `
        <div style="padding: 15px; overflow-y: auto; max-height: 500px;">
            <table class="table table-sm table-bordered">
                <thead class="table-light">
                    <tr><th>Слово</th><th>POS</th><th>Синонимы</th><th>Гиперонимы</th><th>Гипонимы</th><th>Определение</th><th>Действие</th></tr>
                </thead>
                <tbody>
                    ${semData.map((item, idx) => `
                        <tr>
                            <td><strong>${escapeHtml(item.word)}</strong></td>
                            <td>${item.pos}</td>
                            <td>${(item.synonyms || []).slice(0,4).join(', ')}</td>
                            <td>${(item.hypernyms || []).slice(0,4).join(', ')}</td>
                            <td>${(item.hyponyms || []).slice(0,4).join(', ')}</td>
                            <td>${escapeHtml(item.definition || '')}</td>
                            <td><button class="btn btn-sm btn-outline-primary" onclick="openEditModal('sem', { semIndex: ${idx}, field: 'synonyms' })">✏️ син.</button>
                                    <button class="btn btn-sm btn-outline-primary ms-1" onclick="openEditModal('sem', { semIndex: ${idx}, field: 'hypernyms' })">✏️ гипер.</button>
                                    <button class="btn btn-sm btn-outline-primary ms-1" onclick="openEditModal('sem', { semIndex: ${idx}, field: 'hyponyms' })">✏️ гипо.</button>
                             </td>
                        </tr>
                    `).join('')}
                </tbody>
            </table>
            <small class="text-muted">💡 Кликните ✏️, чтобы редактировать списки (через запятую).</small>
        </div>
    `;
    container.innerHTML = html;
}
function exportJSON() {
    if (!appData) { alert("Нет данных для экспорта."); return; }
    const dataStr = JSON.stringify(appData, null, 2);
    const blob = new Blob([dataStr], {type: "application/json"});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `analysis_${new Date().toISOString().slice(0,19)}.json`;
    a.click();
    URL.revokeObjectURL(url);
}
// =================================================================
// ИСТОРИЯ ИЗ БД
// =================================================================
async function loadHistory() {
    try {
        const res = await fetch('/api/history');
        const data = await res.json();
        let html = "📜 <b>История анализов:</b><ul>";
        data.forEach(row => {
            html += `<li>${row.timestamp} — ${row.words_processed} слов (ID: ${row.id})</li>`;
        });
        html += "</ul>";
        alert(html);
    } catch(e) { console.error(e); }
}