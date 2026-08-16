"use client"

import { useEffect, useState, useRef } from "react"
import { Bell, Check, CheckCircle2, X } from "lucide-react"
import { useAppState } from "@/components/app-state"
import {
  subscribeNotifications,
  markNotificationRead,
  DEFAULT_COMPANY_ID,
} from "@/lib/services"
import type { NotificationDoc } from "@/lib/data"

const notifIcon = { approval: Check, match: CheckCircle2, status: Bell, info: Bell }

export function NotificationDropdown() {
  const { session } = useAppState()
  const companyId = session?.companyId || DEFAULT_COMPANY_ID

  const [isOpen, setIsOpen] = useState(false)
  const [notifications, setNotifications] = useState<NotificationDoc[]>([])
  const dropdownRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const unsub = subscribeNotifications(companyId, setNotifications)
    return () => unsub()
  }, [companyId])

  // Close dropdown on outside click
  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setIsOpen(false)
      }
    }
    document.addEventListener("mousedown", handleClickOutside)
    return () => document.removeEventListener("mousedown", handleClickOutside)
  }, [])

  const unreadCount = notifications.filter((n) => n.unread).length

  return (
    <div className="relative inline-block text-left" ref={dropdownRef}>
      {/* Notification Bell Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        type="button"
        className="relative inline-flex h-9 w-9 items-center justify-center rounded-full border border-border/80 bg-card text-foreground shadow-xs transition-all duration-200 hover:bg-secondary hover:text-teal-600 focus-visible:outline-2 focus-visible:outline-ring active:scale-95 cursor-pointer"
        title="Notifications"
        aria-label="Toggle Notifications"
      >
        <Bell className="h-4 w-4" />
        {unreadCount > 0 && (
          <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-teal-600 text-[10px] font-bold text-white shadow-xs animate-pulse">
            {unreadCount}
          </span>
        )}
      </button>

      {/* Popover / Dropdown Menu */}
      {isOpen && (
        <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-border/80 bg-card/95 p-4 shadow-2xl backdrop-blur-xl z-50 animate-rise">
          <div className="flex items-center justify-between border-b border-border/60 pb-3 mb-3">
            <div className="flex items-center gap-2">
              <h3 className="text-sm font-bold text-foreground">Notifications</h3>
              {unreadCount > 0 && (
                <span className="rounded-full bg-teal-500/20 px-2 py-0.5 text-[10px] font-bold text-teal-700 dark:text-teal-300">
                  {unreadCount} new
                </span>
              )}
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="rounded-full p-1 text-muted-foreground hover:bg-secondary hover:text-foreground"
            >
              <X className="h-4 w-4" />
            </button>
          </div>

          {notifications.length === 0 ? (
            <div className="py-8 text-center text-xs text-muted-foreground">
              No notifications right now.
            </div>
          ) : (
            <ul className="max-h-80 overflow-y-auto divide-y divide-border/60 pr-1 space-y-1">
              {notifications.map((n) => {
                const Icon = notifIcon[n.kind] || Bell
                return (
                  <li
                    key={n.id}
                    onClick={() => {
                      if (n.unread) markNotificationRead(n.id)
                    }}
                    className={`flex items-start gap-3 py-3 px-2 rounded-lg cursor-pointer transition-colors ${
                      n.unread ? "bg-accent/40 hover:bg-accent/60" : "hover:bg-secondary/60"
                    }`}
                  >
                    <span
                      className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${
                        n.unread ? "bg-teal-600 text-white" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      <Icon className="h-3.5 w-3.5" />
                    </span>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <span className="truncate text-xs font-semibold text-foreground">
                          {n.title}
                        </span>
                        <span className="shrink-0 text-[10px] text-muted-foreground">
                          {n.time}
                        </span>
                      </div>
                      <p className="text-xs text-muted-foreground line-clamp-2 mt-0.5">
                        {n.detail}
                      </p>
                    </div>
                  </li>
                )
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  )
}
