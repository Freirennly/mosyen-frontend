"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import { Menu, X } from "lucide-react";
import { cn } from "@/lib/utils";

const navLinks = [
    { name: "Home", href: "/" },
    { name: "Animation", href: "/animation" },
    { name: "About", href: "/about" },
];

export function Navbar() {
    const [isOpen, setIsOpen] = useState(false);
    const pathname = usePathname();

    return (
        <>
        <div className="fixed top-6 left-0 right-0 z-[100] flex justify-center px-4 pointer-events-none">
            {/* --- DESKTOP NAVBAR --- */}
            <nav className="hidden md:flex items-center gap-2 px-2 py-2 rounded-full bg-black/40 backdrop-blur-xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.1)] pointer-events-auto transition-all duration-300 hover:bg-black/50">
            {navLinks.map((link) => {
                const isActive = pathname === link.href;
                return (
                <Link
                    key={link.name}
                    href={link.href}
                    className={cn(
                    "relative px-6 py-2 rounded-full text-sm font-medium transition-all duration-300",
                    isActive ? "text-white" : "text-gray-400 hover:text-white"
                    )}
                >
                    {isActive && (
                    <motion.div
                        layoutId="nav-pill"
                        className="absolute inset-0 bg-white/10 backdrop-blur-md rounded-full border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.15)]"
                        transition={{ type: "spring", bounce: 0.2, duration: 0.6 }}
                    />
                    )}
                    <span className="relative z-10">{link.name}</span>
                </Link>
                );
            })}
            </nav>

            {/* --- MOBILE NAVBAR --- */}
            <div className="md:hidden flex justify-end items-center w-full max-w-sm pointer-events-auto">
                <button 
                    onClick={() => setIsOpen(true)} 
                    className="bg-black/40 backdrop-blur-xl border border-white/10 rounded-full p-3 shadow-[0_8px_32px_rgba(0,0,0,0.4),inset_0_1px_1px_rgba(255,255,255,0.1)] transition-all hover:bg-black/50"
                >
                    <Menu className="w-5 h-5 text-white" />
                </button>
            </div>
        </div>

        {/* MOBILE MENU OVERLAY */}
        <AnimatePresence>
            {isOpen && (
            <motion.div
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -20 }}
                className="fixed inset-0 z-[110] bg-black/80 backdrop-blur-2xl flex flex-col items-center justify-center space-y-8"
            >
                <button 
                    onClick={() => setIsOpen(false)} 
                    className="absolute top-6 right-6 p-3 bg-black/40 backdrop-blur-xl border border-white/10 shadow-[inset_0_1px_1px_rgba(255,255,255,0.1)] rounded-full hover:bg-white/10 transition-all"
                >
                    <X className="w-6 h-6 text-white" />
                </button>
                
                {navLinks.map((link) => (
                <Link
                    key={link.name}
                    href={link.href}
                    onClick={() => setIsOpen(false)}
                    className="text-3xl font-light tracking-widest text-gray-300 hover:text-white transition-colors"
                >
                    {link.name}
                </Link>
                ))}
            </motion.div>
            )}
        </AnimatePresence>
        </>
    );
}