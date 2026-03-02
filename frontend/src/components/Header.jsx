import { useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const pageTitles = {
    '/': 'Dashboard',
    '/products': 'Products',
    '/categories': 'Categories',
    '/suppliers': 'Suppliers',
    '/transactions': 'Transactions',
};

export default function Header() {
    const { user, logout } = useAuth();
    const location = useLocation();
    const title = pageTitles[location.pathname] || 'Page';
    const initials = user?.name?.split(' ').map(n => n[0]).join('').toUpperCase() || 'U';

    return (
        <header className="header">
            <div className="header-title">{title}</div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div className="header-user">
                    <div className="user-avatar">{initials}</div>
                    <div>
                        <div className="user-name">{user?.name}</div>
                        <div className="user-role">{user?.role}</div>
                    </div>
                </div>
                <button id="logout-btn" className="logout-btn" onClick={logout} title="Logout">
                    Logout
                </button>
            </div>
        </header>
    );
}
