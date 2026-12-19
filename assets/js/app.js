
      var DIRECT = "https://ig.me/m/dantaasbeautystore";
      var WHATS = "5511997193420";
      var IMG_BASE = "https://cdn.vendizap.com/vendizap-produtos-thumbs/";

      var PRODUCTS = [];
      var PRODUCTS_BY_ID = {};
      var CATEGORIES = [];
      var TOTAL_CATALOGO = 0;

      var grid = document.getElementById("grid");
      var empty = document.getElementById("empty");
      var count = document.getElementById("count");
      var searchInput = document.getElementById("search");
      var sortSelect = document.getElementById("sortselect");
      var catChips = document.getElementById("catchips");
      var moreCatsBtn = document.getElementById("morecats");
      var activeTitle = document.getElementById("activetitle");
      var loadmore = document.getElementById("loadmore");
      var moreBtn = document.getElementById("morebtn");
      var moreText = document.getElementById("moretext");
      var cartOpenBtn = document.getElementById("cartopen");
      var cartCountEl = document.getElementById("cartcount");
      var cartOverlay = document.getElementById("cartoverlay");
      var cartDrawer = document.getElementById("cartdrawer");
      var cartItemsEl = document.getElementById("cartitems");
      var cartFoot = document.getElementById("cartfoot");
      var cartHeadCount = document.getElementById("cartheadcount");
      var cartNameInput = document.getElementById("cartname");
      var cartWhats = document.getElementById("cartwhats");
      var cartCopyBtn = document.getElementById("cartcopy");
      var PAGE = 48;
      var ARAB = "PERFUME ÁRABE ORIGINAL";
      var NO_CAT = "__sem_categoria__";
      // A vitrine começa pelos árabes. Só restringe a busca após uma escolha explícita.
      var activeMode = "all";
      var activeCat = "";
      var activeGroup = "";
      var sortMode = "az";
      var catsExpanded = false;
      var VISIBLE_CHIPS = 10;
      var shownCount = PAGE;
      var currentList = [];
      // Carrinho da sessão: id do produto -> quantidade, na ordem em que entrou.
      var cart = {};
      var cartOrder = [];
      var cartLastFocus = null;
      
      var GROUP_LABELS = { perfumes: "Perfumes", splash: "Body Splash e Corpo", maquiagem: "Maquiagem", cabelo: "Cabelo", infantil: "Infantil", outros: "Outros" };
      var SORT_LABELS = { relevancia: "mais relevantes primeiro", az: "nome de A a Z", za: "nome de Z a A", "preco-maior": "maior preço estimado primeiro", "preco-menor": "menor preço estimado primeiro" };

      function esc(s) {
        return String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
      }
      function fmt(n) { return n.toLocaleString("pt-BR"); }

      var PH_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9.2" y="2.4" width="5.6" height="3" rx="0.8"/><path d="M10.6 5.4v2.1c-2 .8-3.4 2.5-3.4 4.9v6.2A2.9 2.9 0 0 0 10.1 21.5h3.8a2.9 2.9 0 0 0 2.9-2.9v-6.2c0-2.4-1.4-4.1-3.4-4.9V5.4"/></svg>';

      function imgOk(img) {
        img.classList.add("ok");
        img.parentNode.classList.add("done");
      }
      function imgFail(img) {
        if (!img.getAttribute("data-retry")) {
          img.setAttribute("data-retry", "1");
          img.src = img.src.split("?")[0] + "?r=1";
          return;
        }
        var th = img.parentNode;
        th.classList.add("fail");
        var txt = th.querySelector(".ph-txt");
        if (txt) txt.textContent = "Foto indisponível";
      }

      function cardHTML(p, idx) {
        var badge = p.p ? '<span class="badge promo">Promoção</span>' : (p._best ? '<span class="badge">Queridinho</span>' : (p.d ? '<span class="badge">Destaque</span>' : ''));
        var tools = '<div class="card-tools">' +
          '<button class="tool-btn" type="button" data-fav="' + p.id + '" aria-pressed="' + isFav(p.id) + '" aria-label="' + (isFav(p.id) ? 'Tirar ' : 'Favoritar ') + esc(p.n) + '">' + HEART_ICON + '</button>' +
          '<button class="tool-btn compare-on" type="button" data-compare="' + p.id + '" aria-pressed="' + inCompare(p.id) + '" aria-label="' + (inCompare(p.id) ? 'Tirar ' : 'Comparar ') + esc(p.n) + '">' + COMPARE_ICON + '</button>' +
        '</div>';
        var prof = profileLabel(p);
        var eager = idx < 4;
        return '<article class="card">' +
          '<div class="thumb">' + badge + tools +
            '<span class="ph">' + PH_ICON + '<span class="ph-txt">Carregando foto…</span></span>' +
            '<img src="' + IMG_BASE + p.i + '" alt="Foto de ' + esc(p.n) + '"' + (eager ? ' loading="eager" fetchpriority="high"' : ' loading="lazy"') + ' decoding="async" referrerpolicy="no-referrer" data-thumb="1" /></div>' +
          '<div class="card-body">' +
            (cardCat(p) ? '<span class="brand-name">' + esc(cardCat(p)) + '</span>' : '') +
            '<h3>' + esc(p.n) + '</h3><span class="ref">Ref. ' + esc(p.id) + '</span>' +
            (prof ? '<p class="profile-line">' + esc(prof) + '</p>' : '') +
            (p.desc ? '<p class="meta">' + esc(p.desc) + '</p>' : '') +
            '<div class="spacer"></div>' +
            '<p class="note">Preço sob consulta</p>' +
            '<div class="card-actions">' +
              '<button class="btn btn-gold add-btn' + (cartQty(p.id) ? ' in-cart' : '') + '" type="button" data-add="' + p.id + '" aria-label="Adicionar ' + esc(p.n) + ' ao carrinho">' + addLabel(p) + '</button>' +
              '<a class="direct-link" href="' + DIRECT + '" target="_blank" rel="noopener">Pedir no direct</a>' +
            '</div>' +
          '</div>' +
        '</article>';
      }

      function catsOf(p) { return p.cs || (p.c ? [p.c] : []); }
      function primaryCat(p) { var cs = catsOf(p); return cs.length ? cs[0] : NO_CAT; }
      function catRank(name) {
        if (name === ARAB) return 0;
        if (name === NO_CAT) return CATEGORIES.length + 1;
        for (var i = 0; i < CATEGORIES.length; i++) if (CATEGORIES[i].n === name) return i;
        return CATEGORIES.length;
      }
      function nameKey(p) { return p.n.replace(/^[^0-9A-Za-zÀ-ÖØ-öø-ÿ]+/, ""); }
      function cardCat(p) { return prettyCat(primaryCat(p)); }
      var nameOrder = new Intl.Collator("pt-BR", { numeric: true, sensitivity: "base" });
      function byName(a, b) { return nameOrder.compare(nameKey(a), nameKey(b)); }
      var CAT_LABELS = {
        "PERFUME ÁRABE ORIGINAL": "Perfumes Árabes",
        "Afeer": "Afeer — Inspirados Árabes",
        "Arabic de 25ml": "Miniaturas Árabes 25 ml",
        "Bath &body works": "Bath & Body Works",
        "Beauty lover": "Beauty Lover",
        "BEST BRANDCOLLECTION 25 ml": "Best Brand Collection 25 ml",
        "BICICLETA PERFUME 100 ml": "Perfumes de Coleção",
        "BLOW GIRL GEL": "Blow Girl",
        "Body splash brandcollection": "Body Splash Brand Collection",
        "BODY SPLASH E KIT COMPLETO": "Body Splash, Cremes e Kits",
        "BODY SPLASH Fragancia VS": "Body Splash — Fragrâncias Victoria's Secret",
        "BRANDCOLLECTION 25 ml": "Brand Collection 25 ml",
        "Ciclo mini infantil 100 ml": "Ciclo Infantil",
        "Contratipo grande 80-100 ml": "Contratipos Grandes 80–100 ml",
        "COSMÉTICO PARA CABELO": "Cosméticos para Cabelo",
        "Creme Corporal": "Creme Corporal",
        "Cx massado com deifeito": "Outlet — Caixa Amassada",
        "Decante de 15ml": "Decantes 15 ml",
        "Dream brand 80-100 ml": "Dream Brand Collection 80–100 ml",
        "Fixodent Original": "Fixodent Original",
        "Hidratante dreambrandcollection": "Hidratantes Dream Brand Collection",
        "Imitação ÁRABE de 30ml": "Inspirados Árabes 30 ml",
        "ISABELLE": "Isabelle La Belle",
        "KIKO GLOSS ORIGINAL": "Kiko Milano Original",
        "MAQUIAGEM Cx fechado": "Maquiagem — Caixa Fechada",
        "Medicube": "Medicube — Skincare Coreano",
        "Onlyou NYC": "Onlyou NYC",
        "Pelúcias Loy": "Mantinhas com Pelúcia",
        "PERFUME CAPILARES": "Perfumes de Cabelo",
        "PERFUME ORIGINAL 100%": "Perfumes Importados Originais",
        "SPRAY ÁRABE": "Spray Árabe",
        "Stella dustin": "Stella Dustin",
        "TESTER ORIGINAL PERFUME": "Testers Originais",
        "TREE HUT": "Tree Hut",
        "Tubete 30 ml": "Tubetes 30 ml",
        "Victoria’s Secret 100% original": "Victoria's Secret Original"
      };
      function prettyCat(name) {
        if (name === NO_CAT) return "Outros produtos";
        if (CAT_LABELS[name]) return CAT_LABELS[name];
        return name.charAt(0) + name.slice(1).toLowerCase();
      }
      function activeLabel() {
        if (favMode) return "Meus favoritos";
        if (activeMode === "cat") return prettyCat(activeCat);
        if (activeMode === "group") return GROUP_LABELS[activeGroup] || activeGroup;
        return "Todas as categorias";
      }
      function groupedSections() {
        // Em "Todas" e nos grupos, cada categoria vira uma seção:
        // árabes primeiro, depois as categorias de A a Z.
        return !favMode && !(lastSmart && lastSmart.active) && activeMode !== "cat" && (sortMode === "az" || sortMode === "za");
      }

      function applyFilters() {
        var smart = parseSmart(searchInput.value);
        lastSmart = smart;
        var base;
        if (favMode) {
          base = favOrder.map(function (id) { return PRODUCTS_BY_ID[id]; }).filter(Boolean);
        } else {
          base = PRODUCTS.filter(function (p) {
            if (activeMode === "cat") {
              if (activeCat === NO_CAT) { if (catsOf(p).length) return false; }
              else if (catsOf(p).indexOf(activeCat) === -1) return false;
            } else if (activeMode === "group" && p.g !== activeGroup) return false;
            return true;
          });
        }
        currentList = base.filter(function (p) { return smartMatch(p, smart); });
        var dir = sortMode === "za" ? -1 : 1;
        currentList.sort(function (a, b) {
          if (sortMode === "preco-maior") return (b.v - a.v) || byName(a, b);
          if (sortMode === "preco-menor") return (a.v - b.v) || byName(a, b);
          if (sortMode === "relevancia" && smart.intent) return (smartScore(b, smart) - smartScore(a, smart)) || byName(a, b);
          if (groupedSections()) {
            var cr = catRank(primaryCat(a)) - catRank(primaryCat(b));
            if (cr) return cr;
          }
          return dir * byName(a, b);
        });
        updateSmartUI(smart);
        syncBottomNav();
      }

      function render() {
        applyFilters();
        var slice = currentList.slice(0, shownCount);
        var html = "";
        var lastCat = null;
        var catTotals = {};
        if (groupedSections()) currentList.forEach(function (x) { var k = primaryCat(x); catTotals[k] = (catTotals[k] || 0) + 1; });
        slice.forEach(function (p, i) {
          if (groupedSections()) {
            var pc = primaryCat(p);
            if (pc !== lastCat) {
              lastCat = pc;
              var total = catTotals[pc] || 0;
              html += '<div class="section-head"><strong>' + esc(prettyCat(pc)) + '</strong><span>' + fmt(total) + (total === 1 ? " produto" : " produtos") + " · " + SORT_LABELS[sortMode] + "</span></div>";
            }
          }
          html += cardHTML(p, i);
        });
        grid.innerHTML = html;
        empty.style.display = currentList.length ? "none" : "block";
        activeTitle.innerHTML = esc(activeLabel()) + " <em>· " + fmt(currentList.length) + (currentList.length === 1 ? " produto" : " produtos") + "</em>";
        count.textContent = "Mostrando " + fmt(Math.min(shownCount, currentList.length)) + " de " + fmt(currentList.length) + " em " + activeLabel() +
          " · ordem: " + SORT_LABELS[sortMode] +
          " · catálogo completo com " + fmt(TOTAL_CATALOGO) + " itens";
        if (currentList.length > shownCount) {
          loadmore.style.display = "block";
          moreText.textContent = "Faltam " + fmt(currentList.length - shownCount) + " produtos em " + activeLabel();
        } else {
          loadmore.style.display = "none";
        }
      }

      function resetAndRender() { shownCount = PAGE; render(); }

      function chipHTML(value, label, q, first) {
        var pressed = (activeMode === "cat" && activeCat === value) || (value === "" && activeMode === "all");
        return '<button class="cat-chip' + (first ? " first" : "") + '" type="button" data-chip="' + esc(value) + '" aria-pressed="' + pressed + '">' +
          esc(label) + ' <span class="q">' + fmt(q) + "</span></button>";
      }
      function renderChips() {
        var chips = [chipHTML("", "Todas as categorias", TOTAL_CATALOGO, true)];
        CATEGORIES.forEach(function (c) { chips.push(chipHTML(c.n, prettyCat(c.n), c.q, false)); });
        var noCatQ = PRODUCTS.filter(function (p) { return !catsOf(p).length; }).length;
        if (noCatQ) chips.push(chipHTML(NO_CAT, "Outros produtos", noCatQ, false));
        var visible = catsExpanded ? chips : chips.slice(0, VISIBLE_CHIPS);
        // Se a categoria ativa estiver escondida, mostra ela também.
        if (!catsExpanded && activeMode === "cat") {
          var idx = -1;
          chips.forEach(function (h, i) { if (h.indexOf('data-chip="' + esc(activeCat) + '"') !== -1) idx = i; });
          if (idx >= VISIBLE_CHIPS) visible = visible.concat(chips[idx]);
        }
        catChips.innerHTML = visible.join("");
        moreCatsBtn.textContent = catsExpanded ? "Mostrar menos categorias" : "Mostrar todas as " + CATEGORIES.length + " categorias";
        moreCatsBtn.setAttribute("aria-expanded", catsExpanded ? "true" : "false");
        catChips.querySelectorAll("[data-chip]").forEach(function (b) {
          b.addEventListener("click", function () {
            var v = b.getAttribute("data-chip");
            setCategory(v);
            document.querySelector("#categorypanel summary").focus();
          });
        });
      }
      function setGroup(group) {
        favMode = false;
        searchInput.value = "";
        document.getElementById("categorypanel").open = false;
        activeMode = "group"; activeGroup = group; activeCat = "";
        renderChips(); resetAndRender();
      }
      function setCategory(name) {
        favMode = false;
        activeMode = name ? "cat" : "all"; activeCat = name; activeGroup = "";
        document.getElementById("categorypanel").open = false;
        renderChips(); resetAndRender();
      }


      /* ---------- Carrinho ---------- */
      var CART_ICON = '<svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 7h15l-1.6 9.2a1 1 0 0 1-1 .8H8.4a1 1 0 0 1-1-.8L5.2 3.8A1 1 0 0 0 4.2 3H2"/><circle cx="9" cy="20.4" r="1.5"/><circle cx="17.5" cy="20.4" r="1.5"/></svg>';

      /* Persistencia local (validada; sem dados pessoais) */
      var LS_CART="db_cart_v1", LS_FAVS="db_favs_v1";
      function lsGet(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
      function lsSet(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
      function saveCart(){ lsSet(LS_CART,{v:1,order:cartOrder,items:cart}); syncBottomNav(); }
      function saveFavs(){ lsSet(LS_FAVS,{v:1,order:favOrder}); syncBottomNav(); }
      function loadPersisted(){
        var c=lsGet(LS_CART);
        if(c&&c.v===1&&Array.isArray(c.order)&&c.items&&typeof c.items==="object"){
          c.order.forEach(function(id){
            var qty=Math.floor(Number(c.items[id]));
            if(PRODUCTS_BY_ID[id]&&qty>0&&cartOrder.indexOf(id)===-1){ cart[id]=Math.min(99,qty); cartOrder.push(id); }
          });
        }
        var f=lsGet(LS_FAVS);
        if(f&&f.v===1&&Array.isArray(f.order)){
          f.order.forEach(function(id){ if(PRODUCTS_BY_ID[id]&&favOrder.indexOf(id)===-1){ favs[id]=true; favOrder.push(id); } });
        }
      }
      function cartQty(id) { return cart[id] || 0; }
      function cartTotal() {
        return cartOrder.reduce(function (sum, id) { return sum + cart[id]; }, 0);
      }
      function addLabel(p) {
        var q = cartQty(p.id);
        return CART_ICON + (q ? "No carrinho (" + q + ")" : "Adicionar ao carrinho");
      }
      function updateAddButtons() {
        document.querySelectorAll("[data-add]").forEach(function (b) {
          var p = PRODUCTS_BY_ID[b.getAttribute("data-add")];
          b.innerHTML = addLabel(p);
          b.classList.toggle("in-cart", cartQty(p.id) > 0);
        });
      }
      function cleanName(x){ return String(x||"").replace(/[\u0000-\u001f\u007f]/g," ").replace(/\s+/g," ").trim().slice(0,60); }
      function cartMessage() {
        var lines = ["Olá! Montei meu carrinho no site da Dantas Beauty:", ""];
        cartOrder.forEach(function (id, i) {
          var p = PRODUCTS_BY_ID[id];
          lines.push((i + 1) + ". " + p.n);
          lines.push("   Ref. " + p.id + " · Quantidade: " + cart[id]);
        });
        lines.push("", "Total de itens: " + cartTotal());
        var nome = cleanName(cartNameInput.value);
        if (nome) lines.push("Nome: " + nome);
        lines.push("Pode me passar os valores e a disponibilidade? Quero combinar pagamento e entrega.");
        return lines.join("\n");
      }
      function renderCart() {
        var total = cartTotal();
        cartCountEl.textContent = total;
        cartCountEl.hidden = !total;
        cartOpenBtn.setAttribute("aria-label", total ? "Abrir o carrinho, " + total + (total === 1 ? " item" : " itens") : "Abrir o carrinho");
        cartHeadCount.textContent = total ? total + (total === 1 ? " item" : " itens") : "";
        cartFoot.hidden = !total;
        if (!total) {
          cartItemsEl.innerHTML =
            '<div class="cart-empty">' + CART_ICON.replace('width="18" height="18"', 'width="44" height="44"') +
            '<strong>Seu carrinho está vazio</strong>' +
            'Adicione produtos do catálogo e envie a lista pronta para a loja pelo WhatsApp ou pelo direct.' +
            '<br /><button class="btn btn-gold" type="button" id="cartgocat">Ver o catálogo</button></div>';
          var go = document.getElementById("cartgocat");
          if (go) go.addEventListener("click", function () {
            closeCart();
            document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
          });
          return;
        }
        cartItemsEl.innerHTML = cartOrder.map(function (id) {
          var p = PRODUCTS_BY_ID[id];
          return '<div class="cart-item">' +
            '<div class="cart-thumb"><img src="' + IMG_BASE + p.i + '" alt="Foto de ' + esc(p.n) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-thumb="cart" /></div>' +
            '<div>' +
              '<span class="ci-cat">' + esc(prettyCat(primaryCat(p))) + '</span>' +
              '<h3>' + esc(p.n) + '</h3><span class="ref">Ref. ' + esc(p.id) + '</span>' +
              '<div class="ci-row">' +
                '<span class="qty">' +
                  '<button type="button" data-dec="' + id + '" aria-label="Diminuir a quantidade de ' + esc(p.n) + '">&minus;</button>' +
                  '<span class="qty-n" aria-label="Quantidade">' + cart[id] + '</span>' +
                  '<button type="button" data-inc="' + id + '" aria-label="Aumentar a quantidade de ' + esc(p.n) + '">+</button>' +
                '</span>' +
                '<button class="ci-remove" type="button" data-remove="' + id + '">Remover</button>' +
              '</div>' +
            '</div>' +
          '</div>';
        }).join("");
        cartWhats.href = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(cartMessage());
      }
      function setCartQty(id, qty) {
        qty = Math.max(0, Math.min(99, qty));
        if (!qty) {
          delete cart[id];
          cartOrder = cartOrder.filter(function (x) { return x !== id; });
        } else {
          if (!cart[id]) cartOrder.push(id);
          cart[id] = qty;
        }
        saveCart();
        renderCart();
        updateAddButtons();
      }
      function addToCart(id, btn) {
        setCartQty(id, cartQty(id) + 1);
        cartCountEl.classList.remove("bump");
        void cartCountEl.offsetWidth;
        cartCountEl.classList.add("bump");
        if (btn) {
          btn.innerHTML = "Adicionado ✓";
          setTimeout(updateAddButtons, 1100);
        }
      }
      function openCart() {
        cartLastFocus = document.activeElement;
        renderCart();
        cartOverlay.hidden = false;
        cartDrawer.hidden = false;
        void cartDrawer.offsetWidth;
        cartOverlay.classList.add("open");
        cartDrawer.classList.add("open");
        document.body.classList.add("no-scroll");
        document.getElementById("cartclose").focus();
      }
      function closeCart() {
        cartOverlay.classList.remove("open");
        cartDrawer.classList.remove("open");
        document.body.classList.remove("no-scroll");
        setTimeout(function () {
          cartOverlay.hidden = true;
          cartDrawer.hidden = true;
        }, 300);
        if (cartLastFocus && cartLastFocus.focus) cartLastFocus.focus();
      }
      document.addEventListener("click", function (e) {
        if (!e.target.closest) return;
        var fav = e.target.closest("[data-fav]");
        if (fav) { toggleFav(fav.getAttribute("data-fav")); return; }
        var cmp = e.target.closest("[data-compare]");
        if (cmp) { toggleCompare(cmp.getAttribute("data-compare")); return; }
        var btn = e.target.closest("[data-add]");
        if (btn) addToCart(btn.getAttribute("data-add"), btn);
      });
      cartItemsEl.addEventListener("click", function (e) {
        if (!e.target.closest) return;
        var inc = e.target.closest("[data-inc]");
        var dec = e.target.closest("[data-dec]");
        var rem = e.target.closest("[data-remove]");
        if (inc) setCartQty(inc.getAttribute("data-inc"), cartQty(inc.getAttribute("data-inc")) + 1);
        else if (dec) setCartQty(dec.getAttribute("data-dec"), cartQty(dec.getAttribute("data-dec")) - 1);
        else if (rem) setCartQty(rem.getAttribute("data-remove"), 0);
      });
      cartOpenBtn.addEventListener("click", openCart);
      document.getElementById("cartclose").addEventListener("click", closeCart);
      cartOverlay.addEventListener("click", closeCart);
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !cartDrawer.hidden) closeCart();
      });
      cartNameInput.addEventListener("input", function () {
        if (cartTotal()) cartWhats.href = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(cartMessage());
      });
      document.getElementById("cartclear").addEventListener("click", function () {
        cart = {};
        cartOrder = [];
        saveCart();
        renderCart();
        updateAddButtons();
      });
      cartCopyBtn.addEventListener("click", function () {
        var txt = cartMessage();
        function done(ok) {
          cartCopyBtn.textContent = ok ? "Lista copiada ✓" : "Não copiou — tente de novo";
          if (ok) toast("Lista copiada. Cole no direct do Instagram.");
          setTimeout(function () { cartCopyBtn.textContent = "Copiar p/ direct"; }, 2000);
        }
        if (navigator.clipboard && navigator.clipboard.writeText && window.isSecureContext) {
          navigator.clipboard.writeText(txt).then(function(){done(true);}, function(){ done(fallbackCopy(txt)); });
        } else { done(fallbackCopy(txt)); }
      });
      function fallbackCopy(txt) {
        var ta = document.createElement("textarea");
        ta.value = txt; ta.readOnly = true;
        ta.style.position = "fixed"; ta.style.top = "0"; ta.style.opacity = "0";
        document.body.appendChild(ta);
        ta.focus(); ta.select();
        try { ta.setSelectionRange(0, txt.length); } catch (e) {}
        var ok = false;
        try { ok = document.execCommand("copy"); } catch (err) { ok = false; }
        document.body.removeChild(ta);
        return ok;
      }

      moreCatsBtn.addEventListener("click", function () { catsExpanded = !catsExpanded; renderChips(); });
      sortSelect.addEventListener("change", function () { sortMode = sortSelect.value; resetAndRender(); });
      document.querySelectorAll("[data-cat-link]").forEach(function (el) {
        el.addEventListener("click", function () {
          setGroup(el.getAttribute("data-cat-link"));
          document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
        });
      });
      document.querySelectorAll("[data-cat-name]").forEach(function (el) {
        el.addEventListener("click", function () {
          searchInput.value = "";
          setCategory(el.getAttribute("data-cat-name"));
          document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
        });
      });
      document.getElementById("searchall").addEventListener("click", function () {
        setCategory("");
        searchInput.focus();
      });
      document.getElementById("clearfilters").addEventListener("click", function () {
        searchInput.value = ""; sortMode = "az"; sortSelect.value = "az";
        setCategory("");
        searchInput.focus();
      });
      var searchTimer=null; searchInput.addEventListener("input", function(){ clearTimeout(searchTimer); searchTimer=setTimeout(resetAndRender,120); });
      moreBtn.addEventListener("click", function () { shownCount += PAGE; render(); });

      /* ---------- Busca inteligente, favoritos, comparar, quiz ---------- */
      var HEART_ICON = '<svg viewBox="0 0 24 24" fill="currentColor" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M19.5 12.6L12 20l-7.5-7.4A5 5 0 1 1 12 6.2a5 5 0 1 1 7.5 6.4z"/></svg>';
      var COMPARE_ICON = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M8 3v18M16 3v18M8 7H4M8 17H4M16 7h4M16 17h4"/></svg>';
      var favs = {}, favOrder = [], favMode = false;
      var compareList = [];
      var lastSmart = null;
      var toastTimer = null;

      function normTxt(x) {
        return String(x || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
      }
      function toast(msg) {
        var el = document.getElementById("toast");
        el.textContent = msg;
        el.hidden = false;
        clearTimeout(toastTimer);
        toastTimer = setTimeout(function () { el.hidden = true; }, 2600);
      }

      var TAG_WORDS = {
        doce: ["doce", "baunilha", "vanilla", "caramelo", "chocolate", "cafe", "mel", "acucar", "gourmand", "marshmallow", "candy", "sugar", "banoffi", "pistache", "tonka", "cremoso", "leite", "coco"],
        floral: ["floral", "rosa", "jasmin", "peonia", "orquidea", "lirio", "violeta", "gardenia", "tuberosa", "flor de", "flores"],
        fresco: ["fresco", "fresca", "citrico", "limao", "bergamota", "laranja", "menta", "aquatico", "marinho", "verde", "toranja", "grapefruit", "cha verde"],
        frutado: ["frutado", "fruta", "maca", "pera", "pessego", "manga", "maracuja", "abacaxi", "framboesa", "ameixa", "morango", "cereja"],
        amadeirado: ["amadeirado", "madeira", "sandalo", "cedro", "vetiver", "patchouli", "couro", "oud"],
        especiado: ["especiado", "especiaria", "canela", "cardamomo", "pimenta", "gengibre", "azafrao", "cravo", "ambar", "incenso", "oriental"],
        musk: ["musk", "almiscar"]
      };
      var TAG_LABELS = { doce: "Doce", floral: "Floral", fresco: "Fresco", frutado: "Frutado", amadeirado: "Amadeirado", especiado: "Especiado", musk: "Musk" };
      // Perfis bem conhecidos, só o estilo geral (sem inventar nota olfativa).
      var KNOWN_TAGS = [
        ["yara", ["doce", "floral", "frutado"]], ["khamrah", ["doce", "especiado"]],
        ["eclaire", ["doce"]], ["angham", ["floral", "doce"]], ["teriaq", ["doce", "especiado"]],
        ["asad", ["amadeirado", "especiado"]], ["fakhar", ["fresco", "floral"]],
        ["club de nuit", ["fresco", "amadeirado"]], ["9pm", ["doce", "especiado"]],
        ["ameerat", ["floral", "doce"]], ["nebras", ["doce"]], ["ana abiyedh", ["doce", "musk"]],
        ["sauvage", ["fresco", "amadeirado"]], ["invictus", ["fresco", "doce"]],
        ["one million", ["doce", "especiado"]], ["good girl", ["doce", "floral"]],
        ["la vie est belle", ["doce", "floral"]], ["my way", ["floral"]], ["libre", ["floral"]],
        ["delina", ["floral", "frutado"]], ["scandal", ["doce"]], ["black opium", ["doce"]],
        ["devotion", ["doce"]], ["goddess", ["doce"]], ["sabah", ["doce", "floral"]],
        ["badee", ["amadeirado", "especiado"]], ["oud mood", ["amadeirado"]],
        ["musamam", ["amadeirado", "especiado"]], ["silver scent", ["fresco", "amadeirado"]]
      ];
      function tagsOf(p) {
        if (p._tags) return p._tags;
        // Cores da embalagem não são notas olfativas.
        var hay = normTxt(p.n.split(" · ")[0] + " " + (p.desc || ""));
        var tags = [];
        Object.keys(TAG_WORDS).forEach(function (tag) {
          if (TAG_WORDS[tag].some(function (w) { return hay.indexOf(w) !== -1; })) tags.push(tag);
        });
        var name = normTxt(p.n);
        KNOWN_TAGS.forEach(function (pair) {
          if (name.indexOf(pair[0]) !== -1) pair[1].forEach(function (t) { if (tags.indexOf(t) === -1) tags.push(t); });
        });
        p._tags = tags;
        return tags;
      }
      function profileLabel(p) {
        if (p.g !== "perfumes" && p.g !== "splash") return "";
        return tagsOf(p).slice(0, 3).map(function (t) { return TAG_LABELS[t]; }).join(" · ");
      }
      function genderOf(p) {
        var hay = normTxt(p.n + " " + (p.desc || ""));
        var fem = /\bfeminino\b|\bfeminina\b|for women|pour femme|\bwomen\b/.test(hay);
        var masc = /\bmasculino\b|\bmasculina\b|for men|pour homme|\bmen\b|\bman\b/.test(hay);
        if (fem && !masc) return "feminino";
        if (masc && !fem) return "masculino";
        return "";
      }
      function isGiftable(p) {
        var name = normTxt(p.n), cat = normTxt(primaryCat(p));
        if (/tester|amassad|sem caixa|sem plastico|caixa aberta|outlet|decante|tubete/.test(name + " " + cat)) return false;
        if (name.indexOf("kit") !== -1) return true;
        if (p.g !== "perfumes") return false;
        return p.v >= 28;
      }
      // Faixa interna de preço (v) calibrada pelos valores reais da loja:
      // até R$ 300 ≈ v 49 (ex.: Yara Tous); R$ 330 ≈ v 56; R$ 350 ≈ v 62.
      var BUDGET_ANCHORS = [[80, 4], [150, 20], [200, 30], [260, 36], [300, 49], [330, 56], [350, 62], [400, 72], [500, 85], [700, 100], [1000, 115]];
      function budgetMaxV(budget) {
        if (!budget) return 999;
        if (budget < BUDGET_ANCHORS[0][0]) return -1;
        for (var i = 0; i < BUDGET_ANCHORS.length; i++) {
          if (budget <= BUDGET_ANCHORS[i][0]) {
            if (!i) return BUDGET_ANCHORS[0][1];
            var a = BUDGET_ANCHORS[i - 1], b = BUDGET_ANCHORS[i];
            return Math.floor(a[1] + (b[1] - a[1]) * (budget - a[0]) / (b[0] - a[0]));
          }
        }
        return 999;
      }
      var INTENT_WORDS = {
        doce: "doce", adocicado: "doce", gourmand: "doce", baunilha: "doce", caramelo: "doce",
        floral: "floral", flor: "floral", flores: "floral", rosa: "floral",
        fresco: "fresco", fresca: "fresco", citrico: "fresco", leve: "fresco",
        frutado: "frutado", fruta: "frutado",
        amadeirado: "amadeirado", madeira: "amadeirado", oud: "amadeirado",
        especiado: "especiado", oriental: "especiado", marcante: "especiado",
        musk: "musk", almiscar: "musk"
      };
      var STOP_WORDS = ["perfume", "perfumes", "cheiro", "fragrancia", "quero", "queria", "um", "uma", "para", "pra", "pro", "de", "do", "da", "com", "que", "me", "mostra", "mostrar", "busca", "buscar", "ate", "maximo", "abaixo", "reais", "real", "r$", "bem", "muito", "algo", "tipo"];
      function parseSmart(raw) {
        var q = normTxt(raw).trim();
        var smart = { active: !!q, intent: false, tags: [], gift: false, kit: false, gender: "", budget: 0, maxV: 999, tokens: [], labels: [] };
        if (!q) return smart;
        var rest = " " + q.replace(/^ref(?:erencia)?[. ]+/, "").replace(/(\d)\.(?=\d{3}\b)/g, "$1") + " ";
        var m = rest.match(/(?:ate|maximo de|maximo|abaixo de|menos de|no maximo)\s*(?:r\$)?\s*(\d{2,4}(?:[.,]\d{1,2})?)/)
             || rest.match(/(?:r\$)\s*(\d{2,4}(?:[.,]\d{1,2})?)/)
             || rest.match(/(\d{3,4})\s*(?:reais|real)\b/);
        if (m) {
          smart.budget = Math.round(parseFloat(m[1].replace(",", ".")));
          smart.maxV = budgetMaxV(smart.budget);
          smart.labels.push("até R$ " + fmt(smart.budget) + " (estimativa)");
          rest = rest.replace(m[0], " ");
        }
        if (/\bbarato\b|\beconomico\b|\bpromocao\b/.test(rest) && !smart.budget) { smart.budget = 200; smart.maxV = budgetMaxV(200); smart.labels.push("faixa econômica estimada"); }
        if (/presente|presentear|aniversario|natal|dia das maes|namorada|namorado/.test(rest)) { smart.gift = true; smart.labels.push("para presente"); }
        if (/\bkit\b|\bkits\b/.test(rest)) { smart.kit = true; smart.labels.push("kit"); }
        if (/\bfeminino\b|\bfeminina\b|\bmulher\b|\bela\b|\bmenina\b/.test(rest)) { smart.gender = "feminino"; smart.labels.push("feminino"); }
        if (/\bmasculino\b|\bmasculina\b|\bhomem\b|\bele\b|\bmenino\b/.test(rest)) { smart.gender = "masculino"; smart.labels.push("masculino"); }
        rest.split(/[^a-z0-9]+/).forEach(function (tok) {
          if (!tok) return;
          if (tok === "rosa" && /\b(infinity|musamam|tampa|frasco|cor)\b/.test(rest)) { smart.tokens.push(tok); return; }
          if (Object.prototype.hasOwnProperty.call(INTENT_WORDS, tok)) {
            var tag = INTENT_WORDS[tok];
            if (smart.tags.indexOf(tag) === -1) { smart.tags.push(tag); smart.labels.push(TAG_LABELS[tag].toLowerCase()); }
            return;
          }
          if (STOP_WORDS.indexOf(tok) !== -1) return;
          if (["presente","presentear","aniversario","natal","ela","ele","menina","menino","namorada","namorado","kit","kits","feminino","feminina","masculino","masculina","mulher","homem","barato","economico","promocao","menos","abaixo","maximo","r"].indexOf(tok) !== -1) return;
          smart.tokens.push(tok); // numeros ficam: "212" busca 212
        });
        smart.intent = !!(smart.tags.length || smart.gift || smart.kit || smart.gender || smart.budget);
        return smart;
      }
      function smartMatch(p, smart) {
        if (!smart.active) return true;
        if (smart.budget && (!Number.isFinite(p.v) || p.v > smart.maxV)) return false;
        if (smart.kit && normTxt(p.n).indexOf("kit") === -1) return false;
        if (smart.gift && !isGiftable(p)) return false;
        if (smart.gender && genderOf(p) !== smart.gender &&
            !/\bunissex\b/.test(normTxt(p.n + " " + (p.desc || "")))) return false;
        if (smart.tags.length) {
          var tags = tagsOf(p);
          if (!smart.tags.every(function (t) { return tags.indexOf(t) !== -1; })) return false;
        }
        if (smart.tokens.length) {
          var hay = p._hay || (p._hay = normTxt(p.n + " " + (p.desc || "") + " " + catsOf(p).join(" ") + " " + cardCat(p) + " " + p.id));
          if (!smart.tokens.every(function (t) { return hay.indexOf(t) !== -1; })) return false;
        }
        return true;
      }
      function smartScore(p, smart) {
        var score = 0;
        var tags = tagsOf(p);
        smart.tags.forEach(function (t) { if (tags.indexOf(t) !== -1) score += 3; });
        if (smart.gift && normTxt(p.n).indexOf("kit") !== -1) score += 4;
        if (smart.gender && genderOf(p) === smart.gender) score += 3;
        if (p._best) score += 2;
        var nm = normTxt(p.n), ct = normTxt(primaryCat(p));
        if (/decante|miniatura|tubete|tester|caixa amassada/.test(nm + " " + ct)) score -= 4;
        if (smart.gift && /imitacao|contratipo/.test(nm + " " + ct)) score -= 2;
        if (p.g === "perfumes" && p.v >= 28) score += 2;
        if (primaryCat(p) === ARAB || primaryCat(p) === "PERFUME ORIGINAL 100%") score += 1;
        if (smart.budget) score += Math.min(p.v, smart.maxV) / 25;
        smart.tokens.forEach(function (t) { if (normTxt(p.n).indexOf(t) !== -1) score += 2; });
        return score;
      }
      function updateSmartUI(smart) {
        var el = document.getElementById("smartsummary");
        var panel = document.getElementById("categorypanel");
        panel.hidden = favMode;
        document.getElementById("categorylabel").textContent = activeLabel();
        document.getElementById("searchall").hidden = !favMode && activeMode === "all";
        if (favMode) {
          el.textContent = favOrder.length ? "Mostrando seus favoritos. Toque no coração de um produto para tirar da lista." : "Você ainda não favoritou nada. Toque no coração de um produto para guardar aqui.";
        } else if (smart.budget && smart.maxV < 0) {
          el.textContent = "Sem estimativas para essa faixa. Consulte a loja para conferir opções nesse valor.";
        } else if (smart.budget || sortMode.indexOf("preco-") === 0) {
          el.textContent = "Faixas de preço aproximadas. Confirme o valor com a loja antes de pedir.";
        } else if (smart.active && activeMode !== "all") {
          el.textContent = "Filtro ativo: " + activeLabel() + ".";
        } else {
          el.textContent = "";
        }
        el.hidden = !el.textContent;
        var bar = document.getElementById("favbar");
        bar.hidden = !favMode;
        if (favMode) {
          document.getElementById("favwhats").hidden = !favOrder.length;
          document.getElementById("favbartext").textContent = "Meus favoritos · " + favOrder.length + (favOrder.length === 1 ? " produto" : " produtos");
          var lines = ["Olá! Separei meus favoritos no site da Dantas Beauty:", ""];
          favOrder.forEach(function (id) { var p=PRODUCTS_BY_ID[id]; lines.push("• " + p.n + " (Ref. " + p.id + ")"); });
          lines.push("", "Pode me passar os valores e a disponibilidade?");
          document.getElementById("favwhats").href = "https://wa.me/" + WHATS + "?text=" + encodeURIComponent(lines.join("\n"));
        }
      }
      function runSmartSearch(text) {
        sortMode = "relevancia"; sortSelect.value = "relevancia";
        searchInput.value = text;
        setCategory("");
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
      }
      document.querySelectorAll("[data-smart]").forEach(function (b) {
        b.addEventListener("click", function () { runSmartSearch(b.getAttribute("data-smart")); });
      });
      document.getElementById("allkits").addEventListener("click", function () { runSmartSearch("kit"); });
      document.getElementById("giftsearch").addEventListener("click", function () { runSmartSearch("para presente até R$ 300"); });

      /* Favoritos (só nesta visita, igual ao carrinho) */
      function isFav(id) { return !!favs[id]; }
      function renderFavCount() {
        var el = document.getElementById("favcount");
        el.textContent = favOrder.length;
        el.hidden = !favOrder.length;
        syncBottomNav(); document.getElementById("favchip").textContent = "Favoritos" + (favOrder.length ? " (" + favOrder.length + ")" : "");
      }
      function refreshToolButtons() {
        document.querySelectorAll("[data-fav]").forEach(function (b) {
          var id = b.getAttribute("data-fav");
          b.setAttribute("aria-pressed", isFav(id));
          b.setAttribute("aria-label", (isFav(id) ? "Tirar " : "Favoritar ") + PRODUCTS_BY_ID[id].n);
        });
        document.querySelectorAll("[data-compare]").forEach(function (b) {
          var id = b.getAttribute("data-compare");
          b.setAttribute("aria-pressed", inCompare(id));
          b.setAttribute("aria-label", (inCompare(id) ? "Tirar " : "Comparar ") + PRODUCTS_BY_ID[id].n);
        });
      }
      function toggleFav(id) {
        if (favs[id]) {
          delete favs[id];
          favOrder = favOrder.filter(function (x) { return x !== id; });
          toast("Tirado dos favoritos");
        } else {
          favs[id] = true;
          favOrder.push(id);
          toast("Salvo nos favoritos ♥");
        }
        saveFavs();
        renderFavCount();
        refreshToolButtons();
        if (favMode) resetAndRender();
      }
      function showFavs() {
        favMode = true;
        searchInput.value = "";
        resetAndRender();
        document.getElementById("catalogo").scrollIntoView({ behavior: "smooth" });
      }
      document.getElementById("favopen").addEventListener("click", showFavs);
      document.getElementById("favchip").addEventListener("click", showFavs);
      document.getElementById("favback").addEventListener("click", function () {
        searchInput.value = "";
        setCategory("");
      });

      /* Comparar 2 perfumes */
      function inCompare(id) { return compareList.indexOf(id) !== -1; }
      function renderCompareBar() {
        var bar = document.getElementById("comparebar");
        bar.hidden = !compareList.length;
        document.body.classList.toggle("comparing", !bar.hidden);
        if (!compareList.length) return;
        function shortName(p) {
          var n = p.n.replace(/^(Perfume Árabe Original|Perfume Árabe|Perfume Feminino|Perfume Masculino|Perfume Original|Lattafa|Armaf)\s+/i, "");
          return n.length > 22 ? n.slice(0, 22).trim() + "…" : n;
        }
        document.getElementById("comparetext").textContent = compareList.length === 1
          ? shortName(PRODUCTS_BY_ID[compareList[0]]) + " · escolha mais 1"
          : shortName(PRODUCTS_BY_ID[compareList[0]]) + " × " + shortName(PRODUCTS_BY_ID[compareList[1]]);
        document.getElementById("compareopen").disabled = compareList.length < 2;
      }
      function toggleCompare(id) {
        if (inCompare(id)) {
          compareList = compareList.filter(function (x) { return x !== id; });
        } else {
          if (compareList.length >= 2) compareList.shift();
          compareList.push(id);
          toast(compareList.length === 1 ? "Agora escolha o segundo perfume para comparar" : "Pronto! Toque em Comparar aqui embaixo");
        }
        refreshToolButtons();
        renderCompareBar();
      }
      function compareColHTML(p) {
        var rows = [
          ["Categoria", prettyCat(primaryCat(p))],
          ["Perfil", profileLabel(p) || "—"],
          ["Para quem", genderOf(p) ? (genderOf(p) === "feminino" ? "Feminino" : "Masculino") : "Unissex / não informado"],
          ["Descrição", p.desc || "—"],
          ["Valor", "Confirmado na conversa, no WhatsApp ou no direct"]
        ];
        return '<div class="compare-col">' +
          '<div class="thumb"><span class="ph">' + PH_ICON + '<span class="ph-txt">Carregando foto…</span></span>' +
          '<img src="' + IMG_BASE + p.i + '" alt="Foto de ' + esc(p.n) + '" loading="lazy" decoding="async" referrerpolicy="no-referrer" data-thumb="1" /></div>' +
          "<h3>" + esc(p.n) + "</h3>" +
          '<dl class="compare-rows">' + rows.map(function (r) {
            return "<div><dt>" + r[0] + "</dt><dd>" + esc(r[1]) + "</dd></div>";
          }).join("") + "</dl>" +
          '<button class="btn btn-gold add-btn' + (cartQty(p.id) ? " in-cart" : "") + '" type="button" data-add="' + p.id + '" style="width:100%">' + addLabel(p) + "</button>" +
        "</div>";
      }
      function openCompare() {
        if (compareList.length < 2) return;
        document.getElementById("comparecols").innerHTML = compareList.map(function (id) { return compareColHTML(PRODUCTS_BY_ID[id]); }).join("");
        document.getElementById("compareoverlay").hidden = false;
        document.body.classList.add("no-scroll");
        document.getElementById("compareclose").focus();
      }
      function closeCompare() {
        document.getElementById("compareoverlay").hidden = true;
        document.body.classList.remove("no-scroll");
      }
      document.getElementById("compareopen").addEventListener("click", openCompare);
      document.getElementById("compareclose").addEventListener("click", closeCompare);
      document.getElementById("compareclear").addEventListener("click", function () {
        compareList = [];
        refreshToolButtons();
        renderCompareBar();
      });
      document.getElementById("compareoverlay").addEventListener("click", function (e) {
        if (e.target === this) closeCompare();
      });
      document.addEventListener("keydown", function (e) {
        if (e.key === "Escape" && !document.getElementById("compareoverlay").hidden) closeCompare();
      });

      /* Curadoria: mais procurados + kits presente */
      function findByName(name) {
        for (var i = 0; i < PRODUCTS.length; i++) if (PRODUCTS[i].n === name) return PRODUCTS[i];
        return null;
      }
      var BEST_NAMES = [
        "Perfume Feminino Lattafa Yara Tous EDP 100 ml",
        "Perfume Árabe Original Lattafa Eclaire",
        "Lattafa Angham Perfume Árabe 100 ml",
        "Lattafa Ameerat Al Arab Eau de Parfum 100 ml Asdaaf",
        "Perfume Árabe Original Lattafa Khamrah Masculino",
        "Lattafa Asad 100 ml",
        "Perfume Árabe Armaf Club de Nuit Intense Men 105 ml",
        "Perfume Árabe Original Lattafa Teriaq"
      ];
      var KIT_NAMES = [
        "Kit Lattafa Yara 100 ml + 20 ml",
        "Kit Lattafa Eclair",
        "Kit Lattafa Khamrah",
        "Kit Lattafa Asad 4 Peças 25 ml"
      ];
      BEST_NAMES.forEach(function (n) { var p = findByName(n); if (p) p._best = true; });
      function renderCurated() {
        var best = BEST_NAMES.map(findByName).filter(Boolean);
        document.getElementById("bestgrid").innerHTML = best.map(function (p, i) { return cardHTML(p, i); }).join("");
        var kits = KIT_NAMES.map(findByName).filter(Boolean);
        document.getElementById("kitgrid").innerHTML = kits.map(function (p, i) { return cardHTML(p, i); }).join("");
      }

      /* Quiz: qual perfume combina */
      var QUIZ = [
        { q: "É para quem?", opts: [
          ["Para mim, mulher", "Quero um perfume para o meu estilo", { gender: "feminino" }],
          ["Para mim, homem", "Quero um perfume para o meu estilo", { gender: "masculino" }],
          ["Presente para ela", "Para uma mulher especial", { gender: "feminino", gift: true }],
          ["Presente para ele", "Para um homem especial", { gender: "masculino", gift: true }]
        ]},
        { q: "Que cheiro você mais gosta?", opts: [
          ["Doce e marcante", "Baunilha, caramelo, aquele cheiro que abraça", { tag: "doce" }],
          ["Floral delicado", "Rosas e flores, elegante e feminino", { tag: "floral" }],
          ["Fresco e leve", "Cítrico, limpo, cara de banho tomado", { tag: "fresco" }],
          ["Amadeirado intenso", "Madeiras e oud, presença forte", { tag: "amadeirado" }]
        ]},
        { q: "Para qual ocasião?", opts: [
          ["Dia a dia", "Para usar sempre, sem pesar", { occasion: "dia" }],
          ["Noite e festa", "Para chegar chegando", { occasion: "noite" }],
          ["Trabalho", "Elegante e sem exagero", { occasion: "trabalho" }],
          ["Presente especial", "Para impressionar quem recebe", { occasion: "presente", gift: true }]
        ]},
        { q: "Qual intensidade?", opts: [
          ["Suave", "Só quem chega perto sente", { intensity: "suave" }],
          ["Moderada", "Equilíbrio, sem enjoar", { intensity: "moderada" }],
          ["Bem marcante", "Quero deixar rastro por onde passo", { intensity: "marcante" }],
          ["Tanto faz", "Confio na indicação da loja", { intensity: "" }]
        ]}
      ];
      var quizStep = 0, quizAnswers = [];
      function renderQuiz() {
        var box = document.getElementById("quizbox");
        if (quizStep >= QUIZ.length) { renderQuizResult(box); return; }
        var item = QUIZ[quizStep];
        box.innerHTML =
          '<p class="quiz-progress">Pergunta ' + (quizStep + 1) + " de " + QUIZ.length + "</p>" +
          '<p class="quiz-q">' + esc(item.q) + "</p>" +
          '<div class="quiz-opts">' + item.opts.map(function (o, i) {
            return '<button class="quiz-opt" type="button" data-quiz="' + i + '"><strong>' + esc(o[0]) + "</strong><span>" + esc(o[1]) + "</span></button>";
          }).join("") + "</div>" +
          (quizStep ? '<div class="quiz-nav"><button class="btn btn-ghost btn-sm" type="button" id="quizback">Voltar</button></div>' : "");
        box.querySelectorAll("[data-quiz]").forEach(function (b) {
          b.addEventListener("click", function () {
            quizAnswers[quizStep] = item.opts[Number(b.getAttribute("data-quiz"))][2];
            quizStep++;
            renderQuiz();
          });
        });
        var back = document.getElementById("quizback");
        if (back) back.addEventListener("click", function () { quizStep--; renderQuiz(); });
      }
      function quizPicks() {
        var a = {};
        quizAnswers.forEach(function (x) { Object.keys(x).forEach(function (k) { a[k] = x[k]; }); });
        var scored = PRODUCTS.filter(function (p) {
          if (p.g !== "perfumes") return false;
          var name = normTxt(p.n), cat = normTxt(primaryCat(p));
          if (/tester|caixa amassada|decante|tubete|miniatura|15 ml|25 ml|30 ml/.test(name + " " + cat)) return false;
          return p.v >= 28 && p.v <= 78;
        }).map(function (p) {
          var score = 0;
          var tags = tagsOf(p);
          if (a.tag && tags.indexOf(a.tag) !== -1) score += 5;
          if (a.tag === "doce" && tags.indexOf("especiado") !== -1) score += 1;
          if (a.gender && genderOf(p) === a.gender) score += 4;
          if (a.gender && genderOf(p) && genderOf(p) !== a.gender) score -= 8;
          if (a.gift && isGiftable(p)) score += 2;
          if (a.gift && normTxt(p.n).indexOf("kit") !== -1) score += 3;
          if (a.occasion === "noite" && (tags.indexOf("doce") !== -1 || tags.indexOf("especiado") !== -1)) score += 2;
          if (a.occasion === "dia" && tags.indexOf("fresco") !== -1) score += 2;
          if (a.occasion === "trabalho" && tags.indexOf("fresco") !== -1) score += 1;
          if (a.intensity === "marcante" && p.v >= 45) score += 2;
          if (a.intensity === "suave" && p.v <= 45) score += 2;
          if (p._best) score += 3;
          return { p: p, score: score };
        }).sort(function (x, y) { return y.score - x.score || byName(x.p, y.p); });
        var picks = [], seen = {};
        scored.forEach(function (x) {
          if (picks.length >= 3) return;
          var key = normTxt(x.p.n).replace(/perfume|arabe|original|lattafa|100 ml|edp/g, "").trim().split(/\s+/).slice(0, 2).join(" ");
          if (seen[key]) return;
          seen[key] = true;
          picks.push(x.p);
        });
        return picks;
      }
      function renderQuizResult(box) {
        var picks = quizPicks();
        var lines = ["Olá! Fiz o quiz no site da Dantas Beauty e deu estes perfumes:", ""];
        picks.forEach(function (p) { lines.push("• " + p.n + " (Ref. " + p.id + ")"); });
        lines.push("", "Pode me passar os valores e a disponibilidade?");
        box.innerHTML =
          '<p class="quiz-progress">Resultado do quiz</p>' +
          '<p class="quiz-q">Estes combinam com você</p>' +
          '<div class="quiz-result-grid">' + picks.map(function (p, i) { return cardHTML(p, i); }).join("") + "</div>" +
          '<div class="quiz-nav">' +
            '<a class="btn btn-whats" href="https://wa.me/' + WHATS + "?text=" + encodeURIComponent(lines.join("\n")) + '" target="_blank" rel="noopener">Enviar resultado no WhatsApp</a>' +
            '<button class="btn btn-ghost" type="button" id="quizagain">Refazer o quiz</button>' +
          "</div>";
        document.getElementById("quizagain").addEventListener("click", function () {
          quizStep = 0; quizAnswers = []; renderQuiz();
        });
        refreshToolButtons();
        updateAddButtons();
      }


      /* Navegação compacta */
      var menuButton = document.getElementById("navtoggle");
      var menu = document.getElementById("mainnav");
      function setMenu(open) {
        menuButton.setAttribute("aria-expanded", String(open));
        menu.classList.toggle("expanded", open);
      }
      menuButton.addEventListener("click", function () {
        setMenu(menuButton.getAttribute("aria-expanded") !== "true");
      });
      document.addEventListener("click", function (event) {
        if (!menuButton.contains(event.target)) setMenu(false);
      });
      document.addEventListener("keydown", function (event) {
        if (event.key === "Escape" && menuButton.getAttribute("aria-expanded") === "true") {
          setMenu(false);
          menuButton.focus();
        }
      });
      // Sair dos favoritos também deve restaurar a lista e o filtro visível.
      function leaveFavorites() {
        if (!favMode) return;
        searchInput.value = "";
        setCategory("");
      }
      document.querySelectorAll('a[href="#catalogo"], a[href="#inicio"]').forEach(function (link) {
        link.addEventListener("click", leaveFavorites);
      });

      /* Barra inferior + instalar app + service worker */
      function syncBottomNav(){
        var cc=document.getElementById("bncartcount"), fc=document.getElementById("bnfavcount");
        if(cc){ var t=cartTotal(); cc.textContent=t; cc.hidden=!t; }
        if(fc){ fc.textContent=favOrder.length; fc.hidden=!favOrder.length; }
        document.querySelectorAll("[data-nav]").forEach(function(b){
          var cur=b.getAttribute("data-nav")==="favoritos" && favMode;
          if(cur) b.setAttribute("aria-current","page"); else b.removeAttribute("aria-current");
        });
      }
      document.querySelectorAll("[data-nav]").forEach(function(b){
        b.addEventListener("click",function(){
          var v=b.getAttribute("data-nav");
          if(v==="inicio"){ leaveFavorites(); document.getElementById("inicio").scrollIntoView({behavior:"smooth"}); syncBottomNav(); }
          else if(v==="catalogo"){ leaveFavorites(); document.getElementById("catalogo").scrollIntoView({behavior:"smooth"}); }
          else if(v==="favoritos"){ showFavs(); }
          else if(v==="carrinho"){ openCart(); }
        });
      });
      var deferredInstall=null;
      var installBtn=document.getElementById("installbtn");
      function isStandalone(){ return window.matchMedia("(display-mode: standalone)").matches || window.navigator.standalone===true; }
      function isIOS(){ return /iphone|ipad|ipod/i.test(navigator.userAgent); }
      function refreshInstallBtn(){ if(installBtn) installBtn.classList.toggle("show", !isStandalone() && (!!deferredInstall || isIOS())); }
      window.addEventListener("beforeinstallprompt",function(e){ e.preventDefault(); deferredInstall=e; refreshInstallBtn(); });
      window.addEventListener("appinstalled",function(){ deferredInstall=null; refreshInstallBtn(); toast("Aplicativo instalado ✓"); });
      if(installBtn) installBtn.addEventListener("click",function(){
        if(deferredInstall){ deferredInstall.prompt(); deferredInstall.userChoice.then(function(){ deferredInstall=null; refreshInstallBtn(); }); }
        else { document.getElementById("iosinstall").hidden=false; }
      });
      var iosClose=document.getElementById("iosclose");
      if(iosClose) iosClose.addEventListener("click",function(){ document.getElementById("iosinstall").hidden=true; });
      refreshInstallBtn();
      if("serviceWorker" in navigator && window.isSecureContext){
        window.addEventListener("load",function(){
          navigator.serviceWorker.register("sw.js").then(function(reg){
            reg.addEventListener("updatefound",function(){
              var nw=reg.installing;
              if(nw) nw.addEventListener("statechange",function(){
                if(nw.state==="installed" && navigator.serviceWorker.controller) toast("Nova versão do aplicativo disponível. Feche e abra de novo para atualizar.");
              });
            });
          }).catch(function(){});
        });
      }
      document.addEventListener("load",function(e){ var t=e.target; if(t&&t.tagName==="IMG"&&t.getAttribute("data-thumb")==="1") imgOk(t); },true);
      document.addEventListener("error",function(e){ var t=e.target; if(t&&t.tagName==="IMG"){ if(t.getAttribute("data-thumb")==="1") imgFail(t); else if(t.getAttribute("data-thumb")==="cart") t.style.display="none"; } },true);

      function initCatalog(data){
        PRODUCTS=data.produtos||[]; CATEGORIES=data.categorias||[]; TOTAL_CATALOGO=data.total||PRODUCTS.length;
        document.getElementById("catalogtotal").textContent = fmt(PRODUCTS.length) + " produtos";
        var arab = CATEGORIES.find(function (c) { return c.n === ARAB; });
        document.getElementById("arabcount").textContent = arab ? fmt(arab.q) + " produtos" : "Perfumes árabes";
        PRODUCTS_BY_ID={};
        PRODUCTS.forEach(function(p){ PRODUCTS_BY_ID[p.id]=p; });
        BEST_NAMES.forEach(function(n){ var p=findByName(n); if(p) p._best=true; });
        loadPersisted();
        renderCurated(); renderQuiz(); renderFavCount(); renderChips(); render(); renderCart(); syncBottomNav();
        var sp=document.getElementById("splash"); if(sp){ sp.classList.add("gone"); setTimeout(function(){ sp.remove(); },450); }
      }
      fetch("assets/data/catalogo.json").then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); })
        .then(initCatalog)
        .catch(function(){
          var sp=document.getElementById("splash"); if(sp) sp.remove();
          grid.innerHTML=""; empty.style.display="block";
          empty.innerHTML="<strong>Não consegui carregar o catálogo.</strong><br>Confira sua internet e recarregue a página, ou chame a loja no WhatsApp.";
        });
      window.DB={parseSmart:parseSmart,budgetMaxV:budgetMaxV,smartMatch:smartMatch,applyFilters:applyFilters,setCategory:setCategory,toggleFav:toggleFav,addToCart:addToCart,cartMessage:cartMessage,getProducts:function(){return PRODUCTS;},getList:function(){return currentList;},setSort:function(v){sortMode=v;},setSearch:function(v){searchInput.value=v;}};
    