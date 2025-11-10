// Pricing Page Functionality
document.addEventListener('DOMContentLoaded', () => {
    const billingToggle = document.getElementById('billingToggle');
    const prices = document.querySelectorAll('.price');

    if (billingToggle) {
        billingToggle.addEventListener('change', (e) => {
            const isAnnual = e.target.checked;

            prices.forEach(priceElement => {
                const monthly = priceElement.dataset.monthly;
                const annual = priceElement.dataset.annual;

                if (monthly && annual) {
                    const newPrice = isAnnual ? annual : monthly;
                    animateValue(priceElement, parseFloat(priceElement.textContent), parseFloat(newPrice), 300);
                }
            });
        });
    }

    // Animate price change
    function animateValue(element, start, end, duration) {
        const range = end - start;
        const increment = range / (duration / 16);
        let current = start;

        const timer = setInterval(() => {
            current += increment;
            if ((increment > 0 && current >= end) || (increment < 0 && current <= end)) {
                current = end;
                clearInterval(timer);
            }
            element.textContent = current.toFixed(2);
        }, 16);
    }

    // FAQ toggle
    window.toggleFAQ = function(element) {
        const faqItem = element.closest('.faq-item');
        const answer = faqItem.querySelector('.faq-answer');
        const icon = element.querySelector('i');

        // Close all other FAQs
        document.querySelectorAll('.faq-item').forEach(item => {
            if (item !== faqItem) {
                item.classList.remove('active');
                item.querySelector('.faq-answer').style.maxHeight = '0';
                item.querySelector('.faq-question i').style.transform = 'rotate(0)';
            }
        });

        // Toggle current FAQ
        faqItem.classList.toggle('active');

        if (faqItem.classList.contains('active')) {
            answer.style.maxHeight = answer.scrollHeight + 'px';
            icon.style.transform = 'rotate(180deg)';
        } else {
            answer.style.maxHeight = '0';
            icon.style.transform = 'rotate(0)';
        }
    };

    // Pricing button handlers
    document.querySelectorAll('.pricing-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            const planName = btn.closest('.pricing-card').querySelector('h3').textContent;

            if (btn.textContent.includes('Contact')) {
                window.location.href = 'contact.html';
            } else {
                NotificationSystem.success(`Starting ${planName} plan...`);
                setTimeout(() => {
                    window.location.href = 'analyzer.html';
                }, 1000);
            }
        });
    });
});
