// app.js

// 简易全局状态
window.AppState = {
    examDate: null,       // 高考日期
    questions: [],        // 题库（由 quiz.js 加载）
    practiceLog: [],      // 做题记录（localStorage 读写）
    wrongBook: []         // 错题本（localStorage 读写）
};

// 本地存储 key
const LS_KEYS = {
    EXAM_DATE: 'math_exam_date',
    PRACTICE_LOG: 'math_practice_log',
    WRONG_BOOK: 'math_wrong_book'
};

// 页面初始化
document.addEventListener('DOMContentLoaded', () => {
    initNav();
    initExamDate();
    loadLocalData();
});

// 顶部导航切换
function initNav() {
    const navButtons = document.querySelectorAll('.nav-btn');
    navButtons.forEach(btn => {
        btn.addEventListener('click', () => {
            const page = btn.dataset.page;
            switchPage(page);
            navButtons.forEach(b => b.classList.remove('active'));
            btn.classList.add('active');
        });
    });
    // 默认首页按钮高亮
    if (navButtons[0]) navButtons[0].classList.add('active');

    // 首页“快速开始”按钮
    const quickBtn = document.getElementById('start-quick-quiz');
    if (quickBtn) {
        quickBtn.addEventListener('click', () => {
            switchPage('quiz');
            if (window.Quiz && typeof window.Quiz.startQuickQuiz === 'function') {
                window.Quiz.startQuickQuiz();
            }
        });
    }
}

function switchPage(pageName) {
    const pages = document.querySelectorAll('.page');
    pages.forEach(p => p.classList.remove('active'));
    const target = document.getElementById(`page-${pageName}`);
    if (target) target.classList.add('active');

    // 切换到报告页面时刷新统计数据
    if (pageName === 'report' && window.Report && typeof window.Report.refresh === 'function') {
        window.Report.refresh();
    }
}

// Explicitly expose navigation for daily-plan and quiz entry buttons.
window.switchPage = switchPage;

// 初始化高考日期和倒计时
function initExamDate() {
    const examDateInput = document.getElementById('exam-date');
    const saveBtn = document.getElementById('save-exam-date');
    const countdownSpan = document.getElementById('countdown');

    const storedDate = localStorage.getItem(LS_KEYS.EXAM_DATE) || '2027-06-07';
    if (storedDate) {
        AppState.examDate = storedDate;
        if (examDateInput) examDateInput.value = storedDate;
        if (countdownSpan) updateCountdown(storedDate, countdownSpan);
    }

    if (saveBtn) {
        saveBtn.addEventListener('click', () => {
            const val = examDateInput.value;
            if (!val) {
                alert('请先选择高考日期');
                return;
            }
            AppState.examDate = val;
            localStorage.setItem(LS_KEYS.EXAM_DATE, val);
            updateCountdown(val, countdownSpan);
            alert('高考日期已保存');
        });
    }
}

function updateCountdown(dateStr, element) {
    const today = new Date();
    const examDate = new Date(dateStr);
    const diff = examDate.getTime() - today.getTime();
    const days = Math.ceil(diff / (1000 * 60 * 60 * 24));
    if (element) {
        element.textContent = days >= 0 ? days : 0;
    }
}

// 读取本地做题记录和错题本
function loadLocalData() {
    try {
        const logStr = localStorage.getItem(LS_KEYS.PRACTICE_LOG);
        const wrongStr = localStorage.getItem(LS_KEYS.WRONG_BOOK);
        AppState.practiceLog = logStr ? JSON.parse(logStr) : [];
        AppState.wrongBook = wrongStr ? JSON.parse(wrongStr) : [];
    } catch (e) {
        console.error('读取本地数据出错', e);
        AppState.practiceLog = [];
        AppState.wrongBook = [];
    }
}

// 保存本地数据的工具函数
window.StorageHelper = {
    savePracticeLog() {
        localStorage.setItem(LS_KEYS.PRACTICE_LOG, JSON.stringify(AppState.practiceLog));
    },
    saveWrongBook() {
        localStorage.setItem(LS_KEYS.WRONG_BOOK, JSON.stringify(AppState.wrongBook));
    }
};
