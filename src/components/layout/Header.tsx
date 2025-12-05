import { Menu, X, User } from 'lucide-react';
import { useState } from 'react';

interface HeaderProps {
    view: 'public' | 'admin-login' | 'admin-dashboard';
    isAuthenticated: boolean;
    onNavigate: (view: 'public' | 'admin-login' | 'admin-dashboard') => void;
    onLogout: () => void;
}

export function Header({ view, isAuthenticated, onNavigate, onLogout }: HeaderProps) {
    const [isMenuOpen, setIsMenuOpen] = useState(false);

    return (
        <header className="fixed top-0 left-0 right-0 z-50 bg-white shadow-md">
            {/* Top Banner Removed */}

            {/* Main Header */}
            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                <div className="flex justify-between items-center h-20">
                    {/* Logo Section */}
                    <div className="flex items-center gap-4 cursor-pointer" onClick={() => onNavigate('public')}>
                        <div className="flex flex-col items-center justify-center w-12 h-12 bg-white rounded-full border-2 border-navy-light overflow-hidden p-1">
                            <img
                                src="/logo.png"
                                alt="ComplaintGov Logo"
                                className="w-full h-full object-contain"
                            />
                        </div>
                        <div className="flex flex-col">
                            <h1 className="text-lg md:text-xl font-bold text-navy leading-tight">
                                ComplaintGov
                            </h1>
                            <p className="text-xs md:text-sm text-gray-600 font-medium tracking-wide">
                                Citizen Services Portal
                            </p>
                        </div>
                    </div>

                    {/* Desktop Navigation */}
                    <nav className="hidden md:flex items-center gap-8">
                        <button
                            onClick={() => onNavigate('public')}
                            className={`text-sm font-medium transition-colors ${view === 'public' ? 'text-navy font-bold border-b-2 border-saffron' : 'text-gray-600 hover:text-navy'
                                }`}
                        >
                            Home
                        </button>
                        <button
                            onClick={() => onNavigate('public')}
                            className="text-sm font-medium text-gray-600 hover:text-navy transition-colors"
                        >
                            Lodge Complaint
                        </button>
                        <button className="text-sm font-medium text-gray-600 hover:text-navy transition-colors">
                            Track Status
                        </button>

                        {isAuthenticated ? (
                            <div className="flex items-center gap-4 pl-4 border-l border-gray-200">
                                <button
                                    onClick={() => onNavigate('admin-dashboard')}
                                    className={`text-sm font-medium ${view === 'admin-dashboard' ? 'text-navy font-bold' : 'text-gray-600 hover:text-navy'
                                        }`}
                                >
                                    Dashboard
                                </button>
                                <button
                                    onClick={onLogout}
                                    className="px-4 py-2 text-sm font-medium text-white bg-navy rounded hover:bg-navy-light transition-colors"
                                >
                                    Logout
                                </button>
                            </div>
                        ) : (
                            <button
                                onClick={() => onNavigate('admin-login')}
                                className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-navy border border-navy rounded hover:bg-navy hover:text-white transition-colors ml-4"
                            >
                                <User size={16} />
                                Admin Login
                            </button>
                        )}
                    </nav>

                    {/* Mobile Menu Button */}
                    <div className="md:hidden">
                        <button
                            onClick={() => setIsMenuOpen(!isMenuOpen)}
                            className="text-gray-600 hover:text-navy focus:outline-none"
                        >
                            {isMenuOpen ? <X size={24} /> : <Menu size={24} />}
                        </button>
                    </div>
                </div>
            </div>

            {/* Mobile Navigation */}
            {isMenuOpen && (
                <div className="md:hidden bg-white border-t border-gray-100">
                    <div className="px-4 pt-2 pb-4 space-y-1">
                        <button
                            onClick={() => {
                                onNavigate('public');
                                setIsMenuOpen(false);
                            }}
                            className="block w-full text-left px-3 py-2 text-base font-medium text-gray-700 hover:text-navy hover:bg-gray-50 rounded-md"
                        >
                            Home
                        </button>
                        <button className="block w-full text-left px-3 py-2 text-base font-medium text-gray-700 hover:text-navy hover:bg-gray-50 rounded-md">
                            Lodge Complaint
                        </button>
                        <button className="block w-full text-left px-3 py-2 text-base font-medium text-gray-700 hover:text-navy hover:bg-gray-50 rounded-md">
                            Track Status
                        </button>
                        {isAuthenticated ? (
                            <>
                                <button
                                    onClick={() => {
                                        onNavigate('admin-dashboard');
                                        setIsMenuOpen(false);
                                    }}
                                    className="block w-full text-left px-3 py-2 text-base font-medium text-gray-700 hover:text-navy hover:bg-gray-50 rounded-md"
                                >
                                    Dashboard
                                </button>
                                <button
                                    onClick={() => {
                                        onLogout();
                                        setIsMenuOpen(false);
                                    }}
                                    className="block w-full text-left px-3 py-2 text-base font-medium text-red-600 hover:bg-red-50 rounded-md"
                                >
                                    Logout
                                </button>
                            </>
                        ) : (
                            <button
                                onClick={() => {
                                    onNavigate('admin-login');
                                    setIsMenuOpen(false);
                                }}
                                className="block w-full text-left px-3 py-2 text-base font-medium text-navy hover:bg-navy-50 rounded-md"
                            >
                                Admin Login
                            </button>
                        )}
                    </div>
                </div>
            )}
        </header>
    );
}
