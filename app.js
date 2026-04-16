document.addEventListener('DOMContentLoaded', () => {
    const year = 2026;
    const holidays2026 = {
        '01-01': '신정',
        '02-16': '설날 연휴',
        '02-17': '설날',
        '02-18': '설날 연휴',
        '03-01': '삼일절',
        '03-02': '대체공휴일',
        '05-05': '어린이날',
        '05-24': '부처님오신날',
        '05-25': '대체공휴일',
        '06-03': '지방선거',
        '06-06': '현충일',
        '08-15': '광복절',
        '08-17': '대체공휴일',
        '09-24': '추석 연휴',
        '09-25': '추석',
        '09-26': '추석 연휴',
        '09-28': '대체공휴일',
        '10-03': '개천절',
        '10-05': '대체공휴일',
        '10-09': '한글날',
        '12-25': '기독탄신일'
    };

    const monthNames = ["1월", "2월", "3월", "4월", "5월", "6월", "7월", "8월", "9월", "10월", "11월", "12월"];
    
    // Default Data
    let defaultTasks = [
        { id: 1, title: '웹 개발/유지/보수', start: '2026-02-08', end: '2026-08-28', status: '진행중' },
        { id: 2, title: '앱 Proto Type 제작', start: '2026-04-04', end: '2026-04-30', status: '진행중' },
        { id: 3, title: '서버 인프라 구축', start: '2026-04-10', end: '2026-04-30', status: '진행중' },
        { id: 4, title: '보고자료 작성', start: '2026-04-29', end: '2026-05-20', status: '대기' }
    ];

    let tasks = JSON.parse(localStorage.getItem('gantt_tasks')) || defaultTasks;
    let foldedMonths = new Set(JSON.parse(localStorage.getItem('gantt_folded')) || []);
    let todaySetting = localStorage.getItem('gantt_today') || '2026-04-16';
    let customSetting = localStorage.getItem('gantt_custom') || '2026-04-30';

    // Elements
    const tableHead = document.getElementById('gantt-head');
    const tableBody = document.getElementById('gantt-body');
    const todayInput = document.getElementById('today-setting');
    const customInput = document.getElementById('custom-setting');
    const importFile = document.getElementById('import-file');

    // Init inputs
    todayInput.value = todaySetting;
    customInput.value = customSetting;

    // Generators
    const generateDates = () => {
        let dates = [];
        let cur = new Date(year, 0, 1);
        while (cur.getFullYear() === year) {
            let mm = String(cur.getMonth() + 1).padStart(2, '0');
            let dd = String(cur.getDate()).padStart(2, '0');
            let yyyy_mm_dd = `${year}-${mm}-${dd}`;
            let key = `${mm}-${dd}`;
            
            dates.push({
                dateStr: yyyy_mm_dd,
                monthKey: `${year}-${mm}`,
                monthIndex: cur.getMonth(),
                dayNum: cur.getDate(),
                dayOfWeek: cur.getDay(),
                isWeekend: (cur.getDay() === 0 || cur.getDay() === 6),
                isHoliday: !!holidays2026[key],
                holidayName: holidays2026[key] || ''
            });
            cur.setDate(cur.getDate() + 1);
        }
        return dates;
    };

    const allDates = generateDates();
    
    // Group by month
    const datesByMonth = [];
    let currentMonthObj = null;
    allDates.forEach(d => {
        if (!currentMonthObj || currentMonthObj.monthIndex !== d.monthIndex) {
            currentMonthObj = {
                monthIndex: d.monthIndex,
                monthKey: d.monthKey,
                days: []
            };
            datesByMonth.push(currentMonthObj);
        }
        currentMonthObj.days.push(d);
    });

    // Save state
    const saveState = () => {
        localStorage.setItem('gantt_tasks', JSON.stringify(tasks));
        localStorage.setItem('gantt_folded', JSON.stringify(Array.from(foldedMonths)));
        localStorage.setItem('gantt_today', todaySetting);
        localStorage.setItem('gantt_custom', customSetting);
    };

    const getColumnClasses = (d) => {
        let classes = [];
        if (d.isHoliday) classes.push('holiday');
        if (d.isWeekend && !d.isHoliday) classes.push('weekend');
        if (d.dateStr === todaySetting) classes.push('col-today');
        if (d.dateStr === customSetting) classes.push('col-custom');
        return classes.join(' ');
    };

    // Render Logic
    const renderTable = () => {
        renderHeader();
        renderBody();
    };

    const renderHeader = () => {
        // Row 1: Tasks headers + Months 
        let tr1 = document.createElement('tr');
        tr1.innerHTML = `
            <th rowspan="2" class="th-task stick-header">수행 업무</th>
            <th rowspan="2" class="th-start stick-header">시작</th>
            <th rowspan="2" class="th-end stick-header">완료</th>
            <th rowspan="2" class="th-status stick-header">상태</th>
            <th rowspan="2" class="th-actions stick-header">관리</th>
        `;

        // Row 2: Days
        let tr2 = document.createElement('tr');

        datesByMonth.forEach(m => {
            const isFolded = foldedMonths.has(m.monthKey);
            
            // Month Header
            let thMonth = document.createElement('th');
            thMonth.className = 'month-cell';
            thMonth.colSpan = isFolded ? 0 : m.days.length; // 0 if folded
            
            let btnClass = isFolded ? 'col-hidden' : '';
            if(isFolded) thMonth.style.width = '40px'; 
            
            thMonth.innerHTML = `
                <div class="month-header-wrapper">
                    <span class="${btnClass}">${monthNames[m.monthIndex]}</span>
                    <button class="fold-btn" data-month="${m.monthKey}">${isFolded ? '+' : '-'}</button>
                </div>
            `;
            tr1.appendChild(thMonth);

            // Day Headers
            m.days.forEach(d => {
                let thDay = document.createElement('th');
                thDay.className = `day-header ${getColumnClasses(d)} ${isFolded ? 'col-hidden' : ''}`;
                thDay.title = `${d.dateStr} ${d.holidayName}`;
                thDay.innerText = d.dayNum;
                tr2.appendChild(thDay);
            });
        });

        tableHead.innerHTML = '';
        tableHead.appendChild(tr1);
        tableHead.appendChild(tr2);

        // Bind fold events
        tableHead.querySelectorAll('.fold-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const mk = e.target.getAttribute('data-month');
                if (foldedMonths.has(mk)) foldedMonths.delete(mk);
                else foldedMonths.add(mk);
                saveState();
                renderTable();
            });
        });
    };

    const renderBody = () => {
        tableBody.innerHTML = '';
        tasks.forEach((task, index) => {
            let tr = document.createElement('tr');
            if (task.status === '완료') tr.classList.add('status-done');

            // Find active working days for this task
            let tStart = new Date(task.start);
            let tEnd = new Date(task.end);
            tEnd.setHours(23, 59, 59, 999); // include entire end day

            let activeDayStrs = [];
            allDates.forEach(d => {
                let dDate = new Date(d.dateStr);
                if (dDate >= tStart && dDate <= tEnd) {
                    if (!d.isWeekend && !d.isHoliday) {
                        activeDayStrs.push(d.dateStr);
                    }
                }
            });

            // Sticky Columns (Inputs inside)
            const actionsHTML = `<button class="btn-del" data-index="${index}">삭제</button>`;
            
            const stickyHtml = `
                <td class="td-sticky td-task"><input type="text" data-field="title" data-index="${index}" value="${task.title}"></td>
                <td class="td-sticky td-start"><input type="date" data-field="start" data-index="${index}" value="${task.start}"></td>
                <td class="td-sticky td-end"><input type="date" data-field="end" data-index="${index}" value="${task.end}"></td>
                <td class="td-sticky td-status">
                    <select data-field="status" data-index="${index}">
                        <option value="대기" ${task.status === '대기' ? 'selected' : ''}>대기</option>
                        <option value="진행중" ${task.status === '진행중' ? 'selected' : ''}>진행중</option>
                        <option value="완료" ${task.status === '완료' ? 'selected' : ''}>완료</option>
                    </select>
                </td>
                <td class="td-sticky td-actions">${actionsHTML}</td>
            `;
            tr.innerHTML = stickyHtml;

            // Day Cells
            allDates.forEach(d => {
                let td = document.createElement('td');
                const isFolded = foldedMonths.has(d.monthKey);
                
                let classes = ['day-cell', getColumnClasses(d)];
                if (isFolded) classes.push('col-hidden');

                if (activeDayStrs.includes(d.dateStr)) {
                    classes.push('active-day');
                    if (d.dateStr === activeDayStrs[0]) classes.push('active-start');
                    if (d.dateStr === activeDayStrs[activeDayStrs.length - 1]) classes.push('active-end');
                }

                td.className = classes.join(' ');
                tr.appendChild(td);
            });

            tableBody.appendChild(tr);
        });

        bindInputEvents();
    };

    // Events
    const bindInputEvents = () => {
        tableBody.querySelectorAll('input, select').forEach(el => {
            el.addEventListener('change', (e) => {
                const idx = e.target.getAttribute('data-index');
                const field = e.target.getAttribute('data-field');
                tasks[idx][field] = e.target.value;
                saveState();
                renderBody(); // Re-render body to show new Gantt bars instantly
            });
        });

        tableBody.querySelectorAll('.btn-del').forEach(btn => {
            btn.addEventListener('click', (e) => {
                if (confirm('이 업무를 삭제하시겠습니까?')) {
                    const idx = e.target.getAttribute('data-index');
                    tasks.splice(idx, 1);
                    saveState();
                    renderBody();
                }
            });
        });
    };

    document.getElementById('add-task-btn').addEventListener('click', () => {
        let newStart = todaySetting;
        let newEnd = new Date(new Date(todaySetting).getTime() + 7 * 24 * 60 * 60 * 1000).toISOString().split('T')[0];
        
        tasks.push({
            id: Date.now(),
            title: '새로운 업무',
            start: newStart,
            end: newEnd,
            status: '대기'
        });
        saveState();
        renderBody();
        // scroll to bottom
        setTimeout(() => {
            const container = document.getElementById('gantt-container');
            container.scrollTop = container.scrollHeight;
        }, 50);
    });

    todayInput.addEventListener('change', (e) => {
        todaySetting = e.target.value;
        saveState();
        renderTable();
    });

    customInput.addEventListener('change', (e) => {
        customSetting = e.target.value;
        saveState();
        renderTable();
    });

    // JSON Export
    document.getElementById('export-btn').addEventListener('click', () => {
        const dataStr = "data:text/json;charset=utf-8," + encodeURIComponent(JSON.stringify(tasks, null, 2));
        const downloadAnchorNode = document.createElement('a');
        downloadAnchorNode.setAttribute("href", dataStr);
        downloadAnchorNode.setAttribute("download", "tasks_backup.json");
        document.body.appendChild(downloadAnchorNode);
        downloadAnchorNode.click();
        downloadAnchorNode.remove();
    });

    // JSON Import
    document.getElementById('import-btn').addEventListener('click', () => {
        importFile.click();
    });

    importFile.addEventListener('change', (e) => {
        const file = e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = (e) => {
            try {
                const parsed = JSON.parse(e.target.result);
                if (Array.isArray(parsed)) {
                    tasks = parsed;
                    saveState();
                    renderTable();
                    alert('데이터를 성공적으로 불러왔습니다!');
                } else {
                    alert('유효하지 않은 JSON 형태입니다.');
                }
            } catch (err) {
                alert('파일 읽기 오류: ' + err.message);
            }
        };
        reader.readAsText(file);
        // Reset file input
        importFile.value = '';
    });

    // Initialize layout
    renderTable();
    
    // Auto scroll to today on load
    setTimeout(() => {
        const todayCell = document.querySelector('.col-today:not(.col-hidden)');
        if (todayCell) {
            const container = document.getElementById('gantt-container');
            // center it relatively
            container.scrollLeft = todayCell.offsetLeft - document.querySelector('.th-task').parentElement.offsetWidth - 200;
        }
    }, 100);
});
