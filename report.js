// report.js
window.Report = (function () {
    function refresh() { update(); updateTopicStats(); }
    function update() {
        const log = AppState.practiceLog || [];
        const questions = AppState.questions || [];
        const qMap = {};
        questions.forEach(q => { qMap[q.id] = q; });
        const total = log.length;
        const correctCount = log.filter(r => r.correct).length;
        const accuracy = total ? Math.round(correctCount / total * 100) : 0;
        document.getElementById('stat-total-questions').textContent = total;
        document.getElementById('stat-total-correct').textContent = correctCount;
        document.getElementById('stat-total-accuracy').textContent = total ? `${accuracy}%` : '--';
        const moduleStats = {};
        log.forEach(r => {
            const q = qMap[r.qid]; if (!q) return;
            const m = q.module || '未分类';
            if (!moduleStats[m]) moduleStats[m] = {total:0,correct:0};
            moduleStats[m].total++;
            if (r.correct) moduleStats[m].correct++;
        });
        const tbody = document.querySelector('#stat-by-module tbody');
        tbody.innerHTML = '';
        Object.keys(moduleStats).forEach(m => {
            const s = moduleStats[m], acc = Math.round(s.correct/s.total*100);
            const tr = document.createElement('tr');
            [m,s.total,s.correct,`${acc}%`].forEach(value=>{
                const td=document.createElement('td');td.textContent=value;tr.appendChild(td);
            });
            tbody.appendChild(tr);
        });
        updateTopicStats();
    }
    async function updateTopicStats() {
        const tbody=document.querySelector('#stat-by-topic tbody');
        if(!tbody)return;
        try {
            const [treeRes,bankRes]=await Promise.all([fetch('topic-tree.json'),fetch('questions.json')]);
            const tree=await treeRes.json(),bank=await bankRes.json();
            let log=AppState.practiceLog||[];
            try{log=JSON.parse(localStorage.getItem('math_practice_log')||'[]');}catch(_){}
            const qMap={};bank.forEach(q=>qMap[q.id]=q);
            const stats={};
            log.forEach(r=>{
                const q=qMap[r.qid];if(!q||!q.knowledgePointId)return;
                const id=q.knowledgePointId;
                if(!stats[id])stats[id]={total:0,correct:0};
                stats[id].total++;if(r.correct)stats[id].correct++;
            });
            tbody.innerHTML='';
            tree.forEach(group=>{
                (group.children||[]).forEach((name,index)=>{
                    const id=`${group.id}-${String(index+1).padStart(2,'0')}`;
                    const s=stats[id]||{total:0,correct:0};
                    const acc=s.total?Math.round(s.correct/s.total*100):null;
                    const status=!s.total?'未练习':s.total>=5&&acc>=80?'初步掌握':acc>=60?'需要巩固':'重点复习';
                    const tr=document.createElement('tr');
                    [ `${group.name} · ${name}`, s.total, acc===null?'—':`${acc}%`, status ].forEach(v=>{
                        const td=document.createElement('td');td.textContent=v;tr.appendChild(td);
                    });
                    tbody.appendChild(tr);
                });
            });
        }catch(e){
            tbody.innerHTML='<tr><td colspan="4">无法读取知识点目录或答题记录。</td></tr>';
        }
    }
    return {refresh,update,updateTopicStats};
})();