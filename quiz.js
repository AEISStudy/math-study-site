// quiz.js

window.Quiz = (function () {
    let currentQuestions = []; // 当前练习题列表
    let currentIndex = 0;
    let currentQuestion = null;
    let currentAnswer = null;  // 当前题的正确答案
    let currentIsWrongMode = false; // 区分普通练习和错题复习
    let currentPracticeTopicIds = [];
    let practiceReturnPage = 'dashboard';

    document.addEventListener('DOMContentLoaded', () => {
        loadQuestions();
        initQuizEvents();
        initWrongEvents();
        const backBtn = document.getElementById('practice-back');
        if (backBtn) backBtn.addEventListener('click', closePracticeScreen);
    });

    // 载入题库（读取 questions.json）
    function loadQuestions() {
        fetch('questions.json')
            .then(res => res.json())
            .then(data => {
                AppState.questions = data;
            })
            .catch(err => {
                console.error('加载题库失败', err);
            });
    }

    function initQuizEvents() {
        const loadBtn = document.getElementById('load-quiz');
        const filterModule = document.getElementById('filter-module');
        const filterType = document.getElementById('filter-type');
        const filterDiff = document.getElementById('filter-diff');

        const submitBtn = document.getElementById('submit-answer');
        const nextBtn = document.getElementById('next-question');
        const addWrongBtn = document.getElementById('add-to-wrong');

        if (loadBtn) {
            loadBtn.addEventListener('click', () => {
                const mod = filterModule.value;
                const type = filterType.value;
                const diff = filterDiff.value;
                startQuiz(mod, type, diff);
            });
        }

        if (submitBtn) {
            submitBtn.addEventListener('click', () => {
                handleSubmitAnswer(false);
            });
        }

        if (nextBtn) {
            nextBtn.addEventListener('click', () => {
                gotoNextQuestion();
            });
        }

        if (addWrongBtn) {
            addWrongBtn.addEventListener('click', () => {
                if (currentQuestion) {
                    addToWrongBook(currentQuestion.id);
                    alert('已加入错题本');
                }
            });
        }
    }

    // 被首页“快速开始”调用
    function startQuickQuiz() {
        practiceReturnPage = 'dashboard';
        currentPracticeTopicIds = [];
        const all = AppState.questions || [];
        let selected = [];
        if (all.length <= 10) {
            selected = all.slice();
        } else {
            const indices = [];
            while (indices.length < 10) {
                const idx = Math.floor(Math.random() * all.length);
                if (!indices.includes(idx)) indices.push(idx);
            }
            selected = indices.map(i => all[i]);
        }
        prepareQuiz(selected);
    }

    // Start a knowledge-point-aligned practice set (question records carry knowledgePointId).
    async function startTopicQuiz(topicIds) {
        practiceReturnPage = 'dashboard';
        currentPracticeTopicIds = Array.from(new Set(topicIds || []));
        let all = AppState.questions || [];
        if (!all.length) {
            try {
                const response = await fetch('questions.json');
                all = await response.json();
                AppState.questions = all;
            } catch (err) {
                alert('题库读取失败，请刷新页面后重试。');
                return false;
            }
        }
        const ids = new Set(topicIds || []);
        const selected = all.filter(q => q.knowledgePointId && ids.has(q.knowledgePointId));
        if (!selected.length) {
            alert('今日知识点暂时没有已映射的可交互题。请先复习概念与例题；该知识点已标记为待补题。');
            return false;
        }
        // Keep all mapped questions for today's topics; avoid random unrelated items.
        prepareQuiz(selected);
        return true;
    }

    function startQuiz(mod, type, diff) {
        practiceReturnPage = 'quiz';
        currentPracticeTopicIds = [];
        const all = AppState.questions || [];
        let filtered = all;
        if (mod) filtered = filtered.filter(q => q.module === mod);
        if (type) filtered = filtered.filter(q => q.type === type);
        if (diff) filtered = filtered.filter(q => String(q.difficulty) === diff);

        if (!filtered.length) {
            alert('没有符合条件的题目，请调整筛选条件或先扩充题库。');
            return;
        }
        // 每次最多练习30题，但从筛选结果中随机抽取，避免总是只练前30题
        if (filtered.length > 30) {
            filtered = filtered.slice().sort(() => Math.random() - 0.5).slice(0, 30);
        }
        prepareQuiz(filtered);
    }

    function prepareQuiz(questions) {
        currentQuestions = questions;
        currentIndex = 0;
        currentIsWrongMode = false;
        const screen = document.getElementById('practice-screen');
        const area = document.getElementById('quiz-area');
        if (screen) screen.hidden = false;
        if (area) area.style.display = 'block';
        document.body.classList.add('practice-mode');
        const title = document.getElementById('practice-screen-title');
        const subtitle = document.getElementById('practice-screen-subtitle');
        if (title) title.textContent = currentPracticeTopicIds.length ? '知识点专项练习' : '数学练习';
        if (subtitle) subtitle.textContent = currentPracticeTopicIds.length
            ? `本次包含 ${currentQuestions.length} 道当前知识点题目`
            : `本次练习 ${currentQuestions.length} 道题`;
        showQuestion();
        updateQuizStatus();
    }

    function closePracticeScreen() {
        const screen = document.getElementById('practice-screen');
        if (screen) screen.hidden = true;
        document.body.classList.remove('practice-mode');
        if (typeof window.switchPage === 'function') window.switchPage(practiceReturnPage || 'dashboard');
    }

    function showQuestion() {
        if (currentIndex >= currentQuestions.length) {
            document.getElementById('quiz-question').textContent = '本次练习已完成。';
            document.getElementById('quiz-options').innerHTML = '';
            document.getElementById('quiz-input-area').innerHTML = '';
            document.getElementById('submit-answer').style.display = 'none';
            document.getElementById('quiz-actions').style.display = 'none';
            const feedback = document.getElementById('quiz-feedback');
            if (feedback) feedback.textContent = '本知识点已自动记录完成状态。可以返回学习计划继续下一个知识点。';
            if (currentPracticeTopicIds.length && window.StudyPlan && typeof window.StudyPlan.markTopicsCompleted === 'function') {
                window.StudyPlan.markTopicsCompleted(currentPracticeTopicIds);
            }
            return;
        }

        const q = currentQuestions[currentIndex];
        currentQuestion = q;
        currentAnswer = q.answer;

        const qDiv = document.getElementById('quiz-question');
        qDiv.textContent = `(${q.type}) [${q.module}${q.knowledgePointName ? ' · ' + q.knowledgePointName : ''}] ${q.content}`;

        const optionsDiv = document.getElementById('quiz-options');
        const inputArea = document.getElementById('quiz-input-area');
        optionsDiv.innerHTML = '';
        inputArea.innerHTML = '';

        if (q.type === '选择题' || q.type === '多选题') {
            q.options.forEach((opt, index) => {
                const btn = document.createElement('button');
                btn.textContent = opt;
                btn.addEventListener('click', () => {
                    if (q.type === '多选题') {
                        btn.classList.toggle('selected');
                        const selected = Array.from(optionsDiv.children)
                            .map((node, i) => node.classList.contains('selected') ? String.fromCharCode(65 + i) : null)
                            .filter(Boolean).sort().join('');
                        inputArea.setAttribute('data-user-answer', selected);
                    } else {
                        Array.from(optionsDiv.children).forEach(c => c.classList.remove('selected'));
                        btn.classList.add('selected');
                        inputArea.setAttribute('data-user-answer', opt);
                    }
                });
                optionsDiv.appendChild(btn);
            });
        } else if (q.type === '解答题' && q.manualCheck) {
            const note = document.createElement('p');
            note.textContent = '请在纸上完成完整解答。本题不进行自动判分，完成后点击“完成自评”并打开原卷参考答案核对。';
            inputArea.appendChild(note);
            const link = document.createElement('a');
            link.href = q.sourcePdfPath || 'papers/0267-浙江天域名校协作体高三数学练习-试卷答案.pdf';
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = '打开原卷与参考答案 PDF';
            inputArea.appendChild(link);
        } else {
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = '在此输入你的答案';
            inputArea.appendChild(input);
        }

        const feedback = document.getElementById('quiz-feedback');
        feedback.textContent = '';
        feedback.className = '';

        document.getElementById('submit-answer').textContent = q.manualCheck ? '完成自评' : '提交答案';
        document.getElementById('submit-answer').style.display = 'inline-block';
        document.getElementById('quiz-actions').style.display = 'none';
    }

    function handleSubmitAnswer(fromWrongMode) {
        const q = currentQuestion;
        if (!q) return;

        let userAnswer = null;
        if (q.type === '选择题') {
            const inputArea = fromWrongMode
                ? document.getElementById('wrong-input-area')
                : document.getElementById('quiz-input-area');
            userAnswer = inputArea.getAttribute('data-user-answer');
        } else {
            const inputArea = fromWrongMode
                ? document.getElementById('wrong-input-area')
                : document.getElementById('quiz-input-area');
            const input = inputArea.querySelector('input');
            if (input) userAnswer = input.value.trim();
        }

        if (q.type === '解答题' && q.manualCheck) {
            const feedback = fromWrongMode ? document.getElementById('wrong-feedback') : document.getElementById('quiz-feedback');
            feedback.textContent = '本题为解答题，不自动判分。请打开原卷参考答案，按关键步骤、推理与结论完成自评。';
            feedback.className = '';
            if (fromWrongMode) {
                document.getElementById('wrong-actions').style.display = 'inline-block';
            } else {
                document.getElementById('quiz-actions').style.display = 'inline-block';
                document.getElementById('submit-answer').style.display = 'none';
            }
            return;
        }
        if (!userAnswer) {
            alert('请先选择或填写答案');
            return;
        }

        const isCorrect = q.answerFormat === 'letters'
            ? String(currentAnswer).toUpperCase().split('').sort().join('') === String(userAnswer).toUpperCase().split('').sort().join('')
            : compareAnswer(currentAnswer, userAnswer);
        const feedback = fromWrongMode
            ? document.getElementById('wrong-feedback')
            : document.getElementById('quiz-feedback');

        const explanation = q.explanation || q.solution || '请回看本题对应知识点。';
        feedback.textContent = isCorrect
            ? `回答正确！解析：${explanation}`
            : `回答错误，正确答案是：${currentAnswer}。解析：${explanation}`;
        feedback.className = isCorrect ? 'correct' : 'incorrect';

        if (!fromWrongMode) {
            logPractice(q.id, isCorrect);
        }

        if (fromWrongMode) {
            document.getElementById('wrong-actions').style.display = 'inline-block';
        } else {
            document.getElementById('quiz-actions').style.display = 'inline-block';
            document.getElementById('submit-answer').style.display = 'none';
        }

        if (!fromWrongMode && !isCorrect) {
            addToWrongBook(q.id);
        }

        if (window.Report && typeof window.Report.update === 'function') {
            window.Report.update();
        }
        if (window.StudyPlan && typeof window.StudyPlan.refresh === 'function') {
            window.StudyPlan.refresh();
        }
    }

    function compareAnswer(correct, user) {
        const c = String(correct).trim().toLowerCase();
        const u = String(user).trim().toLowerCase();
        return c === u;
    }

    function gotoNextQuestion() {
        currentIndex++;
        updateQuizStatus();
        showQuestion();
    }

    function updateQuizStatus() {
        const prog = document.getElementById('quiz-progress');
        const score = document.getElementById('quiz-score');
        prog.textContent = `进度：${currentIndex + 1}/${currentQuestions.length}`;

        const ids = currentQuestions.map(q => q.id);
        const log = AppState.practiceLog.filter(r => ids.includes(r.qid));
        if (log.length) {
            const correctCount = log.filter(r => r.correct).length;
            const acc = Math.round((correctCount / log.length) * 100);
            score.textContent = `本次练习历史正确率：${acc}%`;
        } else {
            score.textContent = '本次练习历史正确率：--';
        }
    }

    function logPractice(qid, correct) {
        const loggedQuestion = (AppState.questions || []).find(item => item.id === qid);
        const record = {
            qid,
            correct,
            knowledgePointId: loggedQuestion ? loggedQuestion.knowledgePointId || null : null,
            time: new Date().toISOString()
        };
        AppState.practiceLog.push(record);
        window.StorageHelper.savePracticeLog();
    }

    // ---- 错题本相关 ----

    function initWrongEvents() {
        const loadWrongBtn = document.getElementById('load-wrong-list');
        const wrongFilterModule = document.getElementById('wrong-filter-module');

        const wrongSubmitBtn = document.getElementById('wrong-submit-answer');
        const wrongNextBtn = document.getElementById('wrong-next-question');
        const wrongMarkBtn = document.getElementById('wrong-mark-mastered');

        if (loadWrongBtn) {
            loadWrongBtn.addEventListener('click', () => {
                const mod = wrongFilterModule.value;
                loadWrongList(mod);
            });
        }

        if (wrongSubmitBtn) {
            wrongSubmitBtn.addEventListener('click', () => {
                handleSubmitAnswer(true);
            });
        }

        if (wrongNextBtn) {
            wrongNextBtn.addEventListener('click', () => {
                gotoNextWrongQuestion();
            });
        }

        if (wrongMarkBtn) {
            wrongMarkBtn.addEventListener('click', () => {
                if (currentQuestion) {
                    markWrongMastered(currentQuestion.id);
                    alert('已标记为“已掌握”，下次将不再优先出现。');
                }
            });
        }
    }

    function addToWrongBook(qid) {
        const exists = AppState.wrongBook.find(w => w.qid === qid);
        const now = new Date().toISOString();
        if (exists) {
            exists.times += 1;
            exists.lastTime = now;
        } else {
            AppState.wrongBook.push({
                qid,
                firstTime: now,
                lastTime: now,
                times: 1,
                mastered: false
            });
        }
        window.StorageHelper.saveWrongBook();
    }

    let wrongQuestions = [];
    let wrongIndex = 0;

    function loadWrongList(mod) {
        const listDiv = document.getElementById('wrong-list');
        listDiv.innerHTML = '';

        const qMap = {};
        (AppState.questions || []).forEach(q => { qMap[q.id] = q; });

        let items = AppState.wrongBook
            .map(w => {
                const q = qMap[w.qid];
                if (!q) return null;
                return { wrong: w, question: q };
            })
            .filter(x => x && !x.wrong.mastered);

        if (mod) {
            items = items.filter(x => x.question.module === mod);
        }

        wrongQuestions = items.map(x => x.question);
        wrongIndex = 0;

        if (!items.length) {
            listDiv.textContent = '当前没有符合条件的未掌握错题。';
            document.getElementById('wrong-practice').style.display = 'none';
            return;
        }

        const ul = document.createElement('ul');
        items.forEach((item, idx) => {
            const li = document.createElement('li');
            li.textContent = `[${item.question.module}] (${item.question.type}) ${item.question.content.slice(0, 20)}... （做错 ${item.wrong.times} 次）`;
            li.style.cursor = 'pointer';
            li.addEventListener('click', () => {
                wrongIndex = idx;
                startWrongPractice();
            });
            ul.appendChild(li);
        });
        listDiv.appendChild(ul);

        startWrongPractice();
    }

    function startWrongPractice() {
        if (!wrongQuestions.length) return;
        currentIsWrongMode = true;
        const q = wrongQuestions[wrongIndex];
        currentQuestion = q;
        currentAnswer = q.answer;

        document.getElementById('wrong-practice').style.display = 'block';

        const qDiv = document.getElementById('wrong-question');
        const optDiv = document.getElementById('wrong-options');
        const inputArea = document.getElementById('wrong-input-area');
        const feedback = document.getElementById('wrong-feedback');

        qDiv.textContent = `(${q.type}) [${q.module}${q.knowledgePointName ? ' · ' + q.knowledgePointName : ''}] ${q.content}`;
        optDiv.innerHTML = '';
        inputArea.innerHTML = '';
        feedback.textContent = '';
        feedback.className = '';

        if (q.type === '选择题' || q.type === '多选题') {
            q.options.forEach((opt, index) => {
                const btn = document.createElement('button');
                btn.textContent = opt;
                btn.addEventListener('click', () => {
                    if (q.type === '多选题') {
                        btn.classList.toggle('selected');
                        const selected = Array.from(optDiv.children)
                            .map((node, i) => node.classList.contains('selected') ? String.fromCharCode(65 + i) : null)
                            .filter(Boolean).sort().join('');
                        inputArea.setAttribute('data-user-answer', selected);
                    } else {
                        Array.from(optDiv.children).forEach(c => c.classList.remove('selected'));
                        btn.classList.add('selected');
                        inputArea.setAttribute('data-user-answer', opt);
                    }
                });
                optDiv.appendChild(btn);
            });
        } else if (q.type === '解答题' && q.manualCheck) {
            const note = document.createElement('p');
            note.textContent = '请在纸上完成完整解答。本题不进行自动判分，完成后点击“完成自评”并打开原卷参考答案核对。';
            inputArea.appendChild(note);
            const link = document.createElement('a');
            link.href = q.sourcePdfPath || 'papers/0267-浙江天域名校协作体高三数学练习-试卷答案.pdf';
            link.target = '_blank';
            link.rel = 'noopener';
            link.textContent = '打开原卷与参考答案 PDF';
            inputArea.appendChild(link);
        } else {
            const input = document.createElement('input');
            input.type = 'text';
            input.placeholder = '在此输入你的答案';
            inputArea.appendChild(input);
        }

        document.getElementById('wrong-actions').style.display = 'none';
    }

    function gotoNextWrongQuestion() {
        if (!wrongQuestions.length) return;
        wrongIndex++;
        if (wrongIndex >= wrongQuestions.length) {
            wrongIndex = 0;
            alert('本轮错题已复习完，将从第一题重新开始。');
        }
        startWrongPractice();
    }

    function markWrongMastered(qid) {
        const item = AppState.wrongBook.find(w => w.qid === qid);
        if (item) {
            item.mastered = true;
            item.lastTime = new Date().toISOString();
            window.StorageHelper.saveWrongBook();
        }
    }

    return {
        startQuickQuiz,
        startTopicQuiz
    };
})();
