document.addEventListener('DOMContentLoaded', function() {
    const form = document.getElementById('registrationForm');
    const submitBtn = form.querySelector('.submit-btn');
    
    // 表單驗證規則
    const validators = {
        companyName: {
            required: true,
            minLength: 2,
            message: '請輸入單位名稱 / Please enter company name'
        },
        jobTitle: {
            required: true,
            minLength: 2,
            message: '請輸入職稱 / Please enter job title'
        },
        participants: {
            required: true,
            pattern: /^[1-9]\d*$/,
            message: '參加人數必須是正整數 / Number of participants must be a positive integer'
        },
        email: {
            required: true,
            pattern: /^[^\s@]+@[^\s@]+\.[^\s@]+$/,
            message: '請輸入有效的電子信箱 / Please enter a valid email address'
        },
        phone: {
            required: true,
            pattern: /^[\d\s\-\+\(\)]+$/,
            minLength: 8,
            message: '請輸入有效的電話號碼 / Please enter a valid phone number'
        },
        agreement: {
            required: true,
            message: '請同意參加條款 / Please agree to the terms'
        }
    };

    // 創建錯誤訊息元素
    function createErrorElement(message) {
        const errorDiv = document.createElement('div');
        errorDiv.className = 'error-message';
        errorDiv.style.color = '#e74c3c';
        errorDiv.style.fontSize = '0.85rem';
        errorDiv.style.marginTop = '5px';
        errorDiv.style.display = 'flex';
        errorDiv.style.alignItems = 'center';
        errorDiv.style.gap = '5px';
        errorDiv.innerHTML = `<span>⚠️</span>${message}`;
        return errorDiv;
    }

    // 清除錯誤訊息
    function clearError(field) {
        const existingError = field.parentElement.querySelector('.error-message');
        if (existingError) {
            existingError.remove();
        }
        field.style.borderColor = '#e1e5e9';
    }

    // 顯示錯誤訊息
    function showError(field, message) {
        clearError(field);
        const errorElement = createErrorElement(message);
        field.parentElement.appendChild(errorElement);
        field.style.borderColor = '#e74c3c';
        field.style.boxShadow = '0 0 0 3px rgba(231, 76, 60, 0.1)';
    }

    // 驗證單個欄位
    function validateField(field) {
        const fieldName = field.name;
        const validator = validators[fieldName];
        
        if (!validator) return true;

        const value = field.value.trim();
        
        // 檢查必填欄位
        if (validator.required) {
            if (field.type === 'checkbox') {
                if (!field.checked) {
                    showError(field, validator.message);
                    return false;
                }
            } else if (!value) {
                showError(field, validator.message);
                return false;
            }
        }

        // 檢查最小長度
        if (validator.minLength && value.length < validator.minLength) {
            showError(field, validator.message);
            return false;
        }

        // 檢查格式
        if (validator.pattern && !validator.pattern.test(value)) {
            showError(field, validator.message);
            return false;
        }

        clearError(field);
        field.style.borderColor = '#27ae60';
        field.style.boxShadow = '0 0 0 3px rgba(39, 174, 96, 0.1)';
        return true;
    }

    // 為每個需要驗證的欄位添加事件監聽器
    Object.keys(validators).forEach(fieldName => {
        const field = form.querySelector(`[name="${fieldName}"]`);
        if (field) {
            field.addEventListener('blur', () => validateField(field));
            field.addEventListener('input', () => {
                if (field.style.borderColor === 'rgb(231, 76, 60)') {
                    validateField(field);
                }
            });
        }
    });

    // 媒合排序選項不重複邏輯
    const rankingSelects = form.querySelectorAll('.ranking-select');
    
    function updateRankingOptions() {
        const selectedValues = [];
        rankingSelects.forEach(select => {
            if (select.value) {
                selectedValues.push(select.value);
            }
        });
        
        rankingSelects.forEach(currentSelect => {
            const currentValue = currentSelect.value;
            const options = currentSelect.querySelectorAll('option');
            
            options.forEach(option => {
                if (option.value === '') return; // 保留空選項
                
                const isSelected = selectedValues.includes(option.value);
                const isCurrentSelection = option.value === currentValue;
                
                option.disabled = isSelected && !isCurrentSelection;
                option.style.color = option.disabled ? '#ccc' : '';
            });
        });
    }
    
    rankingSelects.forEach(select => {
        select.addEventListener('change', updateRankingOptions);
    });
    
    // 初始化選項狀態
    updateRankingOptions();

    // 表單提交處理
    form.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // 驗證所有必填欄位
        let isValid = true;
        const requiredFields = form.querySelectorAll('input[required], select[required]');
        
        requiredFields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        // 特別檢查同意條款
        const agreementField = form.querySelector('#agreement');
        if (!validateField(agreementField)) {
            isValid = false;
        }
        
        // 檢查至少選擇一個媒合志願
        const hasRankingSelection = Array.from(rankingSelects).some(select => select.value);
        if (!hasRankingSelection) {
            const rankingGroup = form.querySelector('.ranking-group');
            const existingError = rankingGroup.parentElement.querySelector('.error-message');
            if (!existingError) {
                const errorElement = createErrorElement('請至少選擇一個媒合志願 / Please select at least one meetup preference');
                rankingGroup.parentElement.appendChild(errorElement);
            }
            isValid = false;
        } else {
            // 清除媒合志願的錯誤訊息
            const rankingGroup = form.querySelector('.ranking-group');
            const existingError = rankingGroup.parentElement.querySelector('.error-message');
            if (existingError) {
                existingError.remove();
            }
        }

        if (!isValid) {
            // 滾動到第一個錯誤欄位
            const firstError = form.querySelector('.error-message');
            if (firstError) {
                firstError.scrollIntoView({ 
                    behavior: 'smooth', 
                    block: 'center' 
                });
            }
            return;
        }

        // 收集表單資料
        const formData = new FormData(form);
        const data = {};
        
        // 處理一般欄位
        for (let [key, value] of formData.entries()) {
            data[key] = value;
        }
        
        // 收集媒合排序資料
        const rankings = [];
        rankingSelects.forEach((select, index) => {
            if (select.value) {
                rankings.push({
                    rank: index + 1,
                    companyId: select.value
                });
            }
        });
        data.meetupRankings = rankings;

        // 顯示載入狀態
        submitBtn.disabled = true;
        submitBtn.innerHTML = `
            <span>提交中... / Submitting...</span>
            <div class="loading-spinner">⟳</div>
        `;
        
        // 添加載入動畫樣式
        const style = document.createElement('style');
        style.textContent = `
            .loading-spinner {
                animation: spin 1s linear infinite;
            }
            @keyframes spin {
                from { transform: rotate(0deg); }
                to { transform: rotate(360deg); }
            }
        `;
        document.head.appendChild(style);

        // 模擬提交過程
        setTimeout(() => {
            // 這裡可以發送到實際的後端API
            console.log('表單資料:', data);
            
            // 顯示成功訊息
            showSuccessMessage();
            
            // 重置表單
            form.reset();
            
            // 恢復按鈕狀態
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <span>報名參加 / Register Now</span>
                <div class="btn-decoration">🎵</div>
            `;
            
            // 清除所有錯誤訊息和樣式
            const errorMessages = form.querySelectorAll('.error-message');
            errorMessages.forEach(error => error.remove());
            
            const allInputs = form.querySelectorAll('input, select, textarea');
            allInputs.forEach(input => {
                input.style.borderColor = '#e1e5e9';
                input.style.boxShadow = '';
            });
            
        }, 2000);
    });

    // 顯示成功訊息
    function showSuccessMessage() {
        const successDiv = document.createElement('div');
        successDiv.className = 'success-message';
        successDiv.style.cssText = `
            position: fixed;
            top: 50%;
            left: 50%;
            transform: translate(-50%, -50%);
            background: linear-gradient(135deg, #27ae60, #2ecc71);
            color: white;
            padding: 30px 40px;
            border-radius: 20px;
            box-shadow: 0 20px 40px rgba(0, 0, 0, 0.3);
            text-align: center;
            z-index: 1000;
            font-size: 1.1rem;
            font-weight: 600;
            backdrop-filter: blur(10px);
            border: 2px solid rgba(255, 255, 255, 0.2);
        `;
        
        successDiv.innerHTML = `
            <div style="font-size: 3rem; margin-bottom: 15px;">🎉</div>
            <div>報名成功！</div>
            <div>Registration Successful!</div>
            <div style="margin-top: 10px; font-size: 0.9rem; opacity: 0.9;">
                我們會盡快與您聯繫<br>
                We will contact you soon
            </div>
        `;
        
        // 創建背景遮罩
        const overlay = document.createElement('div');
        overlay.style.cssText = `
            position: fixed;
            top: 0;
            left: 0;
            width: 100%;
            height: 100%;
            background: rgba(0, 0, 0, 0.5);
            z-index: 999;
            backdrop-filter: blur(5px);
        `;
        
        document.body.appendChild(overlay);
        document.body.appendChild(successDiv);
        
        // 3秒後自動移除訊息
        setTimeout(() => {
            successDiv.style.transform = 'translate(-50%, -50%) scale(0)';
            successDiv.style.opacity = '0';
            overlay.style.opacity = '0';
            
            setTimeout(() => {
                document.body.removeChild(successDiv);
                document.body.removeChild(overlay);
            }, 300);
        }, 3000);
        
        // 點擊遮罩關閉
        overlay.addEventListener('click', () => {
            document.body.removeChild(successDiv);
            document.body.removeChild(overlay);
        });
    }

    // 添加一些有趣的互動效果
    const decorativeElements = document.querySelectorAll('.wine-glass, .star, .heart, .music-note');
    decorativeElements.forEach(element => {
        element.addEventListener('click', function() {
            this.style.transform = 'scale(1.5) rotate(360deg)';
            this.style.transition = 'all 0.5s ease';
            
            setTimeout(() => {
                this.style.transform = '';
                this.style.transition = '';
            }, 500);
        });
    });

    // 背景星星效果
    function createStar() {
        const star = document.createElement('div');
        star.innerHTML = '✨';
        star.style.cssText = `
            position: fixed;
            pointer-events: none;
            z-index: 0;
            font-size: ${Math.random() * 20 + 10}px;
            left: ${Math.random() * 100}vw;
            top: ${Math.random() * 100}vh;
            opacity: 0;
            animation: twinkle ${Math.random() * 3 + 2}s ease-in-out infinite;
        `;
        
        document.body.appendChild(star);
        
        setTimeout(() => {
            if (star.parentElement) {
                star.parentElement.removeChild(star);
            }
        }, 5000);
    }

    // 添加星星動畫樣式
    const starStyle = document.createElement('style');
    starStyle.textContent = `
        @keyframes twinkle {
            0%, 100% { opacity: 0; transform: scale(0); }
            50% { opacity: 0.8; transform: scale(1); }
        }
    `;
    document.head.appendChild(starStyle);

    // 每隔一段時間創建星星
    setInterval(createStar, 3000);
});