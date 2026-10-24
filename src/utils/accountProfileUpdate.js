/** True when a message title/body mentions "account" (case-insensitive). */
export const notificationMentionsAccount = (n) => {
  const text = `${n?.title || ""} ${n?.content || ""}`.toLowerCase();
  return text.includes("account");
};

/** Unread messages that mention "account" — drives the sidebar UPDATE badge. */
export const hasUnreadAccountNotification = (items, readIds) => {
  const ids = readIds instanceof Set ? readIds : new Set(readIds || []);
  return (items || []).some((n) => {
    const id = n._id || n.id;
    const unread = !n.read && !ids.has(id) && !ids.has(String(id));
    return unread && notificationMentionsAccount(n);
  });
};
