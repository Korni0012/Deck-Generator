// Ładowanie pliku cards.json raz na początku i trzymanie w pamięci
fetch('cards.json')
    .then(resp => resp.json())
    .then(data => {
        const cards = data.cards || [];

        // renderowanie checkboxów jeśli kontenery istnieją
        const renderList = (items, selector, label) => {
            const container = document.querySelector(selector);
            if (!container) return;
            container.innerHTML = items.map(it => `
                <div class="checkbox-item">
                    <input type="checkbox" id="check-${label}-${it}" value="${it}">
                    <label for="check-${label}-${it}">${it}</label>
                </div>
            `).join('');
        };

        // Zbiera unikalne wartości kosztu, typu, specyfikacji
        const costs = Array.from(new Set(cards.map(c => c.wartość))).sort((a,b)=>a-b);
        const types = Array.from(new Set(cards.map(c => c.typ))).sort();
        const specs = Array.from(new Set(cards.flatMap(c => c.specyfikacja))).sort();

        // Wyrenderuj trzy kolumny, jeśli ich kontenery istnieją
        renderList(costs, '#checkboxes-value', 'value');
        renderList(types, '#checkboxes-type', 'type');
        renderList(specs, '#checkboxes-spec', 'spec');

        // znajdź element <select>
        const cardsList = document.querySelector('#cards-list');
        if (cardsList) {
            // dodaj każdą kartę jako <option>
            cards.forEach(card => {
                const opt = document.createElement('option');
                opt.value = card.nazwa;
                opt.textContent = card.nazwa;
                cardsList.appendChild(opt);
            });
        }

        // przygotowanie elementów interfejsu
        const drawBtn = document.querySelector('.button');
        const poleNodes = Array.from(document.querySelectorAll('.pole'));

        // komunikat o za małej liczbie kart
        let messageEl = document.querySelector('#draw-message');
        if (!messageEl) {
            const uklad = document.querySelector('.uklad_deck');
            if (uklad) {
                messageEl = document.createElement('div');
                messageEl.id = 'draw-message';
                messageEl.style.color = '#222';
                messageEl.style.fontSize = "48px";
                messageEl.style.position = 'absolute';
                messageEl.style.top = '33%';
                messageEl.style.left = '50%';
                messageEl.style.transform = 'translateX(-50%)';
                messageEl.style.zIndex = '1000';
                messageEl.style.background = 'rgba(155, 155, 155, 0.9)';
                messageEl.style.padding = '35px';
                messageEl.style.borderRadius = '15px';
                messageEl.style.textAlign = 'center';
                messageEl.style.boxShadow = '0 0 10px rgba(0,0,0,0.9)';

                messageEl.style.display = 'none';
                uklad.insertBefore(messageEl, uklad.firstChild);
            }
        }

        // pobierz zaznaczone wartości z kontenera
        // zwraca tablicę stringów
        const getChecked = (containerSelector) => {
            const container = document.querySelector(containerSelector);
            if (!container) return [];
            return Array.from(container.querySelectorAll('input[type="checkbox"]:checked')).map(cb => cb.value);
        };

        // filtrowanie kart na podstawie wybranych filtrów
        const filterCards = () => {
            const selCosts = getChecked('#checkboxes-value').map(v => Number(v));
            const selTypes = getChecked('#checkboxes-type');
            const selSpecs = getChecked('#checkboxes-spec');

            // Jeśli nie zaznaczono żadnych filtrów zwróci wszystkie karty
            if (!selCosts.length && !selTypes.length && !selSpecs.length) return cards.slice();

            return cards.filter(card => {
                // filtr kosztu: jeśli coś zaznaczono, karta musi pasować
                if (selCosts.length && !selCosts.includes(card.wartość)) return false;
                // filtr typu
                if (selTypes.length && !selTypes.includes(card.typ)) return false;
                // filtr specyfikacji: karta musi mieć conajmniej jedną pasującą cechę
                if (selSpecs.length && !card.specyfikacja.some(s => selSpecs.includes(s))) return false;
                return true;
            });
        };

        // tasowanie Fishera-Yatesa służy do losowego ułożenia tablicy
        const shuffle = arr => {
            const a = arr.slice();
            for (let i = a.length - 1; i > 0; i--) {
                const j = Math.floor(Math.random() * (i + 1));
                [a[i], a[j]] = [a[j], a[i]];
            }
            return a;
        };

        // główna funkcja losowania talii
        const drawDeck = () => {
            // na początku zawsze ukrywa komunikat
            if (messageEl) {
                messageEl.textContent = '';
                messageEl.style.display = 'none';
            }

            const matched = filterCards();

            // jeśli kart jest mniej niż 8 pokaże komunikat
            if (matched.length < 8) {
                if (messageEl) {
                    messageEl.textContent = `Za mało pasujących kart!`;
                    messageEl.style.display = 'block';
                } else {
                    alert(`Za mało pasujących kart!`);
                }
                poleNodes.forEach(p => p.innerHTML = '');
                return;
            }

            // jeśli kart jest wystarczająco dużo komunikat zostaje ukryty
            const chosen = shuffle(matched).slice(0, 8);

            for (let i = 0; i < poleNodes.length; i++) {
                const node = poleNodes[i];
                const card = chosen[i];
                if (!node) continue;
                if (card) {
                    node.innerHTML = `<div class="card-name">${card.nazwa.replace(/_/g, ' ')}</div>`;
                } else {
                    node.innerHTML = '';
                }
            }
        };

        // Podłączenie zdarzenie kliknięcia przycisku do funkcji drawDeck
        if (drawBtn) drawBtn.addEventListener('click', drawDeck);
    })
    // Obsługa błędu ładowania pliku cards.json
    .catch(err => console.error('Błąd ładowania cards.json:', err));
