// scripts.js - 完整版（包含登录、需求发布、任务、积分、兑换所有必要函数）

// ====================== 数据存储相关函数 ======================

// 获取未接受的需求（公共池）
function getDemands() {
    return JSON.parse(localStorage.getItem('demands')) || [];
}

// 保存未接受的需求
function saveDemand(demand) {
    let demands = getDemands();
    demands.push(demand);
    localStorage.setItem('demands', JSON.stringify(demands));
}

// 获取已接受的任务（新增）
function getAcceptedTasks() {
    return JSON.parse(localStorage.getItem('acceptedTasks')) || [];
}

// 保存已接受的任务
function saveAcceptedTask(task) {
    let accepted = getAcceptedTasks();
    accepted.push(task);
    localStorage.setItem('acceptedTasks', JSON.stringify(accepted));
}

// 志愿者接受任务（从公共池移到个人已接受列表）
function acceptTask(index) {
    let demands = getDemands();
    if (index < 0 || index >= demands.length) return;

    const currentUser = localStorage.getItem("currentUser") || "匿名志愿者";
    const task = demands.splice(index, 1)[0]; // 从公共池移除

    // 添加接受信息
    task.acceptedBy = currentUser;
    task.acceptedAt = new Date().toLocaleString();

    saveAcceptedTask(task);           // 保存到已接受列表
    localStorage.setItem('demands', JSON.stringify(demands)); // 更新公共池

    alert(`任务已接受：${task.type} - ${task.desc}\n您可以到“我的任务”完成它。`);
    loadAvailableTasks();  // 刷新可用任务列表
    loadMyAcceptedTasks(); // 刷新我的任务列表（如果在同一页面）
}

// 完成已接受的任务（发放积分）
function completeAcceptedTask(index) {
    let accepted = getAcceptedTasks();
    if (index < 0 || index >= accepted.length) return;

    const task = accepted.splice(index, 1)[0];

    // 发放积分
    let points = parseInt(localStorage.getItem('points')) || 0;
    points += 10;
    localStorage.setItem('points', points);

    localStorage.setItem('acceptedTasks', JSON.stringify(accepted));

    alert(`任务已完成：${task.type} - ${task.desc}\n获得10积分！`);
    showPoints();               // 刷新积分显示
    loadMyAcceptedTasks();      // 刷新我的任务列表
}

// 加载“可用任务”列表（未接受的）
function loadAvailableTasks() {
    let demands = getDemands();
    let list = document.getElementById('availableTasks');
    if (list) {
        list.innerHTML = '';
        demands.forEach((demand, index) => {
            let item = document.createElement('div');
            item.className = 'task-item';
            item.innerHTML = `<strong>${demand.type}</strong>: ${demand.desc}`;
            let btn = document.createElement('button');
            btn.className = 'btn';
            btn.innerText = '接受任务';
            btn.onclick = () => acceptTask(index);
            item.appendChild(btn);
            list.appendChild(item);
        });
        if (demands.length === 0) {
            list.innerHTML = '<p>暂无可用任务。</p>';
        }
    }
}

// 加载“我的已接受任务”列表
function loadMyAcceptedTasks() {
    let accepted = getAcceptedTasks();
    let list = document.getElementById('myAcceptedTasks');
    const currentUser = localStorage.getItem("currentUser");

    if (list) {
        list.innerHTML = '';
        let myTasks = accepted.filter(t => t.acceptedBy === currentUser);

        myTasks.forEach((task, index) => {
            let item = document.createElement('div');
            item.className = 'task-item';
            item.innerHTML = `
                <strong>${task.type}</strong>: ${task.desc}<br>
                <small>接受时间: ${task.acceptedAt}</small>
            `;
            let btn = document.createElement('button');
            btn.className = 'btn';
            btn.style.background = '#4caf50';
            btn.innerText = '完成任务';
            btn.onclick = () => completeAcceptedTask(
                accepted.findIndex(t => t.acceptedBy === currentUser && t.type === task.type && t.desc === task.desc)
            );
            item.appendChild(btn);
            list.appendChild(item);
        });

        if (myTasks.length === 0) {
            list.innerHTML = '<p>您还没有接受任何任务。</p>';
        }
    }
}

// ====================== 积分相关函数 ======================

function showPoints() {
    let points = parseInt(localStorage.getItem('points')) || 0;
    let pointsElement = document.getElementById('points');
    if (pointsElement) {
        pointsElement.innerText = `当前积分: ${points}`;
    }
}

function tryExchange(cost, itemName) {
    let points = parseInt(localStorage.getItem('points')) || 0;

    if (points >= cost) {
        points -= cost;
        localStorage.setItem('points', points);
        alert(`兑换成功！您获得了【${itemName}】，剩余积分：${points}`);
        showPoints();  // 刷新显示
    } else {
        alert(`积分不足！需要 ${cost} 积分，您当前只有 ${points} 积分。`);
    }
}

// ====================== 志愿者任务相关 ======================

function completeTask(index) {
    let demands = getDemands();
    let completedDemand = demands.splice(index, 1)[0];
    localStorage.setItem('demands', JSON.stringify(demands));

    let points = parseInt(localStorage.getItem('points')) || 0;
    points += 10;
    localStorage.setItem('points', points);

    alert(`任务完成：${completedDemand.type} - ${completedDemand.desc}！获得10积分。`);
    loadTasks();
    showPoints();
}

function loadTasks() {
    let demands = getDemands();
    let list = document.getElementById('tasks');
    if (list) {
        list.innerHTML = '';
        demands.forEach((demand, index) => {
            let item = document.createElement('div');
            item.className = 'task-item';
            item.innerHTML = `<strong>${demand.type}</strong>: ${demand.desc}`;
            let btn = document.createElement('button');
            btn.className = 'btn';
            btn.innerText = '接受并完成';
            btn.onclick = () => completeTask(index);
            item.appendChild(btn);
            list.appendChild(item);
        });
        if (demands.length === 0) {
            list.innerHTML = '<p>暂无可用任务。</p>';
        }
    }
}

// ====================== 老人提交需求 ======================

function submitDemand() {
    let type = document.getElementById('serviceType').value;
    let desc = document.getElementById('desc').value;
    
    if (type && desc) {
        saveDemand({ type, desc });
        alert('需求已发布！志愿者将很快匹配。');
        document.getElementById('desc').value = ''; // 清空描述框
    } else {
        alert('请填写服务类型和描述！');
    }
}

// ====================== 登录相关（保持不变） ======================

const USERS = {
    elderly: [{ username: "user1", password: "123" }],
    volunteer: [{ username: "vol1", password: "456" }],
    admin: [{ username: "admin", password: "999" }]
};

function login() {
    const username = document.getElementById("username")?.value.trim();
    const password = document.getElementById("password")?.value.trim();
    const role = document.getElementById("role")?.value;

    const errorMsg = document.getElementById("errorMsg");

    if (!username || !password || !role) {
        errorMsg.textContent = "请填写用户名、密码并选择身份";
        return;
    }

    const validUsers = USERS[role] || [];
    const user = validUsers.find(u => u.username === username && u.password === password);

    if (user) {
        localStorage.setItem("isLoggedIn", "true");
        localStorage.setItem("currentUser", username);
        localStorage.setItem("currentRole", role);

        if (role === "elderly") window.location.href = "elderly.html";
        else if (role === "volunteer") window.location.href = "volunteer.html";
        else if (role === "admin") window.location.href = "admin.html";
    } else {
        errorMsg.textContent = "用户名、密码或身份错误";
    }
}

function checkLogin() {
    const isLoggedIn = localStorage.getItem("isLoggedIn") === "true";
    if (!isLoggedIn) {
        window.location.href = "index.html"; // 或 "login.html"，看你怎么命名
        return false;
    }
    return true;
}

function logout() {
    localStorage.removeItem("isLoggedIn");
    localStorage.removeItem("currentUser");
    localStorage.removeItem("currentRole");
    window.location.href = "login.html"; // 返回宣传首页
}

// 页面加载时检查（除了首页和登录页）
if (!window.location.pathname.includes("index.html") && 
    !window.location.pathname.includes("login.html")) {
    window.addEventListener("load", () => {
        if (checkLogin()) {
            if (document.getElementById("tasks")) loadTasks();
            showPoints();
        }
    });
}