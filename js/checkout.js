// GUSTAVE - Checkout Page JavaScript

document.addEventListener('DOMContentLoaded', function() {
    // Dynamic year in footer
    const yearEl = document.getElementById('currentYear');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    // Load ticket prices from Firebase
    loadTicketPrices();

    const ticketCards = document.querySelectorAll('.ticket-card');
    const summaryItems = document.getElementById('summaryItems');
    const subtotalEl = document.getElementById('subtotal');
    const feesEl = document.getElementById('fees');
    const totalEl = document.getElementById('total');
    const payAmountEl = document.getElementById('payAmount');
    const payButton = document.querySelector('.btn-pay');
    const paymentForm = document.getElementById('paymentForm');

    const tickets = {
        'ticket-solo': { name: 'Place Individuelle', price: 85, qty: 0 },
        'ticket-duo': { name: 'Duo Complice', price: 150, qty: 0 },
        'ticket-table': { name: 'Table Privée', price: 350, qty: 0 }
    };

    // Initialize quantity buttons
    ticketCards.forEach(card => {
        const minusBtn = card.querySelector('.qty-btn.minus');
        const plusBtn = card.querySelector('.qty-btn.plus');
        const input = card.querySelector('.qty-input');
        const ticketId = input.id;

        minusBtn.addEventListener('click', () => {
            let value = parseInt(input.value) || 0;
            if (value > 0) {
                input.value = value - 1;
                tickets[ticketId].qty = value - 1;
                updateSummary();
            }
        });

        plusBtn.addEventListener('click', () => {
            let value = parseInt(input.value) || 0;
            const max = parseInt(input.max) || 10;
            if (value < max) {
                input.value = value + 1;
                tickets[ticketId].qty = value + 1;
                updateSummary();
            }
        });

        input.addEventListener('change', () => {
            let value = parseInt(input.value) || 0;
            const max = parseInt(input.max) || 10;
            value = Math.max(0, Math.min(value, max));
            input.value = value;
            tickets[ticketId].qty = value;
            updateSummary();
        });
    });

    function updateSummary() {
        let subtotal = 0;
        let hasItems = false;
        let itemsHtml = '';

        for (const [id, ticket] of Object.entries(tickets)) {
            if (ticket.qty > 0) {
                hasItems = true;
                const itemTotal = ticket.price * ticket.qty;
                subtotal += itemTotal;
                itemsHtml += `
                    <div class="summary-item">
                        <span class="item-name">${ticket.name} x${ticket.qty}</span>
                        <span class="item-price">${itemTotal}€</span>
                    </div>
                `;
            }
        }

        if (hasItems) {
            summaryItems.innerHTML = itemsHtml;
        } else {
            summaryItems.innerHTML = '<p class="empty-cart">Aucun billet sélectionné</p>';
        }

        const fees = hasItems ? Math.round(subtotal * 0.05) : 0; // 5% service fee
        const total = subtotal + fees;

        subtotalEl.textContent = subtotal + '€';
        feesEl.textContent = fees + '€';
        totalEl.textContent = total + '€';
        payAmountEl.textContent = total + '€';

        // Enable/disable pay button
        payButton.disabled = !hasItems;
    }

    // Format card number input
    const cardInput = document.getElementById('cardNumber');
    if (cardInput) {
        cardInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\s/g, '').replace(/\D/g, '');
            value = value.match(/.{1,4}/g)?.join(' ') || value;
            e.target.value = value.substring(0, 19);
        });
    }

    // Format expiry input
    const expiryInput = document.getElementById('expiry');
    if (expiryInput) {
        expiryInput.addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            if (value.length >= 2) {
                value = value.substring(0, 2) + '/' + value.substring(2, 4);
            }
            e.target.value = value;
        });
    }

    // Format CVV input
    const cvvInput = document.getElementById('cvv');
    if (cvvInput) {
        cvvInput.addEventListener('input', (e) => {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 3);
        });
    }

    // Form submission
    if (paymentForm) {
        paymentForm.addEventListener('submit', (e) => {
            e.preventDefault();

            // Get selected tickets
            const selectedTickets = Object.entries(tickets)
                .filter(([_, t]) => t.qty > 0)
                .map(([_, t]) => `${t.name} x${t.qty}`);

            if (selectedTickets.length === 0) {
                alert('Veuillez sélectionner au moins un billet.');
                return;
            }

            // Simulate payment processing
            payButton.disabled = true;
            payButton.innerHTML = '<span>Traitement en cours...</span>';

            setTimeout(() => {
                // Show success message
                document.querySelector('.checkout-content').innerHTML = `
                    <div class="payment-success">
                        <div class="success-icon">
                            <svg xmlns="http://www.w3.org/2000/svg" width="80" height="80" viewBox="0 0 24 24" fill="none" stroke="#E85A1B" stroke-width="2"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14"></path><polyline points="22 4 12 14.01 9 11.01"></polyline></svg>
                        </div>
                        <h2>Réservation confirmée !</h2>
                        <p>Merci pour votre réservation. Un email de confirmation vous a été envoyé.</p>
                        <div class="success-details">
                            <p><strong>Billets réservés :</strong></p>
                            <p>${selectedTickets.join('<br>')}</p>
                        </div>
                        <a href="index.html" class="btn btn-primary">Retour à l'accueil</a>
                    </div>
                `;

                // Add success styles
                const style = document.createElement('style');
                style.textContent = `
                    .payment-success {
                        grid-column: 1 / -1;
                        text-align: center;
                        padding: 60px 40px;
                        background: var(--white);
                        border-radius: 12px;
                        box-shadow: 0 5px 20px rgba(0,0,0,0.05);
                    }
                    .success-icon {
                        margin-bottom: 30px;
                    }
                    .payment-success h2 {
                        font-size: 32px;
                        margin-bottom: 15px;
                        color: var(--black);
                    }
                    .payment-success > p {
                        color: var(--grey-medium);
                        margin-bottom: 30px;
                    }
                    .success-details {
                        background: var(--off-white);
                        padding: 20px;
                        border-radius: 8px;
                        margin-bottom: 30px;
                        display: inline-block;
                    }
                `;
                document.head.appendChild(style);
            }, 2000);
        });
    }
});

// Load ticket prices from Firebase
async function loadTicketPrices() {
    let content = null;

    if (window.firebaseDB && window.firebaseDB.loadContent) {
        content = await window.firebaseDB.loadContent();
    }

    if (!content) {
        const savedContent = localStorage.getItem('gustaveSiteContent');
        if (savedContent) {
            content = JSON.parse(savedContent);
        }
    }

    if (!content) return;

    // Update ticket cards with prices from admin
    const ticketCards = document.querySelectorAll('.ticket-card');
    
    if (ticketCards[0] && content.ticket1Price) {
        ticketCards[0].dataset.price = content.ticket1Price;
        ticketCards[0].querySelector('.price').textContent = content.ticket1Price + '€';
        if (content.ticket1Name) ticketCards[0].querySelector('h3').textContent = content.ticket1Name;
        if (content.ticket1Desc) ticketCards[0].querySelector('.ticket-info > p').textContent = content.ticket1Desc;
    }

    if (ticketCards[1] && content.ticket2Price) {
        ticketCards[1].dataset.price = content.ticket2Price;
        ticketCards[1].querySelector('.price').textContent = content.ticket2Price + '€';
        if (content.ticket2Name) ticketCards[1].querySelector('h3').textContent = content.ticket2Name;
        if (content.ticket2Desc) ticketCards[1].querySelector('.ticket-info > p').textContent = content.ticket2Desc;
    }

    if (ticketCards[2] && content.ticket3Price) {
        ticketCards[2].dataset.price = content.ticket3Price;
        ticketCards[2].querySelector('.price').textContent = content.ticket3Price + '€';
        if (content.ticket3Name) ticketCards[2].querySelector('h3').textContent = content.ticket3Name;
        if (content.ticket3Desc) ticketCards[2].querySelector('.ticket-info > p').textContent = content.ticket3Desc;
    }
}
