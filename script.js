// 初始化数据
const defaultRecipes = [
    // 川菜
    '麻婆豆腐', '水煮鱼', '回锅肉', '宫保鸡丁', '鱼香肉丝', '辣子鸡', '四川火锅', '担担面', '宜宾燃面', '酸辣粉',
    // 湘菜
    '红烧肉', '剁椒鱼头', '辣椒炒肉', '小炒黄牛肉', '湘西土匪鸭', '长沙臭豆腐', '糖油粑粑', '永州血鸭',
    // 粤菜
    '白切鸡', '烧鹅', '叉烧', '清蒸鲈鱼', '豉汁排骨', '虾饺', '烧卖', '凤爪', '肠粉', '煲仔饭',
    // 淮扬菜
    '松鼠桂鱼', '狮子头', '软兜长鱼', '文思豆腐', '水晶肴肉', '扬州炒饭', '蟹粉小笼',
    // 其他家常菜
    '番茄炒蛋', '酸辣土豆丝', '青椒肉丝', '红烧肉', '糖醋排骨', '鱼香茄子', '蒜蓉西兰花', '可乐鸡翅', '清蒸鱼', '红烧鱼'
];

// 初始化菜谱，确保默认菜谱被加载
let recipes = JSON.parse(localStorage.getItem('recipes')) || [];
if (recipes.length === 0) {
    recipes = defaultRecipes;
    localStorage.setItem('recipes', JSON.stringify(recipes));
}

let lunchMenu = JSON.parse(localStorage.getItem('lunchMenu')) || [];
let dinnerMenu = JSON.parse(localStorage.getItem('dinnerMenu')) || [];

// DOM元素
const recipeInput = document.getElementById('recipe-input');
const addBtn = document.getElementById('add-btn');
const recipeUl = document.getElementById('recipe-ul');
const lunchUl = document.getElementById('lunch-ul');
const dinnerUl = document.getElementById('dinner-ul');
const randomBtns = document.querySelectorAll('.random-btn');
const dateInput = document.getElementById('date-input');
const saveMenuBtn = document.getElementById('save-menu-btn');
const historyList = document.getElementById('history-list');
const searchInput = document.getElementById('search-input');
const searchBtn = document.getElementById('search-btn');

// 渲染菜谱列表
function renderRecipes(filter = '') {
    recipeUl.innerHTML = '';
    const filteredRecipes = filter ? 
        recipes.filter(recipe => recipe.toLowerCase().includes(filter.toLowerCase())) : 
        recipes;
    
    filteredRecipes.forEach((recipe, index) => {
        // 找到原始索引
        const originalIndex = recipes.indexOf(recipe);
        const li = document.createElement('li');
        li.innerHTML = `
            <span>${recipe}</span>
            <div class="recipe-actions">
                <button class="add-lunch-btn" data-index="${originalIndex}">添加到中午</button>
                <button class="add-dinner-btn" data-index="${originalIndex}">添加到晚上</button>
                <button class="delete-btn" data-index="${originalIndex}">删除</button>
            </div>
        `;
        recipeUl.appendChild(li);
    });
    
    // 如果搜索结果为空且有搜索词，询问是否添加
    if (filter && filteredRecipes.length === 0) {
        if (confirm(`"${filter}" 不在菜谱库中，是否添加到菜谱库？`)) {
            recipes.push(filter);
            saveData();
            renderRecipes();
            searchInput.value = '';
        }
    }
}

// 渲染每日菜单
function renderMenus() {
    // 渲染中午菜单
    lunchUl.innerHTML = '';
    lunchMenu.forEach((recipe, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            ${recipe}
            <button class="remove-btn" data-meal="lunch" data-index="${index}">移除</button>
        `;
        lunchUl.appendChild(li);
    });
    
    // 渲染晚上菜单
    dinnerUl.innerHTML = '';
    dinnerMenu.forEach((recipe, index) => {
        const li = document.createElement('li');
        li.innerHTML = `
            ${recipe}
            <button class="remove-btn" data-meal="dinner" data-index="${index}">移除</button>
        `;
        dinnerUl.appendChild(li);
    });
}

// 保存数据到localStorage
function saveData() {
    localStorage.setItem('recipes', JSON.stringify(recipes));
    localStorage.setItem('lunchMenu', JSON.stringify(lunchMenu));
    localStorage.setItem('dinnerMenu', JSON.stringify(dinnerMenu));
}

// 添加菜谱
addBtn.addEventListener('click', () => {
    const recipe = recipeInput.value.trim();
    if (recipe) {
        recipes.push(recipe);
        recipeInput.value = '';
        renderRecipes();
        saveData();
    }
});

// 按Enter键添加菜谱
recipeInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        addBtn.click();
    }
});

// 菜谱操作事件
recipeUl.addEventListener('click', (e) => {
    if (e.target.classList.contains('delete-btn')) {
        const index = parseInt(e.target.dataset.index);
        recipes.splice(index, 1);
        renderRecipes();
        saveData();
    } else if (e.target.classList.contains('add-lunch-btn')) {
        const index = parseInt(e.target.dataset.index);
        const recipe = recipes[index];
        lunchMenu.push(recipe);
        renderMenus();
        saveData();
    } else if (e.target.classList.contains('add-dinner-btn')) {
        const index = parseInt(e.target.dataset.index);
        const recipe = recipes[index];
        dinnerMenu.push(recipe);
        renderMenus();
        saveData();
    }
});

// 随机选择菜谱
randomBtns.forEach(btn => {
    btn.addEventListener('click', () => {
        const meal = btn.dataset.meal;
        if (recipes.length === 0) {
            alert('请先添加菜谱');
            return;
        }
        
        // 随机选择一个菜谱
        const randomIndex = Math.floor(Math.random() * recipes.length);
        const selectedRecipe = recipes[randomIndex];
        
        // 添加到对应餐次菜单
        if (meal === 'lunch') {
            lunchMenu.push(selectedRecipe);
        } else {
            dinnerMenu.push(selectedRecipe);
        }
        
        renderMenus();
        saveData();
    });
});

// 移除菜单中的菜谱
function setupRemoveButtons() {
    document.addEventListener('click', (e) => {
        if (e.target.classList.contains('remove-btn')) {
            const meal = e.target.dataset.meal;
            const index = parseInt(e.target.dataset.index);
            
            if (meal === 'lunch') {
                lunchMenu.splice(index, 1);
            } else {
                dinnerMenu.splice(index, 1);
            }
            
            renderMenus();
            saveData();
        }
    });
}

// 初始化日期
function initDate() {
    const today = new Date();
    const year = today.getFullYear();
    const month = String(today.getMonth() + 1).padStart(2, '0');
    const day = String(today.getDate()).padStart(2, '0');
    dateInput.value = `${year}-${month}-${day}`;
}

// 保存菜单到历史记录
function saveMenu() {
    const date = dateInput.value;
    if (!date) {
        alert('请选择日期');
        return;
    }
    
    if (lunchMenu.length === 0 && dinnerMenu.length === 0) {
        alert('请先添加菜品');
        return;
    }
    
    const history = JSON.parse(localStorage.getItem('menuHistory')) || {};
    history[date] = {
        lunch: [...lunchMenu],
        dinner: [...dinnerMenu]
    };
    
    localStorage.setItem('menuHistory', JSON.stringify(history));
    alert('菜单已保存');
    renderHistory();
}

// 渲染历史记录
function renderHistory() {
    const history = JSON.parse(localStorage.getItem('menuHistory')) || {};
    historyList.innerHTML = '';
    
    // 按日期降序排序
    const dates = Object.keys(history).sort((a, b) => new Date(b) - new Date(a));
    
    dates.forEach(date => {
        const menu = history[date];
        const historyItem = document.createElement('div');
        historyItem.className = 'history-item';
        
        historyItem.innerHTML = `
            <div class="history-date">${date}</div>
            <div class="history-meals">
                <div class="history-meal">
                    <h4>中午</h4>
                    <ul>
                        ${menu.lunch.length > 0 ? menu.lunch.map(item => `<li>${item}</li>`).join('') : '<li>无</li>'}
                    </ul>
                </div>
                <div class="history-meal">
                    <h4>晚上</h4>
                    <ul>
                        ${menu.dinner.length > 0 ? menu.dinner.map(item => `<li>${item}</li>`).join('') : '<li>无</li>'}
                    </ul>
                </div>
            </div>
        `;
        
        historyList.appendChild(historyItem);
    });
}

// 搜索按钮点击事件
searchBtn.addEventListener('click', () => {
    const searchTerm = searchInput.value.trim();
    renderRecipes(searchTerm);
});

// 按Enter键搜索
searchInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        searchBtn.click();
    }
});

// 初始化
function init() {
    renderRecipes();
    renderMenus();
    setupRemoveButtons();
    initDate();
    renderHistory();
}

// 保存菜单按钮点击事件
saveMenuBtn.addEventListener('click', saveMenu);

// 启动应用
init();