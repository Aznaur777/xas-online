document.addEventListener('DOMContentLoaded', function() {
    
    // --- 1. ОБЩАЯ ЛОГИКА СЧЕТЧИКА КОРЗИНЫ В МЕНЮ ---
    function updateNavCartCount() {
        const cart = JSON.parse(localStorage.getItem('xas_cart')) || [];
        const navCountElement = document.getElementById('cartCountNav');
        if (navCountElement) {
            const totalItems = cart.reduce((sum, item) => sum + item.quantity, 0);
            navCountElement.textContent = totalItems;
        }
    }
    updateNavCartCount(); // Запуск при открытии любой страницы

    // --- 2. ЗАЩИТА АДМИНКИ ПАРОЛЕМ (admin.html) ---
    const adminContent = document.getElementById('adminContent');
    if (adminContent) {
        const SECRET_PASSWORD = "XasAdmin2026"; 
        const userPasswordInput = prompt("Вход в панель управления Xas-online.\nВведите пароль администратора:");

        if (userPasswordInput === SECRET_PASSWORD) {
            adminContent.style.display = "block";
        } else {
            alert("Доступ запрещен! Неверный пароль.");
            window.location.href = "index.html";
            return;
        }
    }

    // Базовые настройки цен по умолчанию
    const defaultSettings = {
        price2Mp: 2000, price8Mp: 4500, priceWork: 1500,
        priceHome: 14900, priceBusiness: 24500, priceService: 2000,
        prodDome: 3200, prodStreet: 5400, prodPtz: 18900, prodNvr: 7900
    };

    function getSettings() {
        const saved = localStorage.getItem('xas_settings');
        return saved ? JSON.parse(saved) : defaultSettings;
    }

    let currentSettings = getSettings();
    // --- 3. ЛОГИКА АДМИНКИ (ИЗМЕНЕНИЕ ЦЕН И ТАРИФОВ) ---
    const adminForm = document.getElementById('adminSettingsForm');
    if (adminForm) {
        document.getElementById('admPrice2Mp').value = currentSettings.price2Mp;
        document.getElementById('admPrice8Mp').value = currentSettings.price8Mp;
        document.getElementById('admPriceWork').value = currentSettings.priceWork;
        document.getElementById('admPriceHome').value = currentSettings.priceHome;
        document.getElementById('admPriceBusiness').value = currentSettings.priceBusiness;
        document.getElementById('admPriceService').value = currentSettings.priceService;
        document.getElementById('admProdDome').value = currentSettings.prodDome;
        document.getElementById('admProdStreet').value = currentSettings.prodStreet;
        document.getElementById('admProdPtz').value = currentSettings.prodPtz;
        document.getElementById('admProdNvr').value = currentSettings.prodNvr;

        adminForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const newSettings = {
                price2Mp: parseInt(document.getElementById('admPrice2Mp').value),
                price8Mp: parseInt(document.getElementById('admPrice8Mp').value),
                priceWork: parseInt(document.getElementById('admPriceWork').value),
                priceHome: parseInt(document.getElementById('admPriceHome').value),
                priceBusiness: parseInt(document.getElementById('admPriceBusiness').value),
                priceService: parseInt(document.getElementById('admPriceService').value),
                prodDome: parseInt(document.getElementById('admProdDome').value),
                prodStreet: parseInt(document.getElementById('admProdStreet').value),
                prodPtz: parseInt(document.getElementById('admProdPtz').value),
                prodNvr: parseInt(document.getElementById('admProdNvr').value)
            };
            localStorage.setItem('xas_settings', JSON.stringify(newSettings));
            alert('Все изменения для Xas-online успешно сохранены!');
            window.location.reload();
        });
    }

    // --- 4. ЦЕНЫ НА СТРАНИЦЕ УСЛУГ (services.html) ---
    const srvHome = document.getElementById('srvPriceHome');
    if (srvHome) {
        srvHome.textContent = currentSettings.priceHome.toLocaleString('ru-RU');
        document.getElementById('srvPriceBusiness').textContent = currentSettings.priceBusiness.toLocaleString('ru-RU');
        document.getElementById('srvPriceService').textContent = currentSettings.priceService.toLocaleString('ru-RU');
    }

    // --- 5. ЛОГИКА КАТАЛОГА И ДОБАВЛЕНИЯ В КОРЗИНУ (catalog.html) ---
    const catOriginalDome = document.getElementById('catPriceDome');
    if (catOriginalDome) {
        catOriginalDome.textContent = currentSettings.prodDome.toLocaleString('ru-RU');
        document.getElementById('catPriceStreet').textContent = currentSettings.prodStreet.toLocaleString('ru-RU');
        document.getElementById('catPricePtz').textContent = currentSettings.prodPtz.toLocaleString('ru-RU');
        document.getElementById('catPriceNvr').textContent = currentSettings.prodNvr.toLocaleString('ru-RU');

        const dynamicGrid = document.getElementById('dynamicProductsGrid');
        const customProducts = JSON.parse(localStorage.getItem('xas_custom_products')) || [];

        if (dynamicGrid && customProducts.length > 0) {
            customProducts.forEach(function(product) {
                const productCardHTML = `
                    <div class="product-card">
                        <div class="product-badge">${product.badge}</div>
                        <div class="product-icon">📦</div>
                        <h3>${product.name}</h3>
                        <p class="product-desc">${product.desc}</p>
                        <div class="product-footer">
                            <span class="product-price">${product.price.toLocaleString('ru-RU')} ₽</span>
                            <button type="button" class="btn-buy target-add-btn" data-name="${product.name}" data-price="${product.price}">Купить</button>
                        </div>
                    </div>
                `;
                dynamicGrid.innerHTML += productCardHTML;
            });
        }

        document.querySelectorAll('.product-card').forEach(card => {
            const btn = card.querySelector('.btn-buy');
            if (btn && !btn.classList.contains('target-add-btn')) {
                const name = card.querySelector('h3').textContent;
                const priceText = card.querySelector('.product-price').textContent.replace(/[^0-9]/g, '');
                const price = parseInt(priceText);
                
                btn.removeAttribute('href');
                btn.style.cursor = 'pointer';
                btn.addEventListener('click', function() { addToCart(name, price); });
            }
        });

        document.addEventListener('click', function(e) {
            if (e.target && e.target.classList.contains('target-add-btn')) {
                const name = e.target.getAttribute('data-name');
                const price = parseInt(e.target.getAttribute('data-price'));
                addToCart(name, price);
            }
        });

        function addToCart(name, price) {
            let cart = JSON.parse(localStorage.getItem('xas_cart')) || [];
            const existingItem = cart.find(item => item.name === name);
            if (existingItem) { existingItem.quantity += 1; } else { cart.push({ name: name, price: price, quantity: 1 }); }
            localStorage.setItem('xas_cart', JSON.stringify(cart));
            updateNavCartCount();
            alert('Товар "' + name + '" успешно добавлен в корзину!');
        }
    }
    // --- 6. ЛОГИКА СТРАНИЦЫ КОРЗИНЫ (cart.html) ---
    const cartItemsList = document.getElementById('cartItemsList');
    if (cartItemsList) {
        function renderCart() {
            let cart = JSON.parse(localStorage.getItem('xas_cart')) || [];
            const checkoutForm = document.getElementById('cartCheckoutForm');
            const totalSumElement = document.getElementById('cartTotalSum');

            if (cart.length === 0) {
                cartItemsList.innerHTML = '<p style="text-align: center; color: #7f8c8d; padding: 20px 0;">Ваша корзина пока пуста. Перейдите в каталог, чтобы выбрать оборудование.</p>';
                if (checkoutForm) checkoutForm.style.display = 'none';
                if (totalSumElement) totalSumElement.textContent = '0';
                return;
            }

            if (checkoutForm) checkoutForm.style.display = 'block';
            cartItemsList.innerHTML = '';
            let totalSum = 0;

            cart.forEach((item, index) => {
                const itemCost = item.price * item.quantity;
                totalSum += itemCost;

                const cartItemHTML = `
                    <div style="display: flex; justify-content: space-between; align-items: center; padding: 15px 0; border-bottom: 1px solid #f1f2f6;">
                        <div style="max-width: 600px;">
                            <h4 style="margin: 0 0 5px 0; color: #1a252f;">${item.name}</h4>
                            <p style="margin: 0; font-size: 13px; color: #7f8c8d;">Цена: ${item.price.toLocaleString('ru-RU')} ₽</p>
                        </div>
                        <div style="display: flex; align-items: center; gap: 15px;">
                            <span style="font-weight: bold;">${item.quantity} шт.</span>
                            <button type="button" class="btn-delete-cart" data-index="${index}" style="background: #e74c3c; color: white; border: none; padding: 6px 12px; border-radius: 4px; cursor: pointer; font-size: 12px;">Удалить</button>
                        </div>
                    </div>
                `;
                cartItemsList.innerHTML += cartItemHTML;
            });

            if (totalSumElement) totalSumElement.textContent = totalSum.toLocaleString('ru-RU');
        }

        document.addEventListener('click', function(e) {
            if (e.target && e.target.classList.contains('btn-delete-cart')) {
                const index = parseInt(e.target.getAttribute('data-index'));
                let cart = JSON.parse(localStorage.getItem('xas_cart')) || [];
                cart.splice(index, 1); 
                localStorage.setItem('xas_cart', JSON.stringify(cart));
                renderCart();
                updateNavCartCount();
            }
        });

        const checkoutForm = document.getElementById('cartCheckoutForm');
        if (checkoutForm) {
            checkoutForm.addEventListener('submit', function(e) {
                e.preventDefault();
                const name = document.getElementById('clientCartName').value;
                const phone = document.getElementById('clientCartPhone').value;
                alert('Спасибо за заказ, ' + name + '!\nНаш менеджер компании Xas-online свяжется с вами по телефону ' + phone + ' для согласования монтажа.');
                localStorage.removeItem('xas_cart'); 
                window.location.href = 'index.html'; 
            });
        }

        renderCart();
    }

    // --- 7. РЕГИСТРАЦИЯ И ВХОД КЛИЕНТОВ ---
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', function(e) {
            e.preventDefault();
            localStorage.setItem('userEmail', document.getElementById('regEmail').value);
            localStorage.setItem('userPassword', document.getElementById('regPassword').value);
            localStorage.setItem('userName', document.getElementById('regName').value);
            alert('Регистрация в Xas-online прошла успешно!');
            window.location.href = 'login.html';
        });
    }

    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const savedEmail = localStorage.getItem('userEmail');
            const savedPassword = localStorage.getItem('userPassword');
            const savedName = localStorage.getItem('userName');
            
            if (document.getElementById('loginEmail').value === savedEmail && document.getElementById('loginPassword').value === savedPassword) {
                alert('Добро пожаловать, ' + savedName + '! Вход выполнен успешно.');
                window.location.href = 'index.html';
            } else {
                alert('Ошибка! Неверный Email или пароль.');
            }
        });
    }
});
