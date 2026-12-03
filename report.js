// report.js

window.Report = (function () {

    function refresh() {
        update();
    }

    function update() {
        const log = AppState.practiceLog || [];
        const questions = AppState.questions || [];
        const qMap = {};
        questions.forEach(q => { qMap[q.id] = q; });

        const total = log.length;
        const correctCount = log.filter(r => r.correct).length;
        const accuracy = total ? Math.round((correctCount / total) * 100) : 0;

        document.getElementById('stat-total-questions').textContent = total;
        document.getElementById('stat-total-correct').textContent = correctCount;
        document.getElementById('stat-total-accuracy').textContent = total ? `${accuracy}%` : '--';

        const moduleStats = {};
        log.forEach(r => {
            const q = qMap[r.qid];
            if (!q) return;
            const m = q.module || '未分类';
            if (!moduleStats[m]) {
                moduleStats[m] = { total: 0, correct: 0 };
            }
            moduleStats[m].total += 1;
            if (r.correct) moduleStats[m].correct += 1;
        });

        const tbody = document.querySelector('#stat-by-module tbody');
        tbody.innerHTML = '';
        Object.keys(moduleStats).forEach(m => {
            const s = moduleStats[m];
            const acc = s.total ? Math.round((s.correct / s.total) * 100) : 0;
            const tr = document.createElement('tr');
            tr.innerHTML = `
                <td>${m}</td>
                <td>${s.total}</td>
                <td>${s.correct}</td>
                <td>${s.total ? acc + '%' : '--'}</td>
            `;
            tbody.appendChild(tr);
        });
    }

    return {
        refresh,
        update
    };
})();
