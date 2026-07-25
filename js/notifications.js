// this part ensures that notification slide animations are available once
let stylesInjected = false;

function injectNotificationStyles() {
    if (stylesInjected) return;
    stylesInjected = true;

    const notificationStyles = document.createElement('style');
    notificationStyles.textContent = `
        @keyframes slideDown {
            from { transform: translateY(-100%); }
            to { transform: translateY(0); }
        }
        @keyframes slideUp {
            from { transform: translateY(0); }
            to { transform: translateY(-100%); }
        }
    `;
    document.head.appendChild(notificationStyles);
}

// this part ensures that the player sees one clear banner for each game event
export function showNotification(message, type = 'error') {
    injectNotificationStyles();

    // this part ensures that only one notification banner is visible at a time
    const existing = document.getElementById('notification-banner');
    if (existing) existing.remove();

    const colors = {
        'error': { bg: '#f8d7da', border: '#dc3545', text: '#721c24' },
        'warning': { bg: '#fff3cd', border: '#ffc107', text: '#856404' },
        'success': { bg: '#d4edda', border: '#28a745', text: '#155724' },
        'info': { bg: '#d1ecf1', border: '#17a2b8', text: '#0c5460' }
    };

    const color = colors[type] || colors['error'];

    const banner = document.createElement('div');
    banner.id = 'notification-banner';
    banner.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        background: ${color.bg};
        color: ${color.text};
        padding: 15px 20px;
        text-align: center;
        border-bottom: 3px solid ${color.border};
        z-index: 9998;
        font-weight: 500;
        animation: slideDown 0.3s ease;
        box-shadow: 0 2px 10px rgba(0,0,0,0.1);
    `;
    banner.textContent = message;

    document.body.prepend(banner);

    // this part ensures that banners disappear after a short delay
    setTimeout(() => {
        banner.style.animation = 'slideUp 0.3s ease';
        setTimeout(() => banner.remove(), 300);
    }, 4000);
}
