document.addEventListener("DOMContentLoaded", function(){

    let bag = [];

    try{
        const savedBag = localStorage.getItem("silverRamenBag");
        bag = savedBag ? JSON.parse(savedBag) : [];

        if(!Array.isArray(bag)){
            bag = [];
        }
    }catch(error){
        bag = [];
        localStorage.removeItem("silverRamenBag");
    }

    const bagButton = document.getElementById("bagButton");
    const bagPanel = document.getElementById("bagPanel");
    const bagOverlay = document.getElementById("bagOverlay");
    const bagClose = document.getElementById("bagClose");
    const bagItems = document.getElementById("bagItems");
    const bagEmpty = document.getElementById("bagEmpty");
    const bagCount = document.getElementById("bagCount");
    const bagTotal = document.getElementById("bagTotal");

    function saveBag(){
        localStorage.setItem("silverRamenBag", JSON.stringify(bag));
    }

    function formatPrice(price){
        return "€" + Number(price).toFixed(2);
    }

    function getBagCount(){
        return bag.reduce(function(total, item){
            return total + item.quantity;
        }, 0);
    }

    function getBagTotal(){
        return bag.reduce(function(total, item){
            return total + item.price * item.quantity;
        }, 0);
    }

    function renderBag(){
        if(!bagItems || !bagCount || !bagTotal || !bagEmpty){
            return;
        }

        bagItems.innerHTML = "";

        bagCount.textContent = getBagCount();
        bagTotal.textContent = formatPrice(getBagTotal());

        if(bag.length === 0){
            bagEmpty.classList.remove("hidden");
            return;
        }

        bagEmpty.classList.add("hidden");

        bag.forEach(function(item){

            const bagItem = document.createElement("div");
            bagItem.classList.add("bag-item");

            bagItem.innerHTML = `
                <div class="bag-item-image">
                    <img src="${item.image}" alt="${item.name}">
                </div>

                <div class="bag-item-info">
                    <h3>${item.name}</h3>
                    <p>${item.flavor}</p>

                    <div class="bag-item-price">
                        ${formatPrice(item.price)}
                    </div>

                    <div class="bag-item-controls">
                        <button class="bag-qty-btn" type="button" data-action="minus" data-id="${item.id}">−</button>
                        <span>${item.quantity}</span>
                        <button class="bag-qty-btn" type="button" data-action="plus" data-id="${item.id}">+</button>
                        <button class="bag-remove-btn" type="button" data-action="remove" data-id="${item.id}">REMOVE</button>
                    </div>
                </div>
            `;

            bagItems.appendChild(bagItem);

        });
    }

    function openBag(){
        if(!bagPanel || !bagOverlay){
            return;
        }

        bagPanel.classList.add("active");
        bagOverlay.classList.add("active");
        document.body.classList.add("bag-open");
    }

    function closeBag(){
        if(!bagPanel || !bagOverlay){
            return;
        }

        bagPanel.classList.remove("active");
        bagOverlay.classList.remove("active");
        document.body.classList.remove("bag-open");
    }

    function addToBag(product){
        const existingProduct = bag.find(function(item){
            return item.id === product.id;
        });

        if(existingProduct){
            existingProduct.quantity++;
        }else{
            bag.push({
                id: product.id,
                name: product.name,
                flavor: product.flavor,
                price: product.price,
                image: product.image,
                quantity: 1
            });
        }

        saveBag();
        renderBag();
        openBag();
    }

    function updateBagItem(id, action){
        const item = bag.find(function(product){
            return product.id === id;
        });

        if(!item){
            return;
        }

        if(action === "plus"){
            item.quantity++;
        }

        if(action === "minus"){
            item.quantity--;

            if(item.quantity <= 0){
                bag = bag.filter(function(product){
                    return product.id !== id;
                });
            }
        }

        if(action === "remove"){
            bag = bag.filter(function(product){
                return product.id !== id;
            });
        }

        saveBag();
        renderBag();
    }

    function openProductDetail(targetId){
        const homeView = document.getElementById("homeView");
        const detailView = document.getElementById("detailView");
        const detailSections = document.querySelectorAll(".product-detail-section");
        const targetSection = document.getElementById(targetId);

        if(!homeView || !detailView || !targetSection){
            return;
        }

        detailSections.forEach(function(section){
            section.classList.remove("active");
        });

        targetSection.classList.add("active");
        homeView.classList.add("hidden");
        detailView.classList.add("active");

        window.scrollTo({
            top: 0,
            behavior: "smooth"
        });
    }

    function closeProductDetail(){
        const homeView = document.getElementById("homeView");
        const detailView = document.getElementById("detailView");
        const detailSections = document.querySelectorAll(".product-detail-section");

        if(!homeView || !detailView){
            return;
        }

        detailSections.forEach(function(section){
            section.classList.remove("active");
        });

        detailView.classList.remove("active");
        homeView.classList.remove("hidden");

        const shopSection = document.getElementById("shop");

        if(shopSection){
            setTimeout(function(){
                shopSection.scrollIntoView({
                    behavior: "smooth"
                });
            }, 100);
        }
    }

    function createNutritionSlider(trackId, prevBtnId, nextBtnId, dotsId, progressFillId){
        let currentSlide = 0;

        const track = document.getElementById(trackId);
        const prevBtn = document.getElementById(prevBtnId);
        const nextBtn = document.getElementById(nextBtnId);
        const dotsContainer = document.getElementById(dotsId);
        const progressFill = document.getElementById(progressFillId);

        if(!track || !prevBtn || !nextBtn || !dotsContainer){
            return;
        }

        const slides = track.querySelectorAll(".nutrition-slide");

        if(slides.length === 0){
            return;
        }

        dotsContainer.innerHTML = "";

        slides.forEach(function(_, index){
            const dot = document.createElement("span");
            dot.classList.add("nutrition-dot");

            if(index === 0){
                dot.classList.add("active");
            }

            dot.addEventListener("click", function(){
                currentSlide = index;
                updateSlider();
            });

            dotsContainer.appendChild(dot);
        });

        const dots = dotsContainer.querySelectorAll(".nutrition-dot");

        function updateSlider(){
            track.style.transform = `translateX(-${currentSlide * 100}%)`;

            dots.forEach(function(dot){
                dot.classList.remove("active");
            });

            if(dots[currentSlide]){
                dots[currentSlide].classList.add("active");
            }

            if(progressFill){
                progressFill.style.width = `${((currentSlide + 1) / slides.length) * 100}%`;
            }
        }

        nextBtn.addEventListener("click", function(){
            currentSlide++;

            if(currentSlide >= slides.length){
                currentSlide = 0;
            }

            updateSlider();
        });

        prevBtn.addEventListener("click", function(){
            currentSlide--;

            if(currentSlide < 0){
                currentSlide = slides.length - 1;
            }

            updateSlider();
        });

        updateSlider();
    }

    function createApprovedSlider(){
        const approvedWindow = document.getElementById("approvedWindow");
        const prevBtn = document.getElementById("approvedPrevBtn");
        const nextBtn = document.getElementById("approvedNextBtn");

        if(!approvedWindow || !prevBtn || !nextBtn){
            return;
        }

        function getSlideWidth(){
            const slide = approvedWindow.querySelector(".approved-slide");

            if(!slide){
                return approvedWindow.clientWidth;
            }

            return slide.getBoundingClientRect().width;
        }

        nextBtn.addEventListener("click", function(){
            approvedWindow.scrollBy({
                left: getSlideWidth(),
                behavior: "smooth"
            });
        });

        prevBtn.addEventListener("click", function(){
            approvedWindow.scrollBy({
                left: -getSlideWidth(),
                behavior: "smooth"
            });
        });

        approvedWindow.addEventListener("wheel", function(event){
            if(Math.abs(event.deltaY) > Math.abs(event.deltaX)){
                event.preventDefault();

                approvedWindow.scrollLeft += event.deltaY;
            }
        }, {
            passive: false
        });
    }

    function createDetailGallery(){
        const detailSections = document.querySelectorAll(".product-detail-section");

        detailSections.forEach(function(section){

            const mainImage = section.querySelector(".detail-main-image img");
            const thumbs = section.querySelectorAll(".detail-thumb");

            if(!mainImage || thumbs.length === 0){
                return;
            }

            thumbs.forEach(function(thumb){

                thumb.addEventListener("click", function(){

                    const newImage = thumb.getAttribute("data-image");

                    if(newImage){
                        mainImage.src = newImage;
                    }

                    thumbs.forEach(function(item){
                        item.classList.remove("active");
                    });

                    thumb.classList.add("active");

                });

            });

        });
    }

    document.addEventListener("click", function(event){

        const detailOpenButton = event.target.closest(".detail-open");

        if(detailOpenButton){
            event.preventDefault();

            const targetId = detailOpenButton.getAttribute("data-target");

            if(targetId){
                openProductDetail(targetId);
            }

            return;
        }

        const detailBackButton = event.target.closest(".detail-back");

        if(detailBackButton){
            event.preventDefault();
            closeProductDetail();
            return;
        }

        const buyButton = event.target.closest(".buy-btn");

        if(buyButton){
            event.preventDefault();

            const product = {
                id: buyButton.getAttribute("data-id"),
                name: buyButton.getAttribute("data-name"),
                flavor: buyButton.getAttribute("data-flavor"),
                price: Number(buyButton.getAttribute("data-price")),
                image: buyButton.getAttribute("data-image")
            };

            if(!product.id || !product.name || !product.flavor || !product.price || !product.image){
                return;
            }

            addToBag(product);

            buyButton.textContent = "ADDED";
            buyButton.classList.add("added");

            setTimeout(function(){
                buyButton.textContent = "BUY";
                buyButton.classList.remove("added");
            }, 1200);

            return;
        }

        const bagControlButton = event.target.closest(".bag-qty-btn, .bag-remove-btn");

        if(bagControlButton){
            const action = bagControlButton.getAttribute("data-action");
            const id = bagControlButton.getAttribute("data-id");

            if(action && id){
                updateBagItem(id, action);
            }
        }

    });

    if(bagButton){
        bagButton.addEventListener("click", function(){
            openBag();
        });
    }

    if(bagClose){
        bagClose.addEventListener("click", function(){
            closeBag();
        });
    }

    if(bagOverlay){
        bagOverlay.addEventListener("click", function(){
            closeBag();
        });
    }

    createNutritionSlider(
        "nutritionSliderTrack",
        "nutritionPrevBtn",
        "nutritionNextBtn",
        "nutritionSliderDots",
        "nutritionProgressFill"
    );

    createNutritionSlider(
        "nutritionMobileSliderTrack",
        "nutritionMobilePrevBtn",
        "nutritionMobileNextBtn",
        "nutritionMobileSliderDots",
        "nutritionMobileProgressFill"
    );

    createApprovedSlider();

    createDetailGallery();
    renderBag();

});