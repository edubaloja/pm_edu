/**
 * File: apps/navigation.js
 * Purpose: Supports the Project Manager app UI and data flow for this module.
 * Notes:
 * - Added as a readability header so it is easier to understand the role of this file.
 * - Core logic remains in the original functions below.
 */

document.addEventListener('DOMContentLoaded', () => {
    const navItems = document.querySelectorAll('.nav-item');
    const sections = document.querySelectorAll('.tab-content');

    navItems.forEach(item => {
        item.addEventListener('click', () => {
            const targetId = item.getAttribute('data-target');

            // Set Sidebar Active
            navItems.forEach(nav => nav.classList.remove('active'));
            item.classList.add('active');

            // Set Content Active
            sections.forEach(section => section.classList.remove('active'));
            document.getElementById(targetId).classList.add('active');
            document.dispatchEvent(new CustomEvent('pm:viewchange', { detail: { targetId } }));
        });
    });
});