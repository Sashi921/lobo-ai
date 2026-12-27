import React from "react";

/**
 * MacWindow Component - Retro macOS Window Frame Wrapper
 * Renders a lookism-inspired classic & modern macOS window shell complete with:
 * - Red, Yellow, Green traffic light window controls
 * - Dynamic titlebar header and retro badge
 * - Frosted glass backdrop container with metallic borders
 *
 * @param {string} title - Title text displayed in window title bar
 * @param {string} badge - Optional badge text (e.g. "RETRO OS 9.0" or "VERIFIED BRAND")
 * @param {React.ReactNode} children - Main inner content of the window
 * @param {string} className - Additional custom CSS class names
 * @param {React.ReactNode} actions - Optional custom action buttons for top right header
 */
export default function MacWindow({
  title = "macOS Workspace",
  badge = "RETRO OS v9.4",
  children,
  className = "",
  actions = null,
}) {
  return (
    // Outer retro Mac window container with glassmorphic depth & shadow
    <div className={`mac-window ${className}`.trim()}>
      {/* Top macOS Title Bar with Traffic Light Dots */}
      <div className="mac-titlebar">
        {/* Red, Yellow, Green macOS Window Traffic Light Controls */}
        <div className="mac-dots" aria-hidden="true">
          <span className="mac-dot mac-dot-red" title="Close" />
          <span className="mac-dot mac-dot-yellow" title="Minimize" />
          <span className="mac-dot mac-dot-green" title="Maximize" />
        </div>

        {/* Center Title with Retro Mac Font Styling */}
        <div className="mac-title">
          <span className="mac-title-icon">✦</span>
          <span className="mac-title-text">{title}</span>
        </div>

        {/* Right side controls / retro system badge */}
        <div className="mac-actions">
          {badge && <span className="mac-retro-badge">{badge}</span>}
          {actions}
        </div>
      </div>

      {/* Main Window Inner Content Body */}
      <div className="mac-body">
        {children}
      </div>
    </div>
  );
}
